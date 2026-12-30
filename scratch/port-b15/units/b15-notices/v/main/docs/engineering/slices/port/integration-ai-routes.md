# Integration: how AI accounts connect

**Recorded as harvest map §6 item 349 (22 December 2026), which governs where this file differs.** Decision (p) below is withdrawn there: a use switched off on the account that would pay is refused and never moves on. (b), (e) and (f) wait for Bob's answer on `mwzw51`, and no installed site offers a subscription sign-in before it. The folds listed here are made (`ckrky3vj6`), except on `mwzw51` and `wrnn3d`.

22 December 2026, branch `claude/ai-routes`, in two stages. The second is at the end; where it differs from the first, the second holds.

**First stage.** Merged: `claude/s-keyholder` (`43be341`), `claude/s-provider-programs` (`2e7616d`), then `origin/main` (`f104b07`), which holds `slice/ai-accounts`' code.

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

## Canon folds that go with it (made with item 349, but for the last row)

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

---

# Second stage: `slice/ai-accounts` on both routes

Merged: `claude/s-ai-routes` (`eadc194`), with no conflict, then `origin/main` (`7eb13c4`), with one conflict in the root `tsconfig.json`: both sides' references are kept (77, each once). `pnpm install` left the merged lockfile as it was.

## Changed here

- **`dist/ai-list`, test fixtures only** (`test/workers/support.ts`): `signIn` for `signInEnds`, `checks` inside each plan, and `moves`, as `ai-routes-port.md` foresaw.
- **`intake/fetch`, one test** (`test/workers/services.cases.ts`): it failed the first `ci` run, through no change of these branches. It asked a service 20 times in a row and expected never to be held, but the gaps are drawn by chance, so about one run in nine is held for a moment (simulated). It now asks again at the instant it is told, and the bound on the whole time stands unchanged.
- **`kernel/credentials`, comments only:** seven citations of `1yvbjm` take its present title.

## How it was checked

- The whole tree type-checks: 77 of 78 tasks at once, and `dist/ai-list` after its fixtures were mended.
- `dist/ai-list`'s 48 tests and `kernel/credentials`' 131 pass. They were run because both packages were changed here.
- `slice/ai-accounts`' tests were not run again: one branch alone changed it, and `ai-routes-port.md` states that they pass. `ci` runs them against main.
- Biome is clean on `dist/ai-list`. No citation is stale in the six packages concerned.
- **Still true: no provider was signed in to, and no gateway, keyholder or program host was reached.** Every outside party is a stand-in.

## What does not work yet

- **Nobody can connect by pasting a key,** and no installed site may offer the test of an unlisted AI: both answer `key_store_unavailable` or wait for the browser's own route to the keyholder. Entering a key in Cloudflare's dashboard works.
- **ChatGPT sign-in connects nobody** until an installation is registered (`mcrxm7`, with Bob).

## Text to add to the harvest map §6 item above

