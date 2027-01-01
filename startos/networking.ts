import { isIP } from 'node:net'
import { T, utils } from '@start9labs/start-sdk'
import { socksHostId, socksPort } from 'tor-startos/startos/utils'
import { samHostId, samPort } from 'i2pd-startos/startos/utils'
import { sdk } from './sdk'
import { i18n } from './i18n'
import { NodeConfig } from './fileModels/rbitcoin.conf'
import { Store } from './fileModels/store.json'
import { ports } from './utils'

export function peerPublication(effects: T.Effects) {
  return sdk.host.getOwn(effects, 'peer', (host) => {
    if (!host?.bindings[ports.peer]?.enabled)
      return { ips: [] as string[], onions: [] as string[] }
    const addresses = utils
      .filledAddress(host, {
        hostId: 'peer',
        internalPort: ports.peer,
        username: null,
        scheme: null,
        sslScheme: null,
        suffix: '',
      })
      .public.filter({ predicate: ({ ssl }) => !ssl })
    const onions = addresses.filter({
      predicate: ({ hostname, metadata }) =>
        metadata.kind === 'plugin' &&
        metadata.packageId === 'tor' &&
        hostname.endsWith('.onion'),
    })
    return {
      ips: [...new Set(addresses.filter({ kind: 'ip' }).format())].sort(),
      onions: [...new Set(onions.format())].sort(),
    }
  })
}

function manualPeer(value: string) {
  const match = /^(?:\[([^\]]+)\]|([^:\s/]+)):([0-9]+)$/.exec(value)
  if (!match || +match[3] > 65535)
    throw new Error(
      i18n(
        'Enter a peer as host:port or [IPv6]:port, without a protocol scheme.',
      ),
    )
  const host = (match[1] || match[2]).toLowerCase()
  const ip = isIP(host)
  const i2p = host.endsWith('.i2p')
  if ((match[1] && ip !== 6) || (+match[3] === 0 && !i2p))
    throw new Error(
      i18n(
        'Enter a peer as host:port or [IPv6]:port, without a protocol scheme.',
      ),
    )
  if (!ip && !/^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/.test(host))
    throw new Error(
      i18n(
        'Enter a peer as host:port or [IPv6]:port, without a protocol scheme.',
      ),
    )
  if (host.endsWith('.onion') && !/^[a-z2-7]{56}\.onion$/.test(host))
    throw new Error(i18n('Use a valid v3 onion address for this peer.'))
  if (i2p) {
    if (!/^[a-z2-7]{52}\.b32\.i2p$/.test(host))
      throw new Error(i18n('Use a valid .b32.i2p address for this peer.'))
    if (+match[3] !== 0) throw new Error(i18n('Use port 0 for I2P peers.'))
  }
  return { host, ip }
}

function localPeer(host: string, ip: number) {
  if (ip === 4) {
    const [a, b] = host.split('.').map(Number)
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      a >= 224 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 198 && (b === 18 || b === 19))
    )
  }
  // Public IPv6 unicast is 2000::/3; this also excludes IPv4-mapped loopback/LAN.
  if (ip === 6) return !/^[23][0-9a-f]{0,3}:/.test(host)
  return (
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.home.arpa')
  )
}

export function validateNetworkSettings(config: NodeConfig, prefs: Store) {
  if (config.connect.length === 0)
    throw new Error(
      i18n('Enter at least one Testnet5 peer in Advanced Peer Settings.'),
    )
  if (
    config.only_net.includes('i2p') &&
    (prefs.outgoingRouting === 'tor' || !prefs.i2pEnabled)
  )
    throw new Error(
      i18n(
        'I2P automatic peers require I2P connections in Standard mode. Change Automatic peer networks first.',
      ),
    )
  for (const value of config.connect) {
    const { host, ip } = manualPeer(value)
    if (ip === 6 && host.startsWith('fc'))
      throw new Error(i18n('CJDNS peers are not supported by this package.'))
    if (
      host.endsWith('.i2p') &&
      (prefs.outgoingRouting === 'tor' || !prefs.i2pEnabled)
    )
      throw new Error(
        i18n('Manual I2P peers require I2P connections in Standard mode.'),
      )
    if (prefs.outgoingRouting === 'tor' && localPeer(host, ip))
      throw new Error(
        i18n(
          'Local peers require Standard routing. Through Tor has no direct local-network exception.',
        ),
      )
  }
}

export function managedNetworkConfig(
  config: NodeConfig,
  prefs: Store,
  torAddress: string,
  samAddress: string | null,
  externalEndpoints: string[],
  incoming: boolean,
) {
  const i2p =
    prefs.outgoingRouting === 'standard' && prefs.i2pEnabled ? samAddress : null
  const selected = config.only_net.length
    ? config.only_net
    : ['ipv4', 'ipv6', 'onion', 'i2p']
  const effective = selected.filter((n) => n !== 'i2p' || i2p !== null)
  const blocked =
    effective.length === 0 ||
    (config.connect.length > 0 &&
      config.connect.every((p) =>
        p.toLowerCase().split(':')[0].endsWith('.i2p'),
      ) &&
      i2p === null)
  return {
    blocked,
    config: {
      connect: config.connect.map((p) => p.trim().toLowerCase()),
      listen: incoming
        ? [`[::]:${ports.peer}`, `127.0.0.1:${ports.peerOnion}=onion`]
        : '0',
      proxy: prefs.outgoingRouting === 'tor' ? torAddress : null,
      onion: torAddress,
      proxy_randomize: true,
      only_net: effective,
      i2p_sam: i2p,
      i2p_accept_incoming:
        i2p !== null && prefs.i2pAcceptIncoming && config.max_inbound > 0,
      cjdns_reachable: false,
      no_discover: false,
      external_ip: externalEndpoints,
      seed_node: [],
      no_seeds: true,
      listen_onion: false,
    },
  }
}

export async function resolveNetworking(
  effects: T.Effects,
  config: NodeConfig,
  prefs: Store,
) {
  validateNetworkSettings(config, prefs)
  const bridgeIp = await sdk.getOsIp(effects)
  const bridgeHost = isIP(bridgeIp) === 6 ? `[${bridgeIp}]` : bridgeIp
  // The upstream parser requires numeric proxy and SAM sockets. Compare the
  // resolved address so a Tor binding on the fallback port needs no restart.
  const numericAddress = (address: string) =>
    address.replace(/^startos\.internal:/, `${bridgeHost}:`)
  const torAddress = await utils.Watchable.combine(
    effects,
    [
      sdk.host.getBridgeAddress(effects, {
        packageId: 'tor',
        hostId: socksHostId,
        internalPort: socksPort,
        fallbackPort: socksPort,
      }),
    ],
    ([address]) => numericAddress(address),
  ).const()
  const samAddress =
    prefs.outgoingRouting === 'standard' && prefs.i2pEnabled
      ? await utils.Watchable.combine(
          effects,
          [
            sdk.host.getBridgeAddress(effects, {
              packageId: 'i2pd',
              hostId: samHostId,
              internalPort: samPort,
            }),
          ],
          ([address]) => (address === null ? null : numericAddress(address)),
        ).const()
      : null
  const incoming = prefs.acceptIncomingPeers && config.max_inbound > 0
  const { ips, onions } = incoming
    ? await peerPublication(effects).const()
    : { ips: [], onions: [] }
  return {
    ...managedNetworkConfig(
      config,
      prefs,
      torAddress,
      samAddress,
      [...onions, ...ips],
      incoming,
    ),
    incoming,
    hasSamBinding: samAddress !== null,
  }
}
