# br-lasting-key, reading 3 of 3cb276e3f8 (31 December 2026)
Read whole against the code and Cloudflare's pages, fetched anew. No test was run. Mends: 9adb36c7eb (nobody but its writer has read it).

## Mended
1. **Two ids that no team set would have been sent back.** Today's get page doesn't have `account_id` and `account_tag`, but Cloudflare's own client does (npm `cloudflare` 4.5.0, `AIGatewayGetResponse`: both required). Where an account still answers them, they would have gone back as settings "that this build doesn't know"; a strict PUT would then refuse every update of a gateway, and every first lasting key. Both are left out now, in the installer and in the keyholder; both stand-ins have the tag.
2. **A short text could take a secret apart.** Since every text of an unknown setting is hidden, a short one ("up", "on") was replaced inside a longer secret before that was looked for. What stayed was either pieces of under 8 characters, in sight, or nothing at all of Cloudflare's words. In `call.ts` the longest go first, and the short ones only once no part of a longer one stands. The case of the refusal has such a text now and would fail on the old code.

## Found right
- `NOT_SET` is what the get page has and the update page doesn't, plus `store_id` in the installer, and now the two ids.
- No page says that a secret is masked as it is read, so nothing says that a mask could be written back. `otel.authorization` is a secret's name, not its value.
- A refusal: Cloudflare's words stand on the page, with the name of the setting refused. At the keyholder only `store-refused` is told, which speaks of the gateway and of a smaller key.
- **ANTHROPIC_API_KEY:** `Home.start` gives a key only where `.program-key` is in that home folder; the environment is made anew (`process.mts`), and a sign-in at a terminal never gets one. The new case is right by the code (`token-7`, `token-0`), but **it passes on the code before 3cb276e3f8 too**: it holds a promise, and catches nothing that was wrong.
- The rows of plans.json: `isSignInFor` and `isTakenHere` take `anthropic-api` with Claude Code, and the door and the ways of `unattended` agree; Claude Code has no doubtful words, so the row shows none.
- The cases of the unknown setting (installer and keyholder) fail on the old code, which dropped it.

## Left, not mended
- Whether Cloudflare's PUT ignores or refuses a field it doesn't know isn't on its page. If it refuses, each read-only field that it adds later stops a change of a gateway, and a first lasting key where the gateway has no store, until a release names it. Nothing is changed then and it is told, so I left the choice of reading 2. Its 400 has a `path`, by which a refused field could be left out alone; that would be a new piece.
- A short text of a setting is hidden inside ordinary words as well ("json", "on"): ugly, not wrong. Where Cloudflare names some address of its own and the team has a collector, "https://" counts as a part of a secret and the words are dropped whole.
