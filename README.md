<p align="center">
  <img src="icon.png" alt="rbitcoin Logo" width="21%" />
</p>

# rbitcoin Testnet5 on StartOS

> Everything not listed in this document should behave the same as upstream
> rbitcoin. If a feature, setting, or behavior is not mentioned here, the upstream
> documentation is accurate and fully applicable — see the Documentation section
> of `instructions.md` for links.

[rbitcoin](https://github.com/rbitcoin-org/rbitcoin) is a Bitcoin full node with
optional client APIs, indexes, and mining templates.

## Table of Contents

- [Image and Container Runtime](#image-and-container-runtime)
- [Volume and Data Layout](#volume-and-data-layout)
- [File Models](#file-models)
- [Dependencies](#dependencies)
- [Network Access and Interfaces](#network-access-and-interfaces)
- [Installation and First-Run Flow](#installation-and-first-run-flow)
- [Actions](#actions)
- [Tasks](#tasks)
- [Health Checks](#health-checks)
- [Backups and Restore](#backups-and-restore)
- [Limitations and Differences](#limitations-and-differences)
- [Releases](#releases)
- [Manual validation](#manual-validation)
- [Quick Reference for AI Consumers](#quick-reference-for-ai-consumers)

## Image and Container Runtime

The runtime image combines the upstream rbitcoin node and CLI with a pinned
Alpine base that supplies GNU `find`, e2fsprogs `chattr`, and `socat`.
The entrypoint runs with UID/GID `10001:10001` and working directory `/data`
on x86_64 and aarch64.

The node runs in the `rbitcoin` subcontainer as daemon `node`. Before every node
start, the `nocow` oneshot runs as root and applies `chattr +C` to directories on the
main data volume. It leaves regular files, symlinks, and special files alone. The node
waits for this step to succeed, then runs as the upstream image user. The package
prepares writable volume roots and owner-only RPC credential files before launch.
The generated runtime configuration is copied to `/etc/rbitcoin.conf` with mode
`0600` and ownership assigned to the image user. Shutdown sends SIGTERM and permits
five minutes for archive flushing.

## Volume and Data Layout

Separate volumes hold node data, private package configuration, and RPC metadata
shared with dependent services.

| Volume | Container mount | Contents |
| --- | --- | --- |
| `main` | `/data` | `datadir/`: archive, indexes, mempool, peer records, RPC secrets, I2P identity, optional API log and AS map |
| `startos` | Unmounted | `rbitcoin.conf` and `store.json`, protected by a mode `0700` volume root |
| `public` | Unmounted | Owner-only HTTP Basic RPC `.cookie` and the `prune` flag for dependents |

Dependents mount the entire `public` volume read-only so atomic credential
replacement is visible. `.cookie` contains `rbitcoin:password` and is owned by
UID 0 with mode `0600`. In `sdk.Mounts.mountDependency`, set
`idmap: [{ fromId: rpcCookieOwnerUid, toId: daemonUid }]` for a non-root reader,
using the numeric UID the dependent runs under. Import `rpcCookieOwnerUid`,
`rpcVolumeId`, `rpcCookieName`, and `rpcPruneName` from `startos/utils.ts`.
Wait for the `rpc` health check before reading the cookie. It succeeds after an
authenticated RPC probe and after the cookie is available. An unchanged cookie
stays in place across restarts. Disabling TCP RPC or replacing its credentials
invalidates the old cookie even when the node is stopped. Existing dependents can
still read `main/datadir/rpc.cookie`. The Bearer token stays in the main volume.

`prune` contains `1` when witness pruning is configured or the store is already
pruned, and `0` otherwise. Settings changes update the flag even while the node
is stopped. A pruned store keeps the flag set until a scheduled resync removes
it, even if pruning is turned off in the settings before resync starts.

The node always uses BIP95 Testnet5 and `/data/datadir`. The service ID
`rbitcoin-testnet5` gives it separate volumes and credentials from the
mainnet node. The Testnet5 genesis hash is
`00000000000008c1637e7d3252dc1c333d4546fd6fff6a474b200d674a91d497`.

Directories on the main data volume receive the Btrfs no-copy-on-write attribute so
new files inherit it. This does not rewrite existing CoW extents or convert an
already populated data store.

## File Models

The upstream configuration is modeled directly, while StartOS-only state has a
separate JSON model. Init merges missing defaults on install, update, and restore.

| Model | Purpose | Writers |
| --- | --- | --- |
| `startos/rbitcoin.conf` | Upstream snake_case settings, including repeatable peer and permission keys | Configuration actions |
| `startos/store.json` | RPC credentials, I/O selection, and managed networking preferences | Credential, storage, and Peer Settings actions |

The custom conf parser preserves repeated list keys without INI quoting. The writer
omits unset optional settings and rejects embedded line breaks. Loose schemas retain
unknown fields; most known invalid fields fall back to their declared defaults, including
unrecognized Boolean tokens and nondecimal numeric text. Invalid automatic-network selections are rejected rather than expanded to unrestricted networking. Unknown and retired fields
remain in private package configuration but are excluded from the generated runtime
configuration. Testnet5 is enforced in both the runtime config and command line. Managed
listener choices are restricted to the package's fixed ports. Hand edits to modeled
settings are supported only within those types and constraints. Actions validate
cross-field conflicts and peer permission syntax before writing. The mempool budget
must be at least one million weight units. The configuration and state are reactive;
saving a change restarts a running node.

## Dependencies

The full node, consensus validation, indexes, and client APIs run in the same
application. Tor and I2P are optional, dynamically activated networking dependencies:

- `tor` (0.4.9.17:4 or later) supplies its bridge-only SOCKS endpoint and accepts
  registration of the inbound onion target. It becomes a running requirement
  for Through Tor routing, explicit onion-only/network selections or manual onion
  peers, and a published P2P onion. Standard mode can still use direct IP peers
  without Tor. The stable SDK bridge fallback keeps proxy routing configured while
  Tor is absent; a failed Tor connection never becomes a direct fallback.
- `i2pd` supplies its bridge-only SAM endpoint when I2P is enabled in Standard mode.
  The Peers check reports if the router is unavailable. Through Tor retains the
  saved I2P settings and pauses I2P connections.

If the SAM binding is absent, the generated configuration removes I2P from the
selected networks. An I2P-only selection or a list of only I2P peers waits for the
binding before launching the node. Other permitted connections can continue.
A change to the assigned SAM address restarts the node to apply the new
configuration. With the binding in place, rbitcoin reconnects to the router in
the background after an outage.

## Network Access and Interfaces

The package exports interfaces only while their corresponding listeners are enabled.
It always exports the health interface. Bind addresses and internal ports are fixed;
preferred external P2P/RPC ports are 18353 and 18352. StartOS forwards P2P traffic
to the direct IPv4 and IPv6 listener at `[::]:18353`. On the same `peer` host,
port 18355 is bound without an exported interface and is reachable by services
on the StartOS bridge. Init registers that port with Tor as the target for onions
attached to the P2P interface. The `onion-relay` daemon uses `socat` to forward
those connections to the marked listener at `127.0.0.1:18354=onion`. Both listeners
and the relay require incoming connections to be enabled and a positive inbound
limit. The relay follows node readiness and checks both listening ports. It runs
in its own process namespace so stopping it closes established forwards. It
allows up to 16 forwards beyond the configured inbound peer limit for pending
handshakes and gives each backend connection attempt five seconds.

The package repeats the target registration when Tor is installed or updated and
clears it on uninstall. Tor can forward onions to the ordinary peer listener on
18353 before registration succeeds. Tor also uses that listener when the relay
binding is missing or disabled and the P2P binding is still enabled and exported.
Registration keeps the onion hostnames and uses the P2P binding's preferred
external port, 18353. A historical mapping on another external port can move to
18353.

| Interface ID | Type | Internal port | Transport and availability |
| --- | --- | --- | --- |
| `peer` | p2p | 18353 | Raw Bitcoin P2P; enabled when listening is on and inbound slots are nonzero |
| `rpc` | api | 18352 | HTTP JSON-RPC with Basic/Bearer authentication and a StartOS TLS binding; initially disabled |
| `electrum` | api | 50005 | Raw TCP plus StartOS TLS, preferring external 50006 for TLS; initially disabled |
| `esplora` | api | 3005 | Unauthenticated HTTP REST plus StartOS TLS; initially disabled |
| `health` | api | 9335 | Unauthenticated `/healthz`, `/readyz`, `/progress`, and optional `/metrics`; HTTP plus StartOS TLS |
| `sv2` | api | 18445 | Stratum v2 Noise protocol; initially disabled |

Peer permission grants use IP addresses or CIDR ranges. Supported names are
`bloomfilter`/`bloom`, `noban`, `forcerelay`, `mempool`, `download`, `all`, `relay`,
and `addr`, with optional `in`/`out` directions. Bare IP/CIDR grants retain upstream's
implicit permissions. Global trust switches and whole-listener grants are not exposed.
IPv4 grants also match IPv4-mapped sockets on the dual-stack listener.
Connections through the marked onion listener skip source-IP grants.

Core-style REST is an optional unauthenticated path on the RPC listener. Electrum and
Esplora do not gain authentication from their StartOS interface type. Reachability,
domains, and onion addresses are selected by the operator per interface.

Add, copy, and remove onions in the **Tor** section of **Interfaces → P2P**.
The runtime config passes enabled plaintext public IPv4, IPv6, and Tor
endpoints with their actual ports as `external_ip`. Changes to that list
restart rbitcoin. Eligible direct peers receive a public IP announcement, and
eligible peers reaching the marked listener receive only an onion announcement.
`getpeerinfo` reports `network=onion` for inbound peers on the marked
listener. `addr` shows the relay's loopback TCP source and ephemeral port,
and `addrbind` shows `127.0.0.1:18354`. A bridge service that connects to
port 18355 reaches the same listener and receives the same network label.

New installs default to **Through Tor** so rbitcoin can broadcast local
transactions to known IP peers. With Standard routing, private broadcast needs
a known onion peer or, when I2P is enabled, a known I2P peer. The default Testnet5
peer list contains only DNS names for IP peers.

Standard routing uses direct IP connections and the Tor service for onion peers.
With I2P enabled, **Accept incoming I2P connections** gives the node a persistent
I2P destination and requires a positive incoming peer limit. It works with incoming
IP and Tor connections disabled and uses the existing SAM binding. Once active,
the address appears in `getnetworkinfo.localaddresses` with port `0`.
Use `:0` for manual I2P peers.

Through Tor sets the general SOCKS proxy as well, preserving SOCKS credential
randomization and routing hostname resolution through the proxy. It disables I2P.
Testnet5 has no upstream seeds. The package starts with two public Testnet5
peers, `lapis.erisian.com.au:18353` and `tn5.21m.dev:18353`. Operators can
replace them under **Advanced Peer Settings**. Keep at least one Testnet5 peer
configured. [Published peer list](https://github.com/p2poolv2/p2poolv2/blob/main/docs/testnet5.md)

Manual local peers
are rejected in Through Tor mode. Incoming interfaces remain separately managed.
This controls the supported package configuration, not every administrative RPC:
upstream manual RPC dial paths can bypass network selection, and its CJDNS dialer
can connect directly. No OS-level traffic confinement is claimed.


### Provider contract for rbitcoin Space

Use a running dependency on `rbitcoin-testnet5` with health IDs `rpc`,
`electrum`, and `esplora`. Resolve each binding with
`sdk.host.getBridgeAddress(effects, { packageId, hostId, internalPort, ssl: false }).const()`.
The interface ID is also its host ID. The address contains the port assigned by
StartOS.

Use `public/.cookie` for new dependents, with the read-only mount and UID
assignment described above. Existing dependents can keep mounting `main`
read-only to read `datadir/rpc.cookie`. Both files contain the HTTP Basic
credential `rbitcoin:<password>`. The separate `main/datadir/rpc.token` holds
the Bearer token. Electrum and Esplora require no credentials.

The `apis` action accepts the same partial input as the mainnet package:
`{ rpc: { selection: 'enabled' }, electrum_listen: true, esplora_listen: true }`.
The `indexes` action accepts `{ sh_index: true }`. New dependents can request all
four settings in one `autoconfig` task using
`{ rpc: true, electrum: true, esplora: true, sh_index: true }`. TCP RPC, Electrum, Esplora,
and address history start disabled. Enable the APIs and generate RPC credentials
before connecting the explorer.

## Installation and First-Run Flow

Init writes the node settings and seeds the Testnet5 peer list. Optional APIs,
indexes, pruning, and metrics start disabled.

Before the first start, configure pruning and indexes. Enabling
TCP RPC without credentials raises a critical credential task. Its action generates
and stores a random password and separate Bearer token. On the next node start,
the package writes the exact upstream token and `username:password` cookie formats
with owner-only permissions. The fixed Basic username is `rbitcoin`.

## Actions

Actions are grouped into **Chain and storage**, **Peers and privacy**, **Clients and
mining**, and **Policy and logging**. Recovery actions are in the **Recovery** group after the other package action groups. Within Policy and logging, Mempool appears before Logging.
StartOS sorts actions within each group by action ID. `peers-advanced` places Advanced Peer Settings immediately after Peer Settings; numeric prefixes are not used. Configuration changes
restart a running node and are safe to repeat with the same values, except that enabling pruning can
permanently remove historical witness data and enabling indexes can require
substantial work.

| Action ID | Purpose and cost |
| --- | --- |
| `indexes` | Address history, compact block filters, then Silent Payment tweaks with a conditional output threshold. With pruning, upstream refuses to enable tweaks if the index does not cover the data already pruned. Disabling tweaks while pruning may prevent re-enabling them later. Each index uses additional storage and may backfill after synchronization. |
| `storage` | Witness pruning, a conditional cache-size threshold in MiB (encoded input-record bytes, excluding memory overhead), HDD scheduling, and the disk I/O backend. Automatic I/O leaves `RBITCOIN_IO` unset. Pruning and cache fields include help descriptions. Pruning warns before selection; its Disabled option is unavailable after a prune marker exists. With tweaks enabled, upstream refuses pruning if the index does not cover the blocks that would be removed. |
| `peers` | Peer Settings for outgoing routing and separate IP/Tor and I2P incoming controls. |
| `peers-advanced` | Automatic peer networks, manual sync/follow peers, and separate incoming/outgoing connection limits. At least one manual Testnet5 peer is required. Saved peers may also be used during initial sync. |
| `mempool` | Weight budget, expiry, persistence, blocks-only mode, and minimum relay fee. The UI uses MWU, hours, and sat/vB; the relay fee defaults to 0.1 sat/vB. Configuration retains upstream units. |
| `permissions` | IP/CIDR permission grants for specific peers. An empty list means no grants. |
| `apis` | Optional RPC, Electrum, Esplora, and metrics. Core REST appears only under enabled RPC. Enabling an API adds its interface; disabling it removes it. |
| `apis-limits` | Advanced API concurrency, subscription and history limits, shown only for enabled client APIs. The unpaged history limit checks paying transactions, matching outputs, and the total output count of each paying transaction. The queue threshold applies to joins, paged history reads and streamed history. Reads run one at a time above the threshold for either paying transactions or total decoded outputs. RPC requires a positive count. Disk reads offer Automatic or Custom. |
| `mining` | Minimum template fee, optional Esplora templates, and Stratum v2. The template fee defaults to 0.001 sat/vB. Fee entry converts exactly to upstream BTC/kvB. Enabling Stratum v2 reveals its required authority key; disabling it retains that key. |
| `node-logging` | Log level and optional API call log. API logging records wallet requests and has no package-provided rotation. |
| `view-rpc-credentials` | Returns saved credentials without changing them; disabled until both exist. |
| `set-rpc-credentials` | Displays Generate or Replace according to stored credentials. Generates and returns a password and separate Bearer token. Repeated use replaces both and restarts a running node; all RPC clients must be updated. The action warns before rotation. |
| `autoconfig` | Hidden action used by dependency tasks. It shows the requested fields and locks them to the task’s values before the user confirms. |

Dependents can import `autoconfig` from
`rbitcoin-startos/startos/actions/config/autoconfig`. The input fields are the
booleans `rpc`, `electrum`, `esplora`, `sh_index`, and `prune`. Task matching
uses the saved pruning setting. A task that requires an archive requests
`prune: false`. If the store is already pruned,
schedule **Resync from scratch** before applying the task. Turning off RPC also
turns off Core REST. Before turning off Esplora, turn off **Esplora block
templates** in **Mining** if they are enabled.
Enabling pruning is done through **Storage and pruning**.

All visible wrapper strings are translated into Spanish, German, Polish, and French.
Technical protocol names and selectable enum tokens retain their values.

## Tasks

A critical task points to `set-rpc-credentials` whenever TCP RPC is enabled and either
stored credential is missing. Generating credentials or disabling TCP RPC clears the
condition. Optional client APIs do not force credential setup when they are disabled.

## Recovery

**Resync from scratch** schedules a reset and stops the service. Settings, RPC
credentials, and the I2P destination remain. Choose settings before starting
again. At the next start,
the package deletes the chain, indexes, peers, mempool and API log before
launching the node. Disk space is reclaimed then. The service logs report when
removal starts, repeat while it is in progress, and report when it completes. If
the stop request fails,
the action warns that the reset was scheduled and may still run on the next
start; check service status and logs before starting. If deletion fails or is
interrupted, the request remains and the next start retries it. Restore clears
the pending request, so restoring a backup does not replay the reset.

**Rebuild address history** and **Rebuild transaction lookup** queue an offline
index removal and restart a running service. A stopped service processes the
request on its next start. The request is kept until removal succeeds, then the
node rebuilds the index from the retained archive. Address history must be
enabled for its rebuild. Rebuilds can take hours and extra disk space. An
interrupted rebuild resumes using rbitcoin's normal recovery behavior.

## Health Checks

Process liveness and client readiness are checked independently. Both probes
use the health listener, which upstream starts before opening the store.

- `node`: requires an HTTP success from `/healthz`. Failure means the node is not
  responding or reports unhealthy; inspect the service logs.
- `peers`: stays visible during initial sync and normal operation. During IBD it
  reads the current node's INFO progress log: a positive count reports outgoing
  sync peers, a reported zero points to Manual peers after startup grace, and
  a missing or 30-second-old sample reports unavailable telemetry while waiting. The latest count is the IBD coordinator's
  sampled alive-slot count; a stuck coordinator can leave that count stale even
  while the status thread keeps logging. Observations reset on every node process
  start, and captured stderr is forwarded unchanged. With log level warn, error,
  or off, this reporting check is disabled during IBD with an explanation; P2P
  networking remains enabled. After IBD it uses the private RPC socket for actual
  incoming/outgoing counts. During the indexing transition, zero outgoing peers
  remains a waiting state. The startup grace period is five minutes.
  positive counts pass immediately, while failures show Starting during grace.
  It polls every 30 seconds normally and every five seconds when starting or
  failing. Missing required Tor and unavailable optional I2P receive explanations.
- `peer-routing`: an internal, hidden startup gate for I2P-only configurations
  without a SAM binding. The visible Peers check explains the wait.
- `synchronization` appears as **Readiness**. After `/readyz` succeeds, the check
  verifies block 0 over the Unix RPC socket. It fails if the genesis is unavailable
  or wrong. During sync and indexing it reports progress when available. The
  package sets the upstream tip-age threshold to seven days for Testnet5. This
  affects initial download and readiness. Once upstream reports a stale tip, the
  check asks the operator to verify peers and recent blocks.

Enabled JSON-RPC, Core REST, Electrum, Esplora, metrics, and Stratum v2 each
have a separate check; disabled interfaces have no check. These checks run first
after 30 seconds, then every 30 seconds while starting, waiting, or failing and
every 60 seconds while healthy. JSON-RPC also checks that `getblockchaininfo.chain`
is `testnet5`. Stratum checks only that its TCP listener accepts connections;
it does not verify a Noise handshake or template delivery. The readiness check
shows upstream rebuild stages and percentages when available. A responsive API
can be available before the node is fully synchronized. An unavailable API reports
loading with a waiting clock during initial sync or while the node is otherwise
not ready. Readiness keeps its spinner while syncing or rebuilding. If the node
is ready, the check reports a failure and points to the logs. Health messages omit
a trailing full stop, while intentional progress ellipses are preserved.

During initial sync and catch-up, Readiness uses `getblockchaininfo` over the
private `/data/datadir/rpc.sock` Unix socket to show a percentage and current/known
block heights. This socket stays enabled when network JSON-RPC is disabled and
does not need client credentials. The percentage is blocks divided by known
headers, not elapsed work or time; it can change as more headers arrive. If the
local RPC is not available yet, or it has not reported a header target ahead of
the stored blocks, the check falls back to **Syncing...**.

## Backups and Restore

Backups preserve settings, RPC credentials, the I2P destination, peer records,
and the persisted mempool. StartOS stops the service during backup and syncs `main` and `startos`
incrementally. The current backup omits `main/datadir/store/`, which holds the
chain, chainstate, and indexes. The next backup on the same target removes any
older copy of the store from that target's current backup. StartOS restores
each backup with its saved package version. An older backup that includes a
store restores it before you upgrade the package.

On a fresh restore of a current backup, rbitcoin downloads and validates the
chain and rebuilds the configured indexes. A restore onto an existing volume
retains its store. If that store is pruned and the restored settings have
pruning off, the package enables pruning and prompts you to review **Storage
and pruning**. Startup regenerates the runtime configuration and the cookie on
the unbacked-up `public` volume.

## Limitations and Differences

The wrapper preserves upstream defaults except for fixed StartOS data paths, bind
addresses, fixed Testnet5 operation, explicit bootstrap peers, the Testnet5
tip-age threshold, an always-on health listener, a no-copy-on-write data volume,
and the shutdown allowance. Changing an optional setting is an explicit
operator choice.

- Optional APIs and indexes are initially disabled. There is no graphical wallet or
  block explorer frontend, no wallet/private-key RPC, and no complete Bitcoin Core RPC
  compatibility claim.
- Electrum and Esplora each apply upstream's limit of 16 simultaneous connections
  per source. Clients behind the same NAT or non-loopback forwarder can share
  that limit.
- Publish Tor addresses through the StartOS Tor service. Native I2P reception
  serves Bitcoin peer connections. Electrum and Esplora use their StartOS
  interfaces.
- Manual peers supply the regular outbound targets during initial sync and
  normal operation. Private broadcast can also use peers learned by the node.
- Arbitrary paths/listener ports, shell notification commands, host suspend inhibition,
  timed process exit, smoke/test flags, mock time, activation overrides, and destructive
  sticky rebuild environment flags are not exposed as actions. They are deployment
  plumbing or development tools rather than normal node configuration. Native RPC
  cookie permission widening is unnecessary because the package owns the credentials.
- Bitcoin network selection (Testnet5 is fixed), consensus overrides, unstable environment tuning, protocol
  timing, broad peer trust, and custom AS-map paths are not exposed. These use the
  pinned upstream defaults. API disk-read concurrency offers Automatic (stored as 0) or a positive custom count. Automatic uses one read on HDD, otherwise CPU count minus one, with a minimum of one. The RPC form shows the effective count: upstream’s 0 alias is displayed as 16.
- A successful package build does not establish runtime, IBD, client, restart, or backup
  compatibility on a StartOS server.

## Releases

Push the `testnet5` branch before tagging a release. Tag the release commit on
that branch with a signed tag ending in `-testnet5`, such as
`v0.10.0_0-testnet5` for package version `0.10.0:0`. The GitHub Release workflow
verifies that the tagged commit is on `origin/testnet5` and builds from the tag.

## Manual validation

Use these checks on an authorized StartOS host after the local package review.

1. Inspect the package for the `rbitcoin-testnet5` ID and the intended CPU
   architecture. Run it beside the mainnet service and verify that each has its
   own volumes and assigned interface addresses.
2. Start with the default Testnet5 peers. Check that **Peers** reports a
   connection, **Readiness** tracks sync, and the node reaches readiness.
   Verify that loss of peer connectivity is visible in **Peers**.
3. Enable JSON-RPC, Electrum, Esplora, and the address-history index, then
   generate RPC credentials. Use the sibling explorer's bridge addresses and
   mounted cookie. Check `getblockchaininfo.chain` for `testnet5`. Compare
   `getblockhash 0`, Electrum `server.features.genesis_hash`, and Esplora
   `GET /block-height/0` with the BIP95 genesis above.
4. Restart the service and check that the chain, indexes, and RPC credentials
   persist. Rotate the credentials and verify the dependent reconnects with
   the updated cookie. Check `public/.cookie` after the JSON-RPC health check
   passes. Exercise the legacy mount if the explorer still uses it.
5. If incoming Tor peers are enabled, check the onion address in **Interfaces
   → P2P** and confirm an inbound connection reaches the marked listener.

## Quick Reference for AI Consumers

This summary identifies the package's administration surface. The source models and
manifest remain the authority for defaults and image selection.

```yaml
package_id: rbitcoin-testnet5
image: rbitcoin
architectures: [x86_64, aarch64]
subcontainers: [rbitcoin]
volumes:
  main: /data
  startos: unmounted
  public: unmounted
file_models:
  - startos/rbitcoin.conf
  - startos/store.json
startos_managed_env_vars:
  - RBITCOIN_IO
dependencies:
  tor: conditional
  i2pd: conditional
interfaces:
  peer: { type: p2p, port: 18353 }
  rpc: { type: api, port: 18352 }
  electrum: { type: api, port: 50005 }
  esplora: { type: api, port: 3005 }
  health: { type: api, port: 9335 }
  sv2: { type: api, port: 18445 }
actions:
  - autoconfig # hidden; used by dependency tasks
  - set-rpc-credentials
  - view-rpc-credentials
  - apis-limits
  - indexes
  - storage
  - peers
  - peers-advanced
  - mempool
  - permissions
  - apis
  - mining
  - node-logging
tasks:
  - { action: set-rpc-credentials, severity: critical }
  - { action: peers, severity: important }
health_checks: [node, synchronization, peers]
```
