# rbitcoin

## What you get on StartOS

This package runs on mainnet with optional JSON-RPC, Electrum, Esplora, and Stratum v2 interfaces.
APIs, indexes, pruning, and metrics start disabled. There is no web frontend.

## Getting set up

Mainnet needs substantial disk space and an initial sync.

1. Choose your pruning policy in **Storage and pruning** before syncing.
2. Choose your **Indexes**. Wallet history in Electrum and Esplora needs the address
   history index. Enable compact block filters or the Silent Payment index if your
   client needs them. Indexes need extra disk space and time to build.
3. Enable interfaces in **Client APIs**. For RPC, run **Generate RPC credentials**
   and save the password or Bearer token for your clients.
4. Start the node. Wait for the **Readiness** health check to pass before connecting
   clients.

Other StartOS services may ask you to enable APIs or address history, or to keep
pruning off when they need the full chain.

Leave **Disk I/O backend** on **Automatic** in **Storage and pruning** unless you need an
override. It appears below **Optimize for HDD**.

## Using rbitcoin

Use the **JSON-RPC** address with HTTP Basic authentication, username `rbitcoin`, and
the generated password. For Bearer authentication, send the separate token in the
`Authorization: Bearer` header. **View RPC credentials** shows the saved credentials.
**Replace RPC credentials** replaces both secrets and restarts a running node.
Update clients that use a saved password or token afterward. Compatible StartOS
services can use the RPC cookie once the **JSON-RPC** health check passes.

Use **Electrum** for compatible wallets. Use a `tcp://` address for plaintext or an
`ssl://` address for the StartOS TLS connection. Wallet address history needs the
address-history index. **Esplora** is a REST API for compatible clients, without a
bundled block explorer website. During initial sync, both wait for the chain to
reach the minimum required work and for the address-history index to catch up if
you enabled it.

The **Health** interface provides `/healthz`, `/readyz`, and `/progress`.
Enable metrics in **Client APIs** to add Prometheus `/metrics`. Esplora,
Electrum, health/metrics, and optional Core-style REST do not require RPC credentials;
choose their reachability accordingly.

Use **Mining** for template policy and an optional Stratum v2
provider. Generate or supply a valid authority key before enabling it. The provider
uses Noise encryption; miners need its matching authority public key from the node
logs.

### Peer connections

Use **Peer Settings** to choose how rbitcoin connects:

- **Standard** connects directly to IPv4 and IPv6 peers. Onion peers use the Tor
  service when it is installed and running. Direct peers can see your outbound IP.
- **Through Tor** routes IPv4, IPv6, and onion peer connections through Tor,
  including manually specified peers. If Tor is unavailable, connections wait;
  there is no direct fallback. Incoming IP and Tor settings still apply.
- **I2P connections** enables I2P in Standard mode. Install and start the I2P
  service. rbitcoin configures the connection automatically. I2P starts disabled.
  Through Tor pauses I2P and keeps your I2P settings. Installing the I2P service
  can restart rbitcoin. After a router outage, rbitcoin retries the connection
  in the background. In **Advanced Peer Settings**, deselect **I2P** under
  **Automatic peer networks** and remove any manual I2P peers before switching
  to **Through Tor**.
- **Accept incoming I2P connections** lets I2P peers reach your node at a persistent
  address. Enable **I2P connections** and set **Maximum incoming peers** above zero.
  If you use **JSON-RPC**, look for the address under `localaddresses` in
  `getnetworkinfo` after it is ready. Use the address with `:0` when sharing it with
  a peer. You can turn off incoming IP and Tor connections and still accept I2P peers.
- **Accept incoming IP and Tor connections** lets other nodes reach yours. Enable a
  public IP in **Interfaces > P2P** and forward the port shown there on your
  gateway. rbitcoin advertises the enabled public IP and port to direct peers.
- For incoming peers over Tor, install and start **Tor** 0.4.9.17:4 or later.
  Under **Interfaces > P2P**, use **Add Onion Service** in the **Tor** section.
  Copy or remove the address from that same section.

If you use `getpeerinfo` to check Tor connections, incoming peers on the dedicated
Tor listener show `onion` in the `network` field.

Use **Advanced Peer Settings** for automatic peer networks, connection limits,
and **Manual peers**. A local node can improve initial sync. Include its port,
for example `192.168.1.10:8333`, and use Standard routing. For I2P peers, use the
`.b32.i2p` address with `:0`. Leave the list empty to
discover peers automatically. A manual list disables normal automatic discovery;
previously known peers may still be used during initial sync. Automatic network
selection does not restrict manually specified peers or incoming connections.

