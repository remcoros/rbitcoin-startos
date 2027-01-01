import * as fs from 'node:fs/promises'
import { constants } from 'node:fs'
import { isIP } from 'node:net'
import { randomUUID } from 'node:crypto'
import { sdk } from './sdk'
import { i18n } from './i18n'
import {
  NodeConfig,
  configShape,
  nodeConfig,
  nodeNetwork,
  ports,
  serializeConfig,
} from './fileModels/rbitcoin.conf'
import { Store, storeJson } from './fileModels/store.json'

export { nodeNetwork, ports }

export const testnet5Genesis =
  '00000000000008c1637e7d3252dc1c333d4546fd6fff6a474b200d674a91d497'

export const recoveryRequest = sdk.volumes.startos.subpath('recovery.request')
const pruneMarker = sdk.volumes.main.subpath('datadir/store/seqsigwit.prune')

export function healthReportingEffects(
  effects: import('@start9labs/start-sdk').T.Effects,
): typeof effects {
  return {
    ...effects,
    setHealth: (health) => {
      return effects.setHealth(
        health.message == null
          ? health
          : {
              ...health,
              message: health.message.trimEnd().replace(/(?<!\.)\.$/u, ''),
            },
      )
    },
  }
}

export async function pendingRecovery(): Promise<string | null> {
  try {
    return await fs.readlink(recoveryRequest)
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT')
      return null
    throw error
  }
}

export async function hasPrunedStore(): Promise<boolean> {
  return (await pendingRecovery()) !== 'resync' && (await exists(pruneMarker))
}

export const rpcVolumeId = 'public'
export const rpcCookieName = '.cookie'
export const rpcPruneName = 'prune'
export const rpcCookieOwnerUid = 0

const publicVolume = sdk.volumes[rpcVolumeId]
const publishedCookie = publicVolume.subpath(rpcCookieName)
const publishedPrune = publicVolume.subpath(rpcPruneName)

async function rpcFileMatches(
  path: string,
  contents: string,
  mode: number,
): Promise<boolean> {
  const file = await fs
    .open(
      path,
      constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK,
    )
    .catch((error: NodeJS.ErrnoException) => {
      if (['ENOENT', 'EACCES', 'ELOOP', 'ENXIO'].includes(error.code ?? ''))
        return null
      throw error
    })
  if (!file) return false
  try {
    const expected = Buffer.from(contents)
    const stat = await file.stat()
    if (
      !stat.isFile() ||
      stat.nlink !== 1 ||
      stat.uid !== rpcCookieOwnerUid ||
      (stat.mode & 0o7777) !== mode ||
      stat.size !== expected.length
    )
      return false
    const actual = Buffer.alloc(expected.length + 1)
    const { bytesRead } = await file.read(actual)
    return (
      bytesRead === expected.length &&
      actual.subarray(0, bytesRead).equals(expected)
    )
  } finally {
    await file.close()
  }
}

async function moveUnexpectedRpcDirectory(path: string): Promise<void> {
  const stat = await fs.lstat(path).catch((error: NodeJS.ErrnoException) => {
    if (error.code === 'ENOENT') return null
    throw error
  })
  if (stat?.isDirectory()) {
    const preserved = `${path}.unexpected-${randomUUID()}`
    await fs.rename(path, preserved)
    console.warn(`Moved an unexpected directory from ${path} to ${preserved}`)
  }
}

async function removeRpcFile(path: string): Promise<void> {
  await moveUnexpectedRpcDirectory(path)
  await fs.rm(path, { force: true })
}

async function writeRpcFile(
  path: string,
  contents: string,
  mode: number,
): Promise<void> {
  const pending = `${path}.tmp`
  const file = await fs.open(pending, 'wx', 0o600)
  try {
    try {
      await file.writeFile(contents)
      await file.chown(rpcCookieOwnerUid, 0)
      await file.chmod(mode)
    } finally {
      await file.close()
    }
    await moveUnexpectedRpcDirectory(path)
    await fs.rename(pending, path)
  } finally {
    await removeRpcFile(pending)
  }
}

