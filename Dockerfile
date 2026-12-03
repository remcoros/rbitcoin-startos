# syntax=docker/dockerfile:1.6

FROM ghcr.io/rbitcoin-org/rbitcoin:0.10.1@sha256:0c4afa8d753bb3227afef5ac05aaaa0a5852e80bb1e83eedf1223616be1dbd22 AS upstream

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
