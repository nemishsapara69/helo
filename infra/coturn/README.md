# coturn

TURN is what makes WebRTC work between two users behind symmetric NAT or a
corporate firewall. STUN alone only helps when a direct path exists.

The compose file runs coturn with long-term credentials:

```
--user=${TURN_USERNAME}:${TURN_CREDENTIAL}
```

`GET /api/turn-credentials` returns those same credentials to the browser, so the
TURN settings in `.env` must match the container's.

## Ports

| Port | Protocol | Purpose |
|---|---|---|
| 3478 | TCP + UDP | TURN control |
| 49160-49200 | UDP | Relay media range |

Open the relay range in the security group / firewall. Narrowing it below ~40
ports will break calls under load.

## Production checklist

- [ ] Public DNS name (e.g. `turn.helo.example.com`) pointing at the host
- [ ] `TURN_URL=turn:turn.helo.example.com:3478?transport=udp`
- [ ] `TURN_CREDENTIAL` is long and random, not the compose default
- [ ] TLS on 5349 (`--tls-listening-port`) if clients sit behind restrictive proxies
- [ ] `external-ip` set when the host is behind 1:1 NAT
- [ ] Relay range open inbound and outbound

## Verifying

```bash
# from an external machine, with a browser
# https://webrtc.github.io/samples/src/content/peerconnection/trickle-ice/
# add the turn: URL plus username/credential and confirm a relay candidate
```

If only `host` and `srflx` candidates appear, TURN is not reachable.
