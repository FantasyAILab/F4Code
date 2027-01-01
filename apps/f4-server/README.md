# F4 Server

An optional self-hosted directory of F4code environments backed by Node and SQLite.
Each environment handles its own authentication and connections. If you already
know your host's address, you can [pair directly](../../docs/user/remote-access.md#pair-through-your-own-reverse-proxy)
or use [desktop-managed SSH](../../docs/user/remote-access.md#desktop-managed-ssh) without running a directory.

## Quick Start

```bash
node apps/f4-server/src/bin.ts
```

Environment variables:

- `F4_SERVER_HOST` — bind address (default `127.0.0.1`; set `0.0.0.0` or your WireGuard IP for remote access)
- `F4_SERVER_PORT` — port (default `8787`)
- `F4_SERVER_DATA_DIR` — state & SQLite directory (default `~/.f4-server`)
- `F4_SERVER_TOKEN` — bearer token (auto-generated into `~/.f4-server/admin-token` with `0600` permissions if omitted)

## Endpoints

- `GET /health` — liveness & online environment count
- `GET /v1/environments` — list registered environments and their LAN/WireGuard/HTTPS + MCP URLs
- `POST /v1/environments/register` — register or heartbeat an F4code environment
- `DELETE /v1/environments/:id` — unlink an environment
- `POST /v1/environments/:id/pairing` — create a single-use 5-minute discovery code
- `POST /v1/pairing/redeem` — redeem a discovery code for the registered environment's metadata
- `GET /v1/mcp/endpoints` — list online MCP URLs across registered environments

## Look up a host and pair a device

Keep the directory on loopback or protect it with HTTPS. The administrator token
can change any registration. Keep it on the directory host. The following shell
example uses the default data directory and generated token.

```sh
directory=http://127.0.0.1:8787
directory_post() {
  printf 'Authorization: Bearer %s\n' "$(cat "$HOME/.f4-server/admin-token")" |
    curl -fsS -H @- -H 'Content-Type: application/json' --data "$2" "$directory$1"
}
directory_post /v1/environments/register \
  '{"id":"workstation","label":"Workstation","endpoints":["https://code.example.com"]}'
directory_post /v1/environments/workstation/pairing '{}'
```

Replace the example address with the origin of your F4code host. Share just the
returned discovery code with someone who should see the registered addresses.
The code expires after five minutes and can be used once. On a computer with
this checkout, run the following command and enter the code when prompted.
Use your trusted directory's HTTPS origin if it runs on another machine.

```sh
node apps/f4-server/src/discover.ts http://127.0.0.1:8787
```

The helper lists candidate addresses without contacting them. Verify an address
independently against your proxy or network configuration. The directory's
label, ID, fingerprint and `scopes` are supplied by its administrator and cannot
prove ownership or grant access.

On the F4code host, run the following command from a local or SSH shell.

```sh
f4 pair --url https://code.example.com
```

Use the new QR code or pairing link in **Add environment** and confirm the
address. Keep this link private. Never put the pairing link, an environment
token or the directory administrator token in a registration or discovery prompt.
Remove a paired device in **Settings → Sharing & access** on the F4code host.
Deleting a directory registration invalidates its unused discovery codes and
leaves existing client sessions in place.
