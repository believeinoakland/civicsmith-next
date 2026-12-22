# `fleet/provider-programs`: port report

22 December 2026, branch `claude/s-provider-programs`. New package, contract first. The old code has nothing like it, so no old test was kept or dropped; its file scanner's layout was followed.

## Done
- **The contract**: `openSignIn`, `finishSignIn`, `ask`, `standing`, `update`, `signOut`, `version`, and `programCatalog` as data. Typecheck, Biome and 59 tests pass (29 on the adapters and program host in Node, 21 on the Worker in workerd, 8 on the client, 1 joining all three).
- **Adapters: 18**, for the survey's 17 providers (Google has two). A later one is a row and an adapter.
- **Canon**: package entry `3z91de` folded (`cych5qthw`, `fold-provider-programs.json`). **Notices: none open.**

## How far each is proved
Nobody signed in with an account and no real token was used. "Run" means the unmodified program, in the image built here, signed in and answered against a stand-in network: own DNS, TLS ended by a private authority as Cloudflare ends it. What the provider's servers really answer is therefore unproved for all.

| Program | Image | Sign-in, answer, tools off |
|---|---|---|
| Copilot, Grok Build, Vibe, Hermes, MiniMax, Qwen Code, CodeBuddy, Ollama, Gemini CLI | built and run | run |
| Kilo | built and run | page and code shown; **the end of its sign-in not proved** (its token form was not reproduced). Answer and tools run outside the image, with a stand-in model |
| Claude Code, Cursor, Amp | **not built or run**: their licences refer to terms, not a grant | read in the provider's documents or package. Amp's sign-in is only reported |
| Devin, TRAE, Tabnine, Antigravity, Muse | **not built**: no public registry has them; their licences were not found. Only the image's own part was built, with an empty command | mostly others' reports. Expect corrections |

- **Not proved at all: Cloudflare's own platform.** No container was started there: named images, the outbound gate, the idle stop and memory sizes follow its documentation of 22 December and need a trial deployment.
- **What running them found.** `--tools ""` on Grok Build leaves every tool on, and its deny list alone leaves its search of X. Qwen Code's safe and bare modes ignore the list that turns its tools off. Kilo's `"*": "deny"` leaves its shell. Vibe always offers eight tools; each use is refused. The adapters use what was seen to work.
- The hosts of the eight programs not run, and Kilo's, may be incomplete; a missing one shows as a failed sign-in or answer.

