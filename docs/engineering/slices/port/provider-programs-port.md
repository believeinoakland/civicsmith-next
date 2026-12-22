# `fleet/provider-programs`: port report

## Item 361: nothing outside the keyholder carries or opens a provider's token (22 December 2026, `claude/s-provider-tokens`)

**It can be done, and is built.** The file's older parts describe the package before this.

### What was found
| Question | Answer | Seen in |
|---|---|---|
| Can the platform let HTTPS out by name without ending it? | No. With the internet off, only traffic an intercept handles leaves, and an intercept ends TLS | [outbound traffic](https://developers.cloudflare.com/containers/configuration/outbound-traffic/) |
| Could a Worker relay the encrypted bytes? | Not to every provider: sockets to Cloudflare's own addresses are blocked | [TCP sockets](https://developers.cloudflare.com/workers/runtime-apis/tcp-sockets/) |
| Inside the container, by server name? | Yes on Linux, tried here with own servers: the relay saw no token, and nothing else got out. But a path can't be held (`/repos/private` was reached), and neither can another host named inside. The internet must be on, so the wall is inside the machine it guards | trial |
| Can the intercept's handler be another Worker? | Yes: "Worker entrypoint or service binding" | [container API](https://developers.cloudflare.com/containers/api/durable-object-container/#interceptoutboundhttps) |
| Can the platform keep the files itself? | A snapshot gives back only a handle. But it is a beta, is tied to one image (each update would mean signing in again), a Worker can't delete one, and it lapses after 30 days unused | [snapshots](https://developers.cloudflare.com/containers/guides/snapshots/) |
| Could Cloudflare's Secrets Store or AI Gateway hold them? | No. A binding only reads a secret, so our code would carry it to the container; writing a renewed one needs a credential over the account's whole store, which holds 100. The gateway adds fixed keys to calls and knows nothing of a program's sign-in | [Secrets Store](https://developers.cloudflare.com/secrets-store/integrations/workers/), [stored keys](https://developers.cloudflare.com/ai-gateway/configuration/bring-your-own-keys/) |

### What was built
- **The container's only way out is the keyholder's door**, bound to the platform directly. It judges host and path, and sends the request on. The old `Gate` is gone.
- **The keyholder keeps the sign-in's files**, sealed under its key and the member's secret. `curl`, run as the program's user, carries them; our host looks at a file's place, size and time, never in it.
- **A pasted code goes by the keyholder's form.** This was not in the task: Devin's page gives the token itself, and it passed through the main program. A code sent the old way is refused (`code-by-form`).
- **Cursor's command no longer reads the key**: the library finds it itself. (Not enough: see V1 under "Fixes of item 361".)
- **Offered:** Codex (`codex exec`, `codex login --device-auth`) and Z.ai's ZCode are new, each with two of its provider's sentences in `words`. **Not offered:** ByteDance's is removed; Kiro and Augment were never there. Sign in with ChatGPT stays off, being unregistered.
- **Off by default:** with no `PROGRAMS`, or without the keyholder's doors, no program runs. Tested.

### How far it is proved
- Real `curl` against the keyholder in workerd, over a binding with `props`: files went and came back whole; another holder got nothing.
- Codex 0.179.0, unmodified, in the image built here, by the real host: signed in, answered, was cut, tried a tool, met a limit, signed out, against own servers. The other images were not rebuilt.
- ZCode was only read in its source. Its provider publishes no built program, so who installs it supplies the file.
- **Not proved: Cloudflare's platform.** That it hands a container's requests to another Worker's entrypoint with its `props` is its documentation's word. Try it on the first deployment.

### The limit that remains
**Whoever owns a container can run any command in it**, so our Worker could read the files if it were changed to. It does not, and its type leaves those calls out. Only putting the container under the keyholder itself would make that a wall. *Cost:* the keyholder stops being very small. *Recommend:* leave it, and tell members the keyholder's two limits for these plans too.

### Tests
85 pass here and 88 in the keyholder. Of the 62 tests written here, 45 are as they were, 14 now assert the same of files kept by the keyholder, and 3 went: the gate's two are in the keyholder's tests, and the worker's own sealing is no more. Added: 6 here, a run of each new program, and 9 in the keyholder. No test calls a provider.

### Contract changes
| Item | Change | Used by |
|---|---|---|
| keyholder: `programSignIns`, `programDoor`, `programReach`, `ProgramReturned`, a setting `PROGRAM_SIGN_INS`, four `workerConfiguration` fields | new | this package |
| `SignInOpened.give`, `ProgramFacts.words`, `modelTaken`, `programsConfiguration` | new | `slice/ai-accounts` (`programCatalog`, `openSignIn`) |
| `finishSignIn`: `code` optional, a string refused `code-by-form`; `model-not-taken` | new codes | `slice/ai-accounts` |
| `seal-key-missing` → `keyholder-missing`; `ProgramsVersion.sealKey` → `keyholder` | renamed; `SEAL_KEY` is gone | `slice/ai-accounts`, in a test |

Two lines of `slice/ai-accounts`' test fixtures were changed so that it type-checks. Its tests were not run.

### What others must change
- **`slice/ai-accounts`: done with this branch** (see "Landing"). It passes no model, so `modelTaken` is `fleet/agent`'s to read.
- **`fleet/agent`:** names no model where `modelTaken` is false.
- **The main program's screens:** show `doubtfulWords` before a member connects, and draw `give`.
- **The main program's return page:** reads `signIn` with `given` or `refused`, and calls `finishSignIn` with `{ inProgram: signIn }`.
- **Distribution:** the bindings in `programsConfiguration`, and the keyholder's new class.
- **Canon, not folded:** `3z91de` (the sealing key), `rkzt3a` and `sppjdb` (the keyholder now also serves these programs), `wrnn3d` ("for any other provider the keyholder is used").

### Notices taken
Here: `n40d8k655`, `nnhh5q0p6`, `n659vdnww`, `n1rz20jnb`. Keyholder: `n9jb0z54d`, `nab085s05`, `npq314b46`.

### Decisions, with tradeoffs
1. **The door is in the keyholder, not a relay by name.** *Cost:* the keyholder sees these requests, prompts included. *For:* paths stay held; Copilot's token reaches repositories and ChatGPT's reaches conversations.
2. **One binding for each program.** *Cost:* 19 bindings. *For:* no caller can say which program it is.
3. **Files not taken at once are tried again;** a renewal lost after three tries means signing in again.
4. **An ended sign-in the keyholder didn't erase is asked for again**, after a minute and then hourly.

### Question
**Technical, for the coordinator:** Mistral's and Tabnine's plans may be used "only while the person is present" (`PROVIDERS.md`). Nothing here knows whether anyone is. *Recommend* that `slice/ai-accounts` refuse them for unattended work.

### Landing (22 December 2026)
`slice/ai-accounts` was changed with this branch, since without it no plan whose page gives a code could connect:

| Item of its contract | Change |
|---|---|
| `SignInBrought` | A program's sign-in is finished by `{ signIn }`, or by `{ inProgram }`, the name the browser brings back from the form. `code` is gone, and a call that carries one is refused as malformed |
| `SignInShown.give` | The keyholder's form, where the program's page gives a code. Until it came, `finishSignIn` answers `sign_in_waiting` |
| `doubtfulWords` | New: a provider's own words that leave a doubt of a plan, for the screen |
| table `sign_in` | Gains `in_program` |

No other package uses these yet. Its tests pass (226), and the whole tree type-checks. The tests of this package and the keyholder were not run again, since `main` had changed neither. Notices met there: `nevkp6phh` (`mwzw51`) and `nz7chs4d8` (`wrnn3d`).

**For Bob:** `FOR-BOB-provider-programs.md`, on "The limit that remains".

---

## The first port, as it was reported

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

## Fixes of item 361

After the second blind verification (`provider-programs-verify.md`), on 22 December 2026: **13 fixed, 1 fixed in part (V8), 1 not done here (V13), none rejected.** Each was checked against the code, and each fix of behavior has a test. The numbers are that report's, not those of the first list above.

- **V1 fixed.** Cursor's row and adapter are now its own CLI (`cursor-agent login`, then `--print`), a file its provider gives. Our command, its lockfile and the library are gone. *Cost:* its host refused the download here, and its pages on the CLI have moved, so where it keeps its sign-in, its options and its output are from memory of those pages: `known` says `reported`, `toolsOff` says `container-only`. Try it before an instance offers it. Its use is no longer stated, and a prompt is at most 120,000 bytes.
- **V2 fixed.** Before a code is typed, what the program prints is handed to `cat`, and the host closes its own ends of both pipes. The test counts the bytes that reach the host after that: none.
- **V3 fixed.** The client refuses a code without sending anything. The Worker still refuses one, for a client of another build.
- **V4 fixed.** A working file is judged once open: no link at its end or on the way, no second name, no pipe. A program that *moves* its sign-in into that folder is not told apart.
- **V5 fixed.** Before a sign-in is called lapsed, by a request or by the alarm, the keyholder is asked whether it has files; if so it is signed in, and if it does not answer nothing is destroyed. Two requests for one end get the same end from the host.
- **V6 fixed.** An alarm that fires during an erasure sets another.
- **V7 fixed.** The row stands with a line to each cell, as its page has it, and nothing of ours in it.
- **V8 fixed in part.** Amp, Mistral and Tabnine now carry their provider's words, read on their pages today. **CodeBuddy carries none:** `www.codebuddy.ai` and `www.tencentcloud.com` could not be reached, so its international terms are still unread. The contract now says "what was read of its terms".
- **V9 fixed.** Temporary files go to a folder of the home folder, and what the program's user leaves in `/tmp`, `/var/tmp`, `/dev/shm` and `/run/lock` is deleted with it.
- **V10 fixed.** Such a sign-in is `sign-in-lapsed`, whose promise now says so, and not `sign-in-refused`. A new code would have told the two apart, and `slice/ai-accounts` would have read it as "route not installed" until changed.
- **V11 fixed**, in `fleet/keyholder`. Paths are named for `claude.ai` (sign-in alone; no other call to it was found in its package), `ampcode.com` (read as text in its package), `zcode.z.ai` and `api.z.ai` (its source). *Cost:* none was run, and a path missed shows as a failed sign-in or answer. Cursor's hosts are those its provider's network page names for sign-in and agents.
- **V12 fixed.** Each container is started with a new key, which the host asks of every request (403 without it). The object stores it, and the program can't read it. It opens nothing else.
- **V13 real, not done here.** Folding the canon is the coordinator's. Proposed for `3z91de`: "What the program keeps of the sign-in is kept between runs by the keyholder, sealed under a key only it has and the member's own secret; the program host carries and opens none of it." For `rkzt3a`: add "It also keeps the sign-ins of providers' own programs between their runs, and is their only way to their providers."
- **V14 fixed.** Stand-ins repeat the code. New tests: a path outside the working folder, links, and, as root, a program that tries the host's environment and memory.
- **V15 fixed.** The stand-in judges comments, a database's side files, number, size and place as the keyholder does, answers 404 to a sign-in not begun, and lists none for one begun.

**Contract changes.** Here, words only: `ProgramFacts.words`, `sign-in-lapsed`, `code-by-form`. In the data: Cursor's row; `words` of Amp, Mistral, OpenAI and Tabnine. In `fleet/keyholder`: the data of `programReach`. No type changed. Used by `slice/ai-accounts` (`programCatalog`, `finishSignIn`), which needs no change for these.

**For the installer:** no image is built for Cursor from a package any more; its file is supplied, as Devin's is. No image was built after these fixes.

## Text for a harvest map §6 item

**Providers' own programs, with no token in our hands, as built** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../engineering/slices/port/provider-programs-port.md`). It carries out items 361 (a) to (c) and 365. (a) *The keyholder keeps the files of each program's sign-in and is the container's only way out;* the program host carries and opens none of it (`mwzw51`, `wrnn3d`). *Tradeoff:* the keyholder sees each request to these providers, prompts included, against a relay by name that could hold no path, so that Copilot's token would reach a member's repositories. (b) *Each program has a binding of its own to the keyholder.* *Tradeoff:* 19 bindings to install, against a caller that could say which program it is. (c) *A code that a provider's page gives goes from the browser to the keyholder by its form, and never through the main program,* since it may be the token itself (`dzdc69`). *Tradeoff:* the member leaves the screen for a moment. (d) *A sign-in's files are not kept if the keyholder fails to take them three times.* *Tradeoff:* the member signs in again, against files kept by us. (e) *Where a provider's own words leave a doubt, every screen shows them, and nothing is refused for them* (`wrnn3d`, `n9zdvd`). *Tradeoff:* a screen that forgets them is not stopped by the code. (f) *Cursor runs by its own command, never by a program of ours over its library.* *Tradeoff:* its options were not tried, so it is tried before an instance offers it. (g) *The container is run by the program host, not by the keyholder.* *Tradeoff:* that our host runs no command in it is a rule of our code and not a wall; put to Bob on `mwzw51`. (h) *A program is off until its installation names it and gives it its doors.* *Tradeoff:* none. *Not proved:* nothing is deployed; that Cloudflare hands a container's requests to another Worker's entrypoint with its `props` is its documentation's word; only Codex's image was built after the change; no real account was signed in; CodeBuddy's international terms were not read. *Folds owed:* `3z91de` (what is kept between runs is kept by the keyholder, not sealed by the program host), `rkzt3a` and `sppjdb` (the keyholder also keeps these sign-ins and is their one way to their providers); words for the first two are under V13 above.
