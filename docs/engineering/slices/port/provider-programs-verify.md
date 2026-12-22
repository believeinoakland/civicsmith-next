# `fleet/provider-programs`: blind verification

22 December 2026, on `5bbab35`. Read against canon `3z91de`, `g9d4dd`, `wrnn3d`, `9wk9w4` and the keys `contract.ts` cites, the four standards groups, and the contract. The package's tests were not run. Probes ran the real program host with small stand-in commands, and `Hold` in Node with an in-memory store and container; none ran a provider's program, workerd or Cloudflare's platform.

Nothing found lets one member's ref open another's sign-in: the member, the holder, the worker's key and the sign-in's id each bind the sealed state. No path to the record was found. No old ids, old comments, TODOs or foreign SQL were found. The fleet's count of members in `185jqm`, `sppjdb` and `p1zyf3` is already listed by the port report.

## V1 (defect): `src/programs.ts:49-50 (mayReach, end of file)`

Copilot's sign-in can reach and change the member's GitHub repositories, which the row says it cannot. The path start `/user` on api.github.com also lets out `/user/repos` (lists private repositories; POST creates one), `/user/keys`, `/users/...`. api.githubcopilot.com has no path limit, and that host also serves GitHub's own remote tool server at `/mcp/`, which acts on repositories with the same token.

- **Evidence:** Probe: mayReach is true for https://api.github.com/user/repos, https://api.github.com/users/x/repos and https://api.githubcopilot.com/mcp/. That `/mcp/` serves repository tools is from general knowledge, not checked here. The gate matches path starts, not whole segments, and ignores the method. client.test.ts tries only /repos/a/b.
- **Breaks:** 3z91de (reach is to its provider for this use only); the row's own comment, programs.ts:45-46; port report decision 3

## V2 (defect): `src/hold.ts:216-262, 296-320`

The sealed sign-in can be written back after sign-out. `pass` keeps a `sealed` line whenever it reaches it, with no check that the sign-in still stands. signOut waits STEP_MS for the answer, then deletes everything; if `pass` is held at a write the caller has not read, it later resumes, stores the state again and sets an alarm. The alarm only halts the container, so the state stays for good, and no ref opens it to delete it.

- **Evidence:** Probe (Hold in Node, in-memory store): answer with text then `sealed` in one chunk, caller reads two lines and pauses; signOut answers ok and the store is empty; the caller then cancels; store = [['state','v1.RENEWED']], alarm set; still there after tick().
- **Breaks:** contract signOut (destroys what was kept); 9wkf8f; 3z91de (destroys the state when the member signs out)

## V3 (defect): `src/hold.ts:216-262; container/host.mts:224, 289-297`

A caller who stops reading, without cancelling, holds the sign-in for ever. `pass` awaits each write to the caller before it reads on. So a renewed token behind unread text is not kept, every other call is `busy`, and tick() only re-arms, so the container is never ended. The host's own limits do not help: `await to(heard)` waits for the pipe to drain and is not raced against time or a stop. The comment at hold.ts:169-170 says the container's lines are read to their end whether or not the caller stays.

- **Evidence:** Probe: ask, body unread, the container's lines all sent with a renewed state and `done`: standing.answering true, stored state still v1.first, next ask `busy`. The host half is by reading.
- **Breaks:** contract programLimits.answerMs, ask (sealed again as soon as it changes); 3z91de (ends a container nobody uses)

## V4 (defect): `container/process.mts:142-152; container/host.mts:195`

An answer never ends when the program exits and leaves a child holding its output. kill() sends no signal once the leader has exited, then waits for `close`, which comes only when the child lets go. The time limit fires, but home.stop() hangs: no end line, the home folder (sign-in open in it, prompt too) stays, and the child runs on.

- **Evidence:** Probe: a `copilot` that runs `sleep 25 & exit 0`, answerMs 1500: no answer after 8 s, one home folder left. Signal the group whatever the leader's state, and bound the wait.
- **Breaks:** contract AnswerFailure time-limit, Answering.events (always ends); process.mts:141 (ends the program and what it started)

