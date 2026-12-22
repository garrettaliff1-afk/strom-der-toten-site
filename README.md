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