## Decisions (technical), with tradeoffs
1. **Two halves open a sign-in**: a key only the worker has, and a secret (`holder`) the main program keeps sealed to the member. *Cost:* losing either loses the sign-in; the member signs in again.
2. **Only the sign-in's files are kept**; the prompt and answer are deleted each time. *Cost:* no conversation is resumed inside a program; the caller sends what is needed.
3. **The network is held by the platform, outside the container**, with paths as well as hosts where a token reaches more (GitHub's can read repositories). *Cost:* question 1.
4. **A tool use ends the answer** (`tool-tried`). *Cost:* an answer is lost where the program would have refused and gone on.
5. **One answer at a time for a sign-in** (`busy`): two could each spend the same renewing token. *Cost:* the caller queues a member's parallel steps.
6. **An image for each program**, chosen by the Durable Object, no container library. *Cost:* up to 18 images, 0.3 to 2 GB each here, of the account's 50 GB.
7. **Pinned by lockfile and hash, install scripts off; the host checks the version the program states.** *Cost:* moving on is a deliberate change here.
8. **Text in, text out.** One program states no use (Muse); no program's cost figure is passed on, since they are estimates.
9. MiniMax is signed in to on its global site only, not its Chinese one.

## What others must change
- **The coordinator**: `185jqm`, `sppjdb` and `p1zyf3` say the fleet has seven members; with this and `fleet/keyholder` it has nine. Left alone, since both packages change it.
- **`slice/ai-accounts`**: its `SignIns` slot fits: `keep` and then `token` carry the ref with its `holder`, and `renew` is never needed. Its text calls that a provider's token; here it is not one. Disconnecting must call `signOut`.
- **`fleet/agent`**: fills the slot; queues on `busy`; sends the opening statement (`pc2n6f`) as part of `instructions`; treats `signed-out` as an invalid token.
- **`fleet/keyholder`**: nothing. **The installer**: builds images from providers' packages, or takes the provider's file; holds `SEAL_KEY`.

## Questions
1. **For Bob, on `wrnn3d`: what is a member told before signing in to a hosted program?** The canon has members told the keyholder's limits, and nothing for a program. The same limits hold: whoever controls the team's hosting account could replace this worker, and each request passes its gate in the clear, token included. *Recommend* the same words for both. Meanwhile the facts are in the package's `CLAUDE.md`; nothing is shown.
2. **For Bob, on `mwzw51`:** "Civicsmith's software never has access" is true of the main program. The gate, and the program host for the length of a request, could read a token and do not. *Recommend* the entry say "main program", as `1yvbjm` does.
3. **Technical, on `ef9gr8`:** each fleet member arrives as one signed artifact, and some providers' programs may not be ours to pass on. *Recommend* that the signed artifact hold our part and the hashes, and the image be made in the team's account.
4. **Technical:** pictures are not sent to a program, though several take them. *Recommend* adding them when `fleet/agent`'s contract states what a step sends.

## Fixes
After `provider-programs-verify.md`, on 22 December 2026: 26 fixed, none rejected. Facts marked *run* were seen by running the unmodified published package, not signed in, offline against a stand-in for its provider.

- **V1 fixed.** Copilot has named paths on every host: its models and its answers (`/meta`, `/models`, `/chat/completions`, `/responses`, `/v1/messages`). *Run*: it never asks for `/user`, which is gone, and its package names `/mcp` and `/agents/` on the same hosts, which are now refused. A path is matched whole unless it ends in `/`; an encoded slash is refused. *Not run:* an answer with the model left to Copilot, which may ask for a path not listed; it then fails and does no harm.
- **V2 fixed.** Once the sign-in is destroyed, nothing still under way keeps a state or sets an alarm.
- **V3 fixed.** The object holds what the caller has not read (8 MiB at most, then the answer ends) and reads the container on; the host no longer waits for the worker to read.
- **V4, V5 fixed.** A program's processes are found by its group, by a mark in their environment and by who started them, in whatever session, and all are ended, also when the program ends by itself. The wait for them and for the output is bounded.
- **V6 fixed.** Tabnine, Antigravity and TRAE keep named files. *Run*: the Gemini CLI, whose form Tabnine has, writes each conversation beside its sign-in. TRAE's file is not published, so files named `auth`, `cred` or `token` are kept; the first real sign-in must confirm it.
- **V7 fixed.** Settings are written after the kept files, at every request. A state with a kept file gone, empty or half written is not sealed.
- **V8 fixed.** Tools counted in the printed object end the answer as `tool-tried`.
- **V9 fixed.** A container of another version is replaced at the next call; `version-differs` now means the new image.
- **V10 fixed.** Sign-out waits for what is under way, then has the container alone; the rest is `busy`, and a second sign-out gets the first's answer.
- **V11 fixed.** The host ends an answer whose call broke off, refuses a second (409), and gives the last state it sealed when told to stop. An object begun again asks for it before it uses or ends the container.
- **V12 fixed, with a contract change.** `whole` is null where the program does not say. *Run*: Copilot and the Gemini CLI say nothing of a cut answer; Qwen Code says it in `terminal_reason`, now read. Read in its package: CodeBuddy always says `end_turn`. MiniMax now prints its whole message, which says why it ended, and its use. *Cost:* its answer no longer comes in pieces, so one that takes over `silenceMs` (5 minutes) ends as `time-limit`.
- **V13 fixed.** The worker limits every wait on the container; a silent one is ended.
- **V14 fixed.** The alarm is set as the container starts.
- **V15 fixed.** The version found is stored, for an object begun again.
- **V16 fixed.** A sign-in has ended when its file can be read as JSON, or stays as it is for half a second.
- **V17 fixed.** A text for Antigravity that begins with `-` is begun on a new line.
- **V18 fixed.** With no instructions the option is left out, and the program tells its model what it does by itself.
- **V19 fixed, contract.** The limits are stated, and `nameChars` and `codeChars` are in `programLimits`.
- **V20 fixed.** Tests for each case named. The run as another user needs root and is passed over in `ci`; it passed here.
- **V21 fixed.** Tests wait for what happens, not for a time; servers take a free port.
- **V22 fixed, contract.** The three are branded; `readSignInRef` makes a ref of what the caller stored.
- **V23 fixed.** The container's lines, health, page, end and state, and the ask at the host, are read as unknown.
- **V24 fixed.** The stop is handed to `waitUntil`, and the next answer waits for it.
- **V25 fixed.** Both files are TypeScript; the tests run Cursor's command over a stand-in for its library.
- **V26 fixed.** A failure is read in the error and what is printed beside the object, never in the answer's text.

**Contract changes** (no package's contract uses this one yet): `AnswerEvent.whole` may be null (V12); `ProgramLimits` gains `nameChars` and `codeChars`, and `request-malformed` states its limits (V19); `ProgramId`, `SignInId` and `Holder` are branded, and `readSignInRef` is new (V22). In the catalog, MiniMax's row has `inPieces: false`, `statesUse: true`.

**What others must change:** `slice/ai-accounts` rebuilds a ref with `readSignInRef`; `fleet/agent` treats `whole: null` as "not known to be whole", and takes a program from `programCatalog`.

**Seen beside the findings, not changed:** Qwen Code can tell of a retry that discards text it already printed; the caller then gets that text twice. No image was built again after these fixes: the Dockerfile's two renamed files are unproved there.