> `slice/ai-accounts` uses both routes, for items 332 to 335 and 344 (decided by the session under Bob's delegation). (k) *The secret that opens a sign-in in a provider's program is sealed by `kernel/credentials`.* It is not the provider's token. *Tradeoff:* losing the seal key means signing in again. (l) *A reference to a secret is checked and handed on, never opened by the main program.* *Tradeoff:* a store that can't add a secret to a call can't be used. (m) *A federated account is named by the deployment, for the team or one project.* *Tradeoff:* no member connects one as their own. (n) *Calls that go out together may each carry the opening statement* (`pc2n6f`). *Tradeoff:* it may be said more than once, against a call going out without it. (o) *Each call hands back which connecting it used,* so that a late report about an old key doesn't stop the new one. *Tradeoff:* `slice/assistant` and `fleet/agent` must carry that number. (p) *Withdrawn by item 349:* "A use switched off on one account passes to the next account, after the first". It is refused instead, says whose setting stopped it, and never moves on, asked or not (`avjdqm`; K4443). (q) *The team's account is available past a project's limit without a separate opt-in* (`avjdqm`, `mpg6yx`). *Tradeoff:* the team pays for more, within its own limits and budgets. (r) *A member's ranking orders their own accounts one by one, and others' by owner only.* *Tradeoff:* less choice, against overriding the order an owner declared. (s) *An account that is down ends the search, and the member is asked* (`236385`). *Tradeoff:* a wait, against a payer changing unasked. (t) *An organization with terms of its own is a plan of its own in the list.* *Tradeoff:* more plans to keep. (u) *The list's format stays `/1`,* since none was ever published. The rest stands in `ai-routes-port.md`.

To tell Bob, not to ask: the words of the opening statement are in `packages/slice/ai-accounts/src/openings.ts`, and he may change them.

## Canon folds that go with it (made with item 349)

| Entry | Change |
|---|---|
| `avjdqm` | (p) as item 349 has it, and (q) |
| `b0zwn2` | Say who reads a reference and who passes a key, after `mwzw51` |

## Left for other packages, beside the first stage's table

| Package | Change | Why not made here |
|---|---|---|
| `fleet/keyholder` | A route that takes a pasted key from the browser into Cloudflare's store, for an account and for a test's key | A new contract, and a credential able to write to that store |
| `fleet/ai-tester` | `start` takes `withKey` and answers a form | Waits for that route |
| `slice/ai-accounts`, `dist/ai-list` | One result shape from the gate to the list: "The next unit" in `integration-ai-tests.md` | Not small. It waited for this branch and can now begin |
| `slice/ai-accounts` | **A use switched off on the account that would pay is refused, and never moves on, whether or not the member agreed** (`avjdqm`, item 349 (p)). Today `judge` in `src/choose.ts` answers `use_switched_off` as a cause to pass the account, and the work goes on with the next, the same owner's too. It must end the search with `use_switched_off`, naming that account and its owner, wherever in the order the work reaches it: as the first, or after an account at its limit. `use_switched_off` then leaves `Passes` and `movedFrom.why`; the words of `UseSwitchedOff` and `choose` in `contract.ts` change with it. The test "past the first, an account that is off or does not pay for the use is not available, and is passed" (`test/workers/choosing.cases.ts`) asserts the old behavior and must assert the refusal, for one owner's accounts, for another payer already agreed to, and after a limit. An account switched off as a whole is not touched by this | Only documents were changed with item 349. Branch `claude/s-ai-join` does it |
| `slice/ai-accounts` (the unit on `claude/s-ai-join`) | Harvest map §6 item 355, Bob's: a member may lend an API account of their own to any project they have joined, with their own limit on it, off until they open it, closed again at any time; they are told first that they pay for teammates' work. A personal subscription still serves only its holder. The new rule stands in the canon beside `g9d4dd` | Contract first: limit 77 of `../contracts/ai-accounts.md` has every account of a member's serve that member alone. A lent account keeps its place in each member's order (item 344), and a payer changed is asked of the member (`vm0wjs`). Test: closed while a call runs; the lender leaving the project or the team; the lender's limit reached by two calls at once |
| `slice/ai-accounts` and `dist/ai-list` (the same unit) | Harvest map §6 item 357 (e), Bob's: no privacy check is required until the team's administrators choose it; Civicsmith only suggests the seven. Administrators may write checks of their own and record which AIs meet them. An answer may be "met with stated exceptions", and the administrators say whether that is acceptable (`x28xse`, `r3nr7d`, `ahzmz7`, `a77h97`) | Contract first. It overturns "all seven are required until an administrator unticks one" |
| `fleet/provider-programs` | A way to end a sign-in whose `holder` is gone. A deactivated member's sign-in stays there, sealed and closed to everyone | A change of its contract |
| `slice/assistant`, `fleet/agent` | Hand `connecting` back with each call's count and trouble; send the opening statement first and report it; call the provider directly for a federated account; report `signed-out` and an ended connection as `credential_refused` | Not written on this contract yet |
| Composition root | The page at `RETURN_TO` calls `finishSignIn` with the connection and receipt, in the member's session | Not written yet |
| `kernel/credentials` | `replaceSecret` has no user now | To be kept or dropped by its owner |

## For the coordinator to decide

Still the first stage's question, now for a unit of its own: **who builds the keyholder's route for a pasted key?** *Recommended:* one worker, contract first, over `fleet/keyholder`, `slice/ai-accounts` and `fleet/ai-tester`. *Tradeoff:* as stated above.