export function rpcCookie(config: NodeConfig | null, store: Store | null) {
  return config?.rpc_listen && store?.rpcPassword && store.rpcToken
    ? `rbitcoin:${store.rpcPassword}`
    : null
}

// Init and main share the package supervisor. Serialize updates and read the
// current settings inside the queue so a probe cannot publish stale credentials.
let rpcExportsQueue = Promise.resolve()
function updateRpcExports<T>(update: () => Promise<T>): Promise<T> {
  const result = rpcExportsQueue.then(update)
  rpcExportsQueue = result.then(
    () => {},
    () => {},
  )
  return result
}

async function readRpcExportSettings() {
  const [config, store] = await Promise.all([
    nodeConfig
      .read()
      .once()
      .catch(() => null),
    storeJson
      .read()
      .once()
      .catch(() => null),
  ])
  return { config, store }
}

export function reconcileRpcExports() {
  return updateRpcExports(async () => {
    const { config, store } = await readRpcExportSettings()
    await fs.mkdir(publicVolume.path, { recursive: true })
    await removeRpcFile(`${publishedCookie}.tmp`)
    const cookie = rpcCookie(config, store)
    if (
      cookie === null ||
      !(await rpcFileMatches(publishedCookie, cookie, 0o600))
    )
      await removeRpcFile(publishedCookie)

    // A scheduled resync permits changing settings. Until it actually runs,
    // dependents still need to know the store is pruned.
    const pruned = config?.prune_seqsigwit || (await exists(pruneMarker))
    const prune = pruned ? '1' : config ? '0' : null
    await removeRpcFile(`${publishedPrune}.tmp`)
    if (prune === null) await removeRpcFile(publishedPrune)
    else if (!(await rpcFileMatches(publishedPrune, prune, 0o644)))
      await writeRpcFile(publishedPrune, prune, 0o644)
    return { config, store }
  })
}

export function publishRpcCookie(cookie: string): Promise<boolean> {
  return updateRpcExports(async () => {
    const current = await readRpcExportSettings()
    if (rpcCookie(current.config, current.store) !== cookie) return false
    if (!(await rpcFileMatches(publishedCookie, cookie, 0o600))) {
      await removeRpcFile(`${publishedCookie}.tmp`)
      await removeRpcFile(publishedCookie)
      await writeRpcFile(publishedCookie, cookie, 0o600)
    }
    return true
  })
}

export async function exists(path: string): Promise<boolean> {
  try {
    await fs.stat(path)
    return true
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT')
      return false
    throw error
  }
}

// Matches v0.9.0's parse_permission_flags, before validating the target below.
function permissionTarget(grant: string): string {
  const value = grant.trim()
  const at = value.indexOf('@')
  if (at < 0) return value
  let hasPermission = false
  let hasDirection = false
  for (const flag of value.slice(0, at).split(',')) {
    if (
      [
        'bloomfilter',
        'bloom',
        'noban',
        'forcerelay',
        'mempool',
        'download',
        'all',
        'relay',
        'addr',
      ].includes(flag)
    ) {
      hasPermission = true
    } else if (flag === 'in' || flag === 'out') {
      hasDirection = true
    } else if (flag !== '') {
      throw new Error(
        i18n('Invalid peer permission. Check the permission names.'),
      )
    }
  }
  if (hasDirection && !hasPermission)
    throw new Error(i18n('Add a permission alongside in or out.'))
  return value.slice(at + 1)
}

function isSubnet(value: string): boolean {
  const slash = value.lastIndexOf('/')
  const host = (slash < 0 ? value : value.slice(0, slash)).replace(
    /^[\[\]]+|[\[\]]+$/g,
    '',
  )
  const family = isIP(host)
  if (!family) return false
  if (slash < 0) return true
  const prefix = value.slice(slash + 1)
  return (
    /^\+?[0-9]+$/.test(prefix) && Number(prefix) <= (family === 4 ? 32 : 128)
  )
}

