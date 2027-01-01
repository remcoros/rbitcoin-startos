# syntax=docker/dockerfile:1.6

FROM ghcr.io/rbitcoin-org/rbitcoin:0.11.0@sha256:ddf3a3d1090b79e10597a2bdc747a22c2cc6abe1cbeb2bf5ee5bd609b4b61d24 AS upstream

FROM alpine:3.24.4@sha256:93b41ef40b1677fce8fcc64ff4af09daddfacf5040afde618bc46c1e2d1cc7d4

RUN apk add --no-cache e2fsprogs-extra findutils socat util-linux

COPY --from=upstream /usr/local/bin/rbitcoin-node /usr/local/bin/rbitcoin-cli /usr/local/bin/

USER 10001:10001
WORKDIR /data
RUN --network=none rbitcoin-node --version && rbitcoin-cli --version
VOLUME ["/data"]
EXPOSE 18353
STOPSIGNAL SIGTERM
ENTRYPOINT ["/usr/local/bin/rbitcoin-node"]
