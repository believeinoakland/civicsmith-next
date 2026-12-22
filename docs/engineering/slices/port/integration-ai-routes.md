# Integration: how AI accounts connect, first stage

22 December 2026, branch `claude/ai-routes`. Merged: `claude/s-keyholder` (`43be341`), `claude/s-provider-programs` (`2e7616d`), then `origin/main` (`f104b07`), which holds `slice/ai-accounts`' code. The next stage changes that package, on `claude/s-ai-routes`.

## How it was checked

- One conflict, in the root `tsconfig.json`: both packages' references are kept. `pnpm-lock.yaml` merged by itself, and `pnpm install` left it as it was.
- The whole tree type-checks (74 tasks). Biome is clean on both packages.
- **No test was run here.** The two branches share no package, and no package was changed here. Each unit's own tests passed on its branch; `ci` runs what the pull request changes.
- Neither package has a stale citation or an open notice.

## Not proved by either unit

- **No provider was signed in to.** Every flow follows the providers' pages, or their unmodified programs against a stand-in.
- **No container was started on Cloudflare,** and the images were not built again after the last fixes.
- **That the platform keeps the keyholder's inner door from the public.** To be checked on the first installed copy.
- Eight of the 18 programs were not run: Claude Code, Cursor, Amp, Devin, TRAE, Tabnine, Antigravity and Muse. The end of Kilo's sign-in is unproved.

## Text for harvest map §6

> **How AI accounts connect: the keyholder and the program host** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../engineering/slices/port/integration-ai-routes.md`). `fleet/keyholder` and `fleet/provider-programs`, for items 332 to 335. (a) *The keyholder alone has a public address,* which takes what a browser brings from a provider's page or a form, and answers none of the main program's requests (`e5y0g4`). *Tradeoff:* one fleet member can be reached from outside, against a token passing through the main program. (b) *Tokens are sealed in the keyholder's own storage under one key kept as its Cloudflare secret* (`mwzw51`). A program can't write a Cloudflare secret, so a renewed token couldn't be kept there. *Tradeoff:* our program opens tokens in memory, and changing the key means that every account connects again. (c) *The keyholder calls a fixed list of routes, by name.* *Tradeoff:* a new route is a new build. (d) *A connection is confirmed in the session that began it.* *Tradeoff:* one more step, against somebody else's account being connected to a member's. (e) *A hosted program's sign-in opens only with the worker's key and a secret the main program keeps sealed to the member.* *Tradeoff:* losing either means signing in again. (f) *A hosted program's network is held outside its container, by host and where needed by path.* *Tradeoff:* the platform ends the encryption at our gate, so the token passes there in the clear; it isn't read. (g) *A program that tries a tool has its answer ended.* *Tradeoff:* some answers are lost. (h) *One answer at a time for a sign-in,* since two could each spend the same renewing token. *Tradeoff:* a member's parallel steps wait. (i) *The signed artifact of the program host holds our part and the hashes of the provider's program; the image is made in the team's account* (`ef9gr8`), since some programs may not be ours to pass on. *Tradeoff:* installing depends on the provider's package still being offered. (j) *Pictures aren't sent to a hosted program until `fleet/agent`'s contract says what a step sends.* *Tradeoff:* until then a member on such a subscription can't have a picture read. The units' other decisions, each with its tradeoff, stand in `keyholder-port.md` and `provider-programs-port.md` there. *With Bob:* that these two programs can open a token, and what a member is told of it (`mwzw51`); and, already in the viewer, the providers whose words stand against this use (`wrnn3d`) and ChatGPT sign-in (`mcrxm7`).

## Canon folds that go with it, not made here

| Entry | Change |
|---|---|
| `e5y0g4` | Add: "The keyholder alone also has a public address, which takes what a browser brings and answers nothing else." If the title changes, three citations follow it: `src/worker.ts` and `test/workers/worker.cases.ts` in the keyholder, `contract.ts` in the program host |
| `ef9gr8` | Decision (i) |
| `p1zyf3` | "the seven members" becomes "the ten members"; `185jqm` and `sppjdb` already say ten |
| `mwzw51`, `wrnn3d` | Only after Bob's answer |

## What the next stage, `slice/ai-accounts`, takes from these

- **The keyholder:** `open` becomes `begin`; `finish` becomes `confirm`, with the receipt; `renew` goes. The account keeps the connection's name. `SignInEnd` gains the pasted address. The form draws the ticket's field first. `declined` may come without a connection. The person is told when `replaced` is `not-confirmed` or `not-offered`.
- **The program host:** the account keeps the reference with its `holder`, sealed to the member, and rebuilds it with `readSignInRef`. It is not a provider's token. Disconnecting calls `signOut`.
- **ChatGPT sign-in connects nobody by default.** The keyholder answers `not-installed` until an installation sets `REGISTRATIONS`. It must stay so until Bob answers on `mcrxm7`.
- **A member is told the same two limits for either route,** as the question to Bob recommends.
- **A pasted API key has no route yet that avoids the main program.** `../survey/i-openai.md` (point 9) gives it to the keyholder: from the browser to a route of its own, which puts the key in Cloudflare's store. The keyholder's contract has no such route, and neither unit's report asks for one. It is not a small change: the keyholder would hold a credential able to write to that store, which then joins what an attacker could take. See the end.

## Left for other packages

| Package | Change |
|---|---|
| `fleet/agent` | Calls through `keyholder(...).call`; for ChatGPT sends `store: false` and `stream: true` and leaves out `max_output_tokens`. Queues on `busy`, puts the opening statement in `instructions`, reads `signed-out` as an invalid token and `whole: null` as "not known to be whole" |
| Composition root | `form-action` allows the keyholder's address; the page at `RETURN_TO` confirms only in the session that began |
| Distribution | The keyholder's public address, sealing key and settings; the program host's images, `SEAL_KEY` and `PROGRAMS` |
| `edge/words` | A text for each code and limit of both contracts |

## For the coordinator to decide

**Who gives the keyholder its route for a pasted key?** *Recommended:* the next stage, contract first, in `fleet/keyholder` as well as `slice/ai-accounts`, since the two sides of the exchange must agree. *Tradeoff:* the keyholder gains a second job and a credential, against a key that the main program sees on its way. The next stage's brief names only `slice/ai-accounts`, so it must be told.