## V5 (defect): `container/process.mts:44-46, 142-152`

A program started on a terminal can outlive kill(). `script` puts it in a session of its own, so killing `script`'s group reaches it only as a hang-up, which a program may ignore. This is how all code-pasted sign-ins and MiniMax's run. finish() then packs files while the program may still write, and the program can write its sign-in again after the home folder is removed.

- **Evidence:** Probe: Program with terminal:true running a script that ignores SIGHUP: kill() returns and the program is still alive 0.5 s later.
- **Breaks:** process.mts:141; host.mts:134 (read once the program has ended); contract signing-in promises that only the sealed state is kept

## V6 (defect): `container/programs/tabnine.mts:10; antigravity.mts:5; trae.mts:8`

Three adapters keep whole data folders, so prompts and answers are sealed and kept between runs. Programs of the Gemini CLI's form write chats under the kept folder; Antigravity and TRAE keep all of theirs. As chats grow past 1 MiB, pack() answers null and a renewed token is silently no longer kept.

- **Evidence:** Probe: a `tabnine` that writes .tabnine/agent/tmp/x/chats/s.json with its input: the unsealed state holds that file with 'secret prompt'. What the three real programs write is not known here, since none was run.
- **Breaks:** contract ask (everything else it wrote, the prompt and the answer among it, is deleted when the answer ends); adapter.mts `keeps`

## V7 (defect): `container/host.mts:56, 180, 242; container/programs/tabnine.mts:10,11`

The kept state overwrites the adapter's settings. Home.make writes the settings, then unpack writes the kept files over them; Tabnine's settings.json lies in its kept folder. So a program that changes its own settings turns its tools back on for every later run, and a new build's stricter settings never reach an existing sign-in.

