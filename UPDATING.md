# Updating rbitcoin

1. Check stable releases at <https://github.com/rbitcoin-org/rbitcoin/releases>.
   Read the release's operator configuration, schema/upgrade notes, and compatibility
   notes. Use the tagged release source, not the development branch, to audit flags
   and defaults. Never automatically wipe or resync an incompatible data directory.
2. Verify the release tag exists for `ghcr.io/rbitcoin-org/rbitcoin` with
   `docker manifest inspect`, check Linux amd64 and arm64, and resolve the multi-platform
   digest with `docker buildx imagetools inspect`. Verify image revision/version labels,
   UID, working directory, entrypoint, and data layout. Run only `--help` and `--version`
   under `--network none` when chain synchronization is outside the testing scope.
3. Use the published image pinned by digest as the first stage in `Dockerfile`.
   Update `version` in `startos/versions/current.ts` to match the upstream release.
   Verify direct, onion, and I2P P2P announcements, including non-default external
   ports and the I2P port-0 destination. Check that Tor peer reporting follows
   the listener reached, including ordinary-listener fallback.
4. Compare upstream `NodeConfig::default`, `apply_kv`, `validate`, and its environment
   inventory with `startos/fileModels/`, actions, `utils.ts`, and interface ports. Preserve
   upstream defaults; separately justify any StartOS-specific override. Audit new APIs
   and indexes for settings coverage, storage cost, and incompatibilities.
5. Check the published SDK with `npm view @start9labs/start-sdk version`; update the exact
   dependency and lockfile when appropriate. Run `make format`, then `make x86` and
   `make arm`. Inspect both artifacts with `start-cli s9pk inspect`.
6. Installation, chain synchronization, client testing, restart, and backup/restore
   require separate authorization and sufficient storage. Record the observed testing
   boundary in the handoff; package checks alone do not prove runtime compatibility.

For local `master` test builds, resolve `refs/heads/master` from the official rbitcoin
repository. Set the commit in the `Dockerfile` source archive URL and update
`ADD --checksum` with the SHA-256 of that archive. Check the upstream workspace
version in `Cargo.toml` and use it in `startos/versions/current.ts`. If the
compiler in `rust-toolchain.toml` changes, pin the matching Alpine builder image
by its multi-platform digest. Build an x86 test package with:

```sh
npm_config_allow_git=all make x86 VARIANT=master
```

The final Alpine base supplies GNU `find` and e2fsprogs `chattr` in the node image.
To update it, check Alpine's current stable release, resolve its official image tag
to a multi-platform digest, verify Linux amd64 and arm64, and update the Alpine
`FROM` in `Dockerfile`. Keep `apk add --no-cache` and the
`findutils` and `e2fsprogs-extra` packages: BusyBox's tools do not reliably propagate
attribute-setting errors. Check that the final image preserves upstream binary
checksums and runtime metadata, `chattr` supports `+C`, and the setup command touches
only directories and returns nonzero on traversal or attribute-setting failures.
Rebuild both package architectures.