export async function validateConfig(next: NodeConfig): Promise<void> {
  serializeConfig(next)
  if (!Number.isInteger(next.mempool_size_mb) || next.mempool_size_mb < 1)
    throw new Error(i18n('Mempool budget must be at least 1.'))
  for (const grant of next.net_permission) {
    if (grant.trim() && !isSubnet(permissionTarget(grant)))
      throw new Error(
        i18n('Use an IP address or CIDR range for peer permissions.'),
      )
  }
  if (!next.prune_seqsigwit && (await hasPrunedStore()))
    throw new Error(
      i18n(
        'This store is pruned. To turn pruning off, schedule Resync from scratch first.',
      ),
    )
  if (
    next.only_net.some((net) => !['ipv4', 'ipv6', 'onion', 'i2p'].includes(net))
  )
    throw new Error(
      i18n('Choose IPv4, IPv6, Tor, or I2P for automatic peer connections.'),
    )
  if (next.rest && !next.rpc_listen)
    throw new Error(
      i18n('Enable JSON-RPC over TCP before enabling Core-style REST.'),
    )
  if (next.esplora_block_template && !next.esplora_listen)
    throw new Error(
      i18n(
        'Esplora block templates require Esplora. Enable Esplora in Client APIs or turn off Esplora block templates in Mining.',
      ),
    )
  if (next.sv2_tp_listen && !next.sv2_tp_authority_sec)
    throw new Error(
      i18n(
        'Set a Stratum v2 authority secret before enabling the template provider.',
      ),
    )
  const secret = next.sv2_tp_authority_sec
  if (
    secret &&
    (!/^[0-9a-fA-F]{64}$/.test(secret) ||
      BigInt('0x' + secret) === 0n ||
      BigInt('0x' + secret) >=
        BigInt(
          '0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141',
        ))
  )
    throw new Error(
      i18n('Enter a valid secp256k1 secret as 64 hex characters.'),
    )
  for (const fee of [next.min_relay_tx_fee, next.block_min_tx_fee]) {
    if (
      !/^(?:[0-9]+(?:\.[0-9]{1,8})?|\.[0-9]{1,8})$/.test(fee) ||
      Number(feeToSatVb(fee)) > maxFeeSatVb
    )
      throw new Error(
        i18n(
          'Fees must be between 0 and 21 million BTC per kvB with at most eight decimal places.',
        ),
      )
  }
}

export function processEnvironment(store: Store): Record<string, string> {
  const env: Record<string, string> = {}
  if (store.ioBackend !== 'auto') env.RBITCOIN_IO = store.ioBackend
  return env
}

export function runtimeConfig(
  config: NodeConfig,
  network: Record<string, unknown> = {},
): string {
  const supported = Object.fromEntries(
    Object.entries(config).filter(([key]) =>
      Object.hasOwn(configShape.shape, key),
    ),
  )
  return serializeConfig({ ...configShape.parse(supported), ...network })
}

export function nodeArguments(config: NodeConfig): string[] {
  const args = [
    '--conf',
    '/etc/rbitcoin.conf',
    '--network',
    nodeNetwork,
    '--datadir',
    '/data/datadir',
    '--health-listen',
    `[::]:${ports.health}`,
    // Upstream uses this threshold for both initial download and readiness.
    '--max-tip-age',
    String(7 * 24 * 60 * 60),
    '--rpc',
  ]
  if (config.rpc_listen)
    args.push(
      '--rpc-token-file',
      '/data/datadir/rpc.token',
      '--rpc-cookie-file',
      '/data/datadir/rpc.cookie',
      '--rpc-cookie-perms',
      'owner',
    )
  return args
}

