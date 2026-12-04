# syntax=docker/dockerfile:1.6

# Temporary source build for testing rbitcoin master ahead of 0.11.0.
FROM rust:1.99.1-alpine@sha256:44819b27be4c97b0e4d7203bd2e02c4820f97700211b6a37fb4c246a2de59383 AS upstream

RUN apk add --no-cache build-base cmake
WORKDIR /src
ADD --checksum=sha256:f0cd91707d464f74ed41b3ce2de533e4b424cab88e5ef60ac1f2616b2bf63f2b \
    https://codeload.github.com/rbitcoin-org/rbitcoin/tar.gz/5b645000a26dbfc841455adf386cbc066ad4be27 /tmp/rbitcoin.tar.gz
RUN tar -xzf /tmp/rbitcoin.tar.gz --strip-components=1 \
    && cargo build --locked --release -p rbitcoin-node -p rbitcoin-cli \
    && install -m 0755 target/release/rbitcoin-node target/release/rbitcoin-cli /usr/local/bin/

FROM alpine:3.24.4@sha256:93b41ef40b1677fce8fcc64ff4af09daddfacf5040afde618bc46c1e2d1cc7d4

RUN apk add --no-cache e2fsprogs-extra findutils socat util-linux

COPY --from=upstream /usr/local/bin/rbitcoin-node /usr/local/bin/rbitcoin-cli /usr/local/bin/

USER 10001:10001
WORKDIR /data
RUN --network=none rbitcoin-node --version && rbitcoin-cli --version
VOLUME ["/data"]
EXPOSE 8333
STOPSIGNAL SIGTERM
ENTRYPOINT ["/usr/local/bin/rbitcoin-node"]