The **Peers** health check stays visible while syncing. During initial sync it
shows outgoing sync peers; afterward it shows incoming and outgoing counts. A
positive outgoing count gets a green check. During startup and initial sync, it
waits for connections or a peer count. Afterward, the check warns if outgoing
connections are missing, with a five-minute startup grace period.
IBD peer reporting needs log level **info**, **debug**, or **trace**. Other levels
disable that reporting until initial sync finishes; networking keeps running.
A clock on an API check means that API is waiting for the node to finish starting
or syncing. **Readiness** shows a spinner and progress while syncing. I2P-only
settings wait for I2P rather than switching to another network.

Use **API limits** for advanced client limits. Electrum and Esplora can reject
large address history requests when the transaction or output count exceeds
the limit. If a request you need exceeds it, raise **Unpaged history limit**.
Larger requests can use more memory. **Queue history queries above** makes
history requests run one at a time when they exceed the threshold for
transactions or outputs processed.

Fees use sat/vB and the witness cache uses MiB. Saving settings restarts a running
node. API call logging includes wallet requests and has no size limit.

If you publish P2P through a tunnel to keep your home IP private, route the node's
outbound connections through that tunnel too, or choose Through Tor. Otherwise
its direct peers can see your home IP. A tunnel used only to obtain an incoming
port does not require this privacy change.

## Recovery

Recovery actions are under **Recovery**, after the other action groups.

Use **Rebuild address history** when the address history index is damaged. Use
**Rebuild transaction lookup** when that index is damaged. The node restarts if
running; otherwise the rebuild starts the next time you start it. The **Readiness**
check shows rebuild progress when available. Address history must be enabled to
rebuild it. The node and wallet APIs may be unavailable while rebuilding.

Use **Resync from scratch** as a last resort. It stops the service and schedules
deletion of its chain data, indexes, peer list, mempool, and API log. Settings,
RPC credentials, and the I2P address remain. Choose pruning and index settings
before starting the service again. The data is deleted and disk space reclaimed at the next start,
before the new sync begins. Check the service logs for removal progress; deleting
the old data can take time. If stopping cannot be confirmed, the reset may still
run on the next start; check the service status and logs before starting. The
initial sync can take days and requires substantial disk space.

Each enabled API has its own health check. The Stratum v2 check shows whether
its port is listening; it does not check template delivery.

During sync, **Readiness** shows the current block height against known headers
and their percentage. This is a block count, not an estimate of remaining time;
later blocks can take longer to process. It works with network JSON-RPC disabled.
While the node discovers its header target, it shows **Syncing...** without a percentage.

## Limitations

Pruning permanently deletes script and witness data older than 288 blocks. Once it
begins, it cannot be turned off for that data store. If you need Silent Payments,
enable the index before syncing with pruning, or let it catch up before enabling
pruning. On an already pruned chain, the index can only be enabled if it covers
the pruned blocks. Disabling the index while pruning can prevent you from enabling
it again later. **Witness cache** sets a size threshold for recent script and witness
data cached in RAM. Memory overhead is extra. Higher values can reduce disk reads;
0 disables the RAM cache while
keeping recent data on disk. If the node cannot start after changing these settings, check its logs.

The package does not provide a wallet, a full Bitcoin Core RPC clone, or a Tor/I2P
router. Tor and I2P are separate services. Through Tor configures supported
peer connections, not an OS-level firewall against advanced administrative RPC
commands. Peer permission grants refer to the address the node
actually sees, which may be a gateway/proxy address for forwarded connections.

Backups preserve your settings, RPC credentials, and I2P address. Backup and
restore skip the chain data and indexes. On an empty data volume, rbitcoin
downloads and validates the chain and rebuilds the indexes you enabled. Allow
time and disk space for initial synchronization. On an existing data volume,
restore keeps the chain store and any files absent from the backup. If the
store is pruned, pruning stays enabled. Check **Storage and pruning** if StartOS
prompts you to review the restored settings.

## Documentation

- [Node operations](https://github.com/rbitcoin-org/rbitcoin/blob/HEAD/docs/operator/operations.md) — configuration options, synchronization, health, and progress.
- [Storage and indexes](https://github.com/rbitcoin-org/rbitcoin/blob/HEAD/docs/operator/storage.md) — disk I/O, index behavior, and pruning.
- [RPC reference](https://github.com/rbitcoin-org/rbitcoin/blob/HEAD/docs/rpc.md) — supported methods and authentication.
- [Client compatibility](https://github.com/rbitcoin-org/rbitcoin/blob/HEAD/COMPAT.md) — supported wallet and API behavior.