export function readinessMessage(body: string): string {
  const reason = body.trim().replace(/^not ready: /, '')
  switch (reason) {
    case 'opening':
      return i18n('Opening store')
    case 'starting':
      return i18n('Starting')
    case 'catch-up':
    case 'initial block download':
      return i18n('Syncing...')
    case 'indexing':
      return i18n('Indexing')
    case 'stopping':
      return i18n('Stopping')
    case 'busy':
      return i18n('Busy')
  }
  if (/^tip stale \(last block [0-9]+s ago\)$/.test(reason))
    return i18n('Testnet5 tip is stale. Check peers and recent blocks.')
  const behind = /^tip ([0-9]+) blocks behind headers$/.exec(reason)
  if (behind)
    return i18n('${blocks} blocks behind', { blocks: Number(behind[1]) })
  const index = /^scripthash index ([0-9]+) blocks behind tip$/.exec(reason)
  if (index)
    return i18n('Address index is ${blocks} blocks behind', {
      blocks: Number(index[1]),
    })
  return i18n('Not ready')
}

export function syncProgressMessage(info: unknown): string | null {
  if (!info || typeof info !== 'object') return null
  const { blocks, headers } = info as { blocks?: unknown; headers?: unknown }
  if (
    typeof blocks !== 'number' ||
    typeof headers !== 'number' ||
    !Number.isSafeInteger(blocks) ||
    !Number.isSafeInteger(headers) ||
    blocks < 0 ||
    headers <= 0 ||
    blocks >= headers
  )
    return null
  return i18n('Syncing... ${percent}% (${blocks} / ${headers} blocks)', {
    percent: ((blocks / headers) * 100).toFixed(1),
    blocks,
    headers,
  })
}

export function mibToBytes(value: number): number {
  const bytes = value * 1048576
  if (!Number.isSafeInteger(bytes) || bytes < 0)
    throw new Error(i18n('Enter a cache size in whole bytes.'))
  return bytes
}

export const maxFeeSatVb = 2_100_000_000_000

export function feeToSatVb(value: string): string {
  const [whole, fraction = ''] = value.split('.')
  const sats =
    BigInt(whole || '0') * 100000000n + BigInt(fraction.padEnd(8, '0'))
  const decimals = String(sats % 1000n)
    .padStart(3, '0')
    .replace(/0+$/, '')
  return `${sats / 1000n}${decimals ? `.${decimals}` : ''}`
}

export function feeFromSatVb(value: string | number): string {
  const match = /^(\d+)(?:\.(\d{1,3}))?$/.exec(String(value).trim())
  if (!match)
    throw new Error(i18n('Enter a fee in sat/vB with up to 3 decimal places.'))
  const sats =
    BigInt(match[1]) * 1000n + BigInt((match[2] || '').padEnd(3, '0'))
  return `${sats / 100000000n}.${String(sats % 100000000n).padStart(8, '0')}`
}

export function rpcCredentials(store: Pick<Store, 'rpcPassword' | 'rpcToken'>) {
  if (!store.rpcPassword || !store.rpcToken)
    throw new Error(i18n('Generate RPC credentials first.'))
  return {
    version: '1' as const,
    title: i18n('RPC credentials'),
    message: i18n(
      'Use the password with HTTP Basic, or the token with Bearer authentication.',
    ),
    result: {
      type: 'group' as const,
      value: [
        { name: i18n('Username'), value: 'rbitcoin', masked: false },
        { name: i18n('Password'), value: store.rpcPassword, masked: true },
        { name: i18n('Bearer token'), value: store.rpcToken, masked: true },
      ].map((field) => ({
        ...field,
        type: 'single' as const,
        copyable: true,
        qr: false,
        launchable: false,
        description: null,
      })),
    },
  }
}

export function readinessResult(body: string, elapsed: number) {
  const message = readinessMessage(body)
  if (message === i18n('Testnet5 tip is stale. Check peers and recent blocks.'))
    return { result: 'failure' as const, message }
  const stalled = message === i18n('Busy') || message === i18n('Not ready')
  if (stalled && elapsed >= 300_000)
    return {
      result: 'failure' as const,
      message: i18n('Not ready. Check peers and logs.'),
    }
  return { result: 'loading' as const, message }
}

export function feeToInput(value: string): number {
  const display = feeToSatVb(value)
  const numeric = Number(display)
  try {
    if (feeFromSatVb(numeric) === feeFromSatVb(display)) return numeric
  } catch {}
  throw new Error(i18n('Fee cannot be represented exactly in this input.'))
}
