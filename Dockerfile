# syntax=docker/dockerfile:1.6

FROM ghcr.io/rbitcoin-org/rbitcoin:0.10.0@sha256:448c99710b4034113709d85a07746d13e61e386de3d7999a54884a5560cbf5d6 AS upstream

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
