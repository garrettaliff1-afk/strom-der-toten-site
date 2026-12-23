# strom-der-toten-site

Garrett's site + the Strom der Toten leaderboard, on Cloudflare Workers.

| File | URL |
|---|---|
| `index.html` | `/` |
| `games.html` | `/games` |
| `strom-der-toten.html` | `/strom-der-toten` (the game) |
| `leaderboard.html` | `/leaderboard` |
| `worker.js` | `/api/*` leaderboard API (D1 database `strom-leaderboard`) |

Every push to `main` redeploys via Cloudflare Workers Builds.

Leaderboard ranking: round reached, then kills, then fewer bullets fired.
To remove a bad entry: set an `ADMIN_KEY` secret on the Worker, then
`curl -X DELETE https://<site>/api/score/<id> -H "x-admin-key: <key>"`.

## Development and regressions

Run `node --test tests/*.test.mjs` with Node.js 24 or later. Tests use an in-memory SQLite database and isolated game logic; they never contact production. Before release, smoke-test both maps and modes in a browser, including mobile and controller input.

Leaderboard requests support optional `map=all|Eisenhof|Lichtspielhaus` alongside `mode=std|chaos|all`. Omitting the map keeps the original all-maps behavior. Existing scores and browser storage keys are preserved. Server validation deters casual fake submissions but is not authoritative gameplay verification.

## Online co-op beta

- `/coop` is the private lobby and match client. Create a room, share its eight-character invite code or link, then have 2–4 players ready up and let the host deploy.
- The Worker entry point routes `/api/coop/*` to a dedicated SQLite Durable Object (`COOP_ROOMS`); all other requests retain the existing leaderboard Worker behavior. The first deploy registers the `coop-v1` migration. No new D1 table or external service is required.
- Each room simulates the shared world on the server at 20 Hz and sends snapshots at 10 Hz. Clients send inputs only. Weapon loot, ammunition, augments, perks and points are individual. Doors, objectives and rounds are shared. Friendly fire is off; hold Use beside a downed ally to revive. Players who bleed out return at the next wave if connected.
- Sessions are authenticated using random private WebSocket tokens. Unconnected lobby slots expire after two minutes. Disconnected players have a 30-second in-match grace period while their team continues playing; matches are not checkpointed across Worker restarts. Idle rooms expire, and new room creation/join attempts are rate-limited.
- Co-op is currently a separate Standard-map ruleset with six base weapon archetypes. It uses the original textured map art, animated 3D character rigs on WebGL-capable devices and illustrated fallback characters, with co-op lighting, teammate markers and a tactical map. It does not use solo collection saves, Chaos mode, solo score submission or the full solo exotic/wonder weapon system. Controller and touch inputs need physical-device verification.
- To refresh map/weapon geometry after solo changes, run `node scripts/sync-coop-data.mjs` and `node scripts/sync-coop-art.mjs` from the repository root and rerun tests. Generated client art is extracted from the solo game; edit the solo source or the generator rather than manually editing it. The script preserves separately tuned co-op perks and augments.
- Before production deployment: verify Cloudflare account Durable Object usage/limits, then test an isolated preview with two real browser sessions on both maps. Test lobby creation, joining, host disconnect, reconnect, down/revive, round changes, objective completions and match results. Local tests cover deterministic simulation and mocked room lifecycle, not the deployed WebSocket runtime. The renderer regression tests exercise both maps and both character paths with mocked graphics contexts; verify actual WebGL output and frame rate on supported browsers before deployment.