- **Evidence:** Probe: run 1 rewrites settings.json to allow a shell; run 2 is started with that file, not the adapter's. Also, since settings.json is always there, `now.length === 0` (host.mts:170) never holds: credentials the program deleted are sealed away as gone, against the comment above it.
- **Breaks:** 3z91de (the program's own tools are off); contract ToolsOff

## V8 (defect): `container/adapter.mts:212-233`

byWhole ignores tools the program says it used. The JSON of the Gemini CLI's form, which the Tabnine adapter says it has, counts them in `stats.tools.totalCalls`; the answer still ends as `done`, whole.

- **Evidence:** Probe: tabnine printing stats.tools.totalCalls 2: events are text, then done whole:true. The test's comment 'the rest print no such thing' (host.test.ts:104) covers it over. Applies to Tabnine, and to Antigravity wherever it reports tools.
- **Breaks:** contract ToolsOff (under all three a use that shows in what the program reports ends the answer), tool-tried

## V9 (defect): `src/hold.ts:382-416`

After a deployment moves a program on, the next ask for a sign-in whose old container is still up is refused `version-differs`, though the images installed are right. start() compares the old container with the new version and halts it, but does not start the new one. signOut meets the same: the program's own sign-out is skipped and the provider keeps the sign-in.

- **Evidence:** Probe: new Hold with installed '2.0.0' over a running container of the old version: ask answers version-differs; signOut answers programSignedOut:false although the program has a sign-out that succeeds. Only update() is tested in this state.
- **Breaks:** contract version-differs (the image holds another version), update (starts on the installed version by itself); 6hh8mt

## V10 (defect): `src/hold.ts:296-320, 327-336`

signOut does not hold the container while it works (it never sets `stepping`). An alarm in that time ends the container and the program's sign-out is lost; an ask or update in that time is accepted and runs beside it, on the same token.

- **Evidence:** Probe: tick() during a 30 ms program sign-out: programSignedOut false. ask() during it: ok true, answering beside the sign-out, then cut off.
- **Breaks:** contract busy (one call at a time), SignedOut.programSignedOut; 9wkf8f

## V11 (defect): `container/host.mts:151-200, 289-297`

The host does not notice that the Worker's call broke off, and does not refuse a second answer. If the object is reset mid-answer (each deployment does it), the program runs on to its time limit, a renewed state is dropped at `if (to.destroyed) return`, and the new object, which knows of no answer, starts a second program on the old state. The renewed token is lost, so the sign-in may be dead. The first answer's end also sets `stopping` to null, so the second can no longer be stopped.

- **Evidence:** Probe: aborted the ask's connection: 2.5 s later its home folder and program remain; a second ask is taken (status 200, two home folders); /stop after the first ended did nothing, the second ran to time-limit.
- **Breaks:** contract busy (two could spend one renewing token), 'sealed again as soon as the program changes it', cut-off

## V12 (defect): `container/programs/mmx.mts:40, 56`

MiniMax's answer is always said to be whole, yet the adapter itself caps it at 32000 tokens. An answer cut there reads as complete.

- **Evidence:** By reading: `whole: true` for any exit 0 with text; the text output carries no reason for the end. The same constant stands in copilot.mts:58, gemini.mts:48, muse.mts:28, cursor-agent.mjs and adapter.mts:232, where nothing says that a length stop was looked for; the test for a cut answer covers Hermes alone.
- **Breaks:** contract AnswerEvent.whole (not at a length it allows)

## V13 (gap): `src/hold.ts:176-212, 420-433`

The Worker puts no time of its own on a container that is up and silent. READY_MS counts only the pauses between polls, not a health request that never answers, and neither the request that begins an answer nor its lines have a limit. A hung host leaves the call open, the sign-in `busy` and, for open, the caller waiting.

- **Evidence:** Probe: health never answers: ask still open after 20 s where READY_MS is about 12 s of the probe's clock. A body that stops after one line: no end; no timer in ask or pass.
- **Breaks:** contract container-unavailable, time-limit, Answering.events (always ends)

## V14 (gap): `src/hold.ts:178-212, 393-403`

A container started for an ask that then fails is left up with no alarm: when the host refuses the request, the state is missing, or setInactivityTimeout throws after start(). Nor is an alarm set when an answer begins, so an object reset mid-answer has none. Only the platform's inactivity limit, unproved by the port report, is left.

- **Evidence:** Probe: asleep sign-in, host answers 500: container-unavailable, running true, alarm null.
- **Breaks:** 3z91de (ends a container nobody uses); contract idleMs

## V15 (gap): `src/hold.ts:267`

standing() says a running container is asleep whenever the object was restarted, since the version found is in memory only.

- **Evidence:** Probe: new Hold over a running container: running null.
- **Breaks:** contract Standing.running (null while it is asleep)

## V16 (gap): `container/adapter.mts:201-206; container/programs/gemini.mts:22-27; container/host.mts:135-139, 170`

A sign-in ends as soon as its file exists, and the program is then killed at once, perhaps mid-write. finish() does not refuse an empty file, so the member is told they are signed in with nothing kept, and their one-use code is spent. Gemini, Tabnine, Antigravity and MiniMax (which looks for a word in the file). look() likewise may seal a half-written file.

- **Evidence:** Probe: a `gemini` that opens the file and writes 0.6 s later: finish ok true, the sealed file is empty. The window in the real programs is short.
- **Breaks:** contract SignedIn (what the program keeps of it is sealed)

## V17 (gap): `container/programs/antigravity.mts:19`

The prompt follows `-p` as an argument of its own. With no instructions, a prompt that begins with `-` may be read as an option of the program, for instance one that lets tools run. Muse's adapter guards with `--`.

- **Evidence:** By reading; the program was not available to run. handler.ts guards model names against this, not prompts.
- **Breaks:** 3z91de (its own tools are off); contract Ask

## V18 (gap): `container/programs/grok-build.mts:53; gemini.mts:30; qwen-code.mts:64`

When instructions are empty, three adapters give the program words of their own ('Answer the text you are given.'), unsaid to the caller.

- **Evidence:** By reading.
- **Breaks:** contract Ask (It is all the program is given)

## V19 (gap): `contract.ts:130; src/handler.ts:46-55`

The contract does not state limits the Worker refuses by: an empty prompt, a member or holder over 512 characters, a code over 8192 or with a control character, and the characters a model's name may have (no space). A caller sees `request-malformed` for a request in the shape stated.

- **Evidence:** By reading; hold.cases.ts tests several of these as malformed.
- **Breaks:** contract request-malformed; 7e3qd3 (the contract states its promises in full)

## V20 (gap): `test/workers/hold.cases.ts:512; src/worker.ts:39-73`

Weakly tested: the Gate only ever refuses in tests, so passing on, and handing a redirect back unfollowed, are unproved; the SignIn class (fetch, alarm, how it is wired) never runs; ask's `version-differs`, `container-unavailable` and `sign-in-unknown` for missing state, finish's `busy` and `container-unavailable`, and `busy` beside sign-out are not reached. That a program runs as another user is not tested: the rig sets user null, and the environment test reads names only.

- **Evidence:** By reading the tests against the contract's codes; V9, V10 and V14 lie in these places.
- **Breaks:** 2nzkzj; z0v3vz; gjgwft

## V21 (standard): `test/host.test.ts:20-22, 72-74; test/workers/hold.cases.ts:260; container/programs/{hermes,ollama,qwen-code}.mts`

Tests depend on load and on the machine. A sign-in is approved and finish asked once, which must see the stand-in end within MOMENT_MS (2 s); hold.cases waits 50 ms at most for the state to be kept. Hermes, Ollama and Qwen Code use fixed ports 8645, 11434 and 4170, so two runs on one machine meet, and a real Ollama on it would answer in the stand-in's place.

- **Evidence:** By reading; stand-in.mjs:284, 335, 391. This machine is shared by several workers.
- **Breaks:** 56px7a (no test depends on load)

## V22 (standard): `contract.ts:51, 105, 114`

ProgramId, SignInId and Holder are plain strings, so a holder (a secret) can be passed as a sign-in's id, or either as a member, and compile. Other packages brand their ids.

- **Evidence:** `export type ... = string`; compare kernel/credentials contract.ts:110-118. ProgramId may stay open to new rows and still be branded.
- **Breaks:** z4kz1j (Ids have distinct types)

## V23 (standard): `src/hold.ts:241, 425, 446; container/host.mts:289`

What another build sends is cast, not checked: the container's lines, its health, its page, the sealed state, and the ask at the host. A `sealed` line without a string would overwrite the kept state, and a line of an unknown kind counts as the answer's end.

- **Evidence:** `as unknown as HostLine`, `as unknown as HostHealth`, `said as T`, `as unknown as Ask`.
- **Breaks:** z4kz1j (data from outside is checked where it enters)

## V24 (standard): `src/hold.ts:234-236`

A promise is dropped: the stop sent when the caller leaves is neither awaited nor handed to waitUntil (`void to.closed.catch(...)`), so it may be lost with the request.

- **Evidence:** By reading; `deps.later` is there for it.
- **Breaks:** kr2j97 (every promise is awaited or handed to waitUntil)

## V25 (standard): `container/cursor-agent.mjs; container/link-npm.mjs`

Product code in plain JavaScript, outside the type check, though the image runs .mts files as they are. cursor-agent.mjs is also the whole of Cursor's tool switch, and no test runs it: the stand-in replaces it.

- **Evidence:** By reading; container/tsconfig.json covers the .mts files.
- **Breaks:** z4kz1j (every product package is TypeScript)

## V26 (standard): `container/adapter.mts:222`

byWhole gives reasonOf the last 4096 characters printed, the model's answer among them, so a failed run whose text speaks of a quota or a login is said to be `plan-limit` or `signed-out`.

- **Evidence:** By reading; the comment on reasonOf (adapter.mts:60-61) says an answer may say any of these words and only a failure is read.
- **Breaks:** contract signed-out, plan-limit
