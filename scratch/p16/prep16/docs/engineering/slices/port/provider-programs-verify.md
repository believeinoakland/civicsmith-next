# `fleet/provider-programs`: verification of item 361's change

22 December 2026, commit a8b7aa2d. Read against the canon, the contracts and the four standards groups. The package's tests were not run. Probes are in `/tmp/claude-0/s/640740216903/scratchpad/provider-programs/v` (`probe.test.ts`, `echo.test.ts`).

**The design holds, but four paths still bring a token, or a code that may be one, into a program of ours: V1 to V4.** V1 needs a decision, since Cursor gives only a library and any command that calls it is ours.

| Id | Severity | Where |
|---|---|---|
| V1 | defect | `packages/fleet/provider-programs/container/cursor-agent.mts:55` |
| V2 | defect | `packages/fleet/provider-programs/container/process.mts:144 (called at container/host.mts:177)` |
| V3 | defect | `packages/fleet/provider-programs/src/client.ts:187 and src/handler.ts:93-105` |
| V4 | defect | `packages/fleet/provider-programs/container/keeping.mts:91 (used by container/programs/copilot.mts)` |
| V5 | defect | `packages/fleet/provider-programs/src/hold.ts:233-247, with container/host.mts:189-192` |
| V6 | defect | `packages/fleet/provider-programs/src/hold.ts:450 with 605` |
| V7 | defect | `packages/fleet/provider-programs/src/programs.ts:42` |
| V8 | gap | `packages/fleet/provider-programs/src/programs.ts:102,187,238,272` |
| V9 | gap | `packages/fleet/provider-programs/container/process.mts:93-102` |
| V10 | gap | `packages/fleet/provider-programs/container/host.mts:186-192` |
| V11 | gap | `packages/fleet/keyholder/src/program-reach.ts:42,47,76` |
| V12 | gap | `packages/fleet/provider-programs/container/host.mts:361-377` |
| V13 | gap | `canon 3z91de, against packages/fleet/provider-programs/src/hold.ts and packages/fleet/keyholder/src/program-door.ts:31` |
| V14 | gap | `packages/fleet/provider-programs/test/host.test.ts:196 and 493-505` |
| V15 | standard | `packages/fleet/provider-programs/test/door.ts:24-34,66-78` |

## V1 (defect)

- **Where:** `packages/fleet/provider-programs/container/cursor-agent.mts:55`
- **What:** Our own program is handed Cursor's key in the open. `await Cursor.auth.login(...)` resolves to an object with the newly made API key in it, and this command, which Civicsmith wrote, is what receives it. For an answer, the same process has the library read the key and hold it in memory. The header's 'it is neither asked for nor given here' is untrue of the sign-in, and the report counts Cursor as solved.
- **Evidence:** Read in the published @cursor/sdk 1.6.1, dist/esm/auth/login.d.ts: `SdkLoginResult { apiKey: string; ... }`, 'persisted ... and returned'. The code's own type hides it as `Promise<unknown>`. Not run with an account.
- **Breaks:** canon wrnn3d ('nothing Civicsmith wrote outside the keyholder mechanism carries it or opens it'); mwzw51; contract.ts:4-5; the package's CLAUDE.md, 'Nothing here carries or opens a provider's token'

## V2 (defect)

- **Where:** `packages/fleet/provider-programs/container/process.mts:144 (called at container/host.mts:177)`
- **What:** A pasted code that the program's terminal repeats comes into the program host's memory. `deafen()` only drops the listener and calls `resume()`: our process still reads every byte from the pipe and then discards it. Devin's code is the account's token. The comment at host.mts:176 foresees the repeating.
- **Evidence:** Probe echo.test.ts: a terminal program with echo on, the code typed by another process after `deafen()`: the chunk 'PASTED-TOKEN\r\n' reached the host's stream; `text` did not keep it. Which real programs repeat it was not tested. Output would have to go somewhere other than this process (for instance, `script`'s output to a sink) before the code is typed.
- **Breaks:** canon mwzw51, wrnn3d; adapter.mts:33-34 ('without its coming here')

## V3 (defect)

- **Where:** `packages/fleet/provider-programs/src/client.ts:187 and src/handler.ts:93-105`
- **What:** A code given to `finishSignIn` is refused only after it has been carried by value. The client serialises the whole request, code included, and sends it over the binding; the Worker parses it and then answers `code-by-form`. The code may be the token itself. The client could refuse without sending.
- **Evidence:** Probe probe.test.ts B: `finishSignIn({..., code: 'DEVIN-TOKEN'})` sent a body holding "code":"DEVIN-TOKEN". The client's test shows only that the refusal is passed on; the Worker's, only that no object is reached.
- **Breaks:** canon mwzw51 ('by reference and never by value'); contract.ts:217-218, 355-357

## V4 (defect)

- **Where:** `packages/fleet/provider-programs/container/keeping.mts:91 (used by container/programs/copilot.mts)`
- **What:** `readWork` follows links, and runs as root. If the program leaves a link in `work/` that leads to its sign-in, the host opens the sign-in's file. Only the path's text is checked. `placesIn`, in the same file, passes links over for this very reason.
- **Evidence:** Probe probe.test.ts A: `work/use.json` linked to `../.copilot/config.json`; `readWork(home, 'work/use.json')` returned the token. It takes a program that makes such a link; none was seen to.
- **Breaks:** canon mwzw51, wrnn3d; adapter.mts:21 ('No other is read'); keeping.mts:88-89

## V5 (defect)

- **Where:** `packages/fleet/provider-programs/src/hold.ts:233-247, with container/host.mts:189-192`
- **What:** A sign-in that succeeded can be destroyed. If the worker's step runs out, or the object stops, while the host is having the files kept, the host then finishes, drops the sign-in and has nothing under way. Asked again it says `sign-in-lapsed`, and the object erases the files the keyholder has just taken. `state(...).files` of the keyholder tells the two apart and is never read.
- **Evidence:** The worker waits 90 s (STEP_MS); the host may take 60 s for the code, 6 s to end the program and 30 s for curl. Probe probe.test.ts E, with a stand-in host: first `container-unavailable`, then `sign-in-lapsed`, and one erasure at the keyholder.
- **Breaks:** contract.ts:177-178 ('The same call may succeed later') and 222-223 ('not finished in the time it had'); canon p5p0rd

## V6 (defect)

- **Where:** `packages/fleet/provider-programs/src/hold.ts:450 with 605`
- **What:** The alarm that is to finish an erasure can be used up with nothing set in its place. While a sign-out or another step is still waiting for the keyholder, `tick` returns `this.rest()`, which does nothing once `gone` is set. If the object then stops before the keyholder answers, `ending` stays in storage and nobody asks the keyholder again: the sealed sign-in stays for good.
- **Evidence:** Probe probe.test.ts D: keyholder that does not answer; after the alarm at 60 s, storage still has 'ending' and the alarm is null. It is lost only if the object also stops before the answer. No test fires the alarm during an erasure.
- **Breaks:** contract.ts:318-320 ('erased, at once or ... as soon as it does'); canon p5p0rd, 9wkf8f

## V7 (defect)

- **Where:** `packages/fleet/provider-programs/src/programs.ts:42`
- **What:** The first of OpenAI's two 'words' is not a quotation. It is a table's row flattened into one line, with five ' | ' separators and a trailing one put in by us; the page has none. It would be shown to a member as the provider's words as they stand.
- **Evidence:** The page was fetched on 22 December 2026: the row reads 'Codex SDK, codex exec, and scriptable workflows', and each plan's cell 'ChatGPT Plus · Available' and so on, with no bar. The other three quotations (programs.ts:47, 361, 366) match their pages word for word. The test (client.test.ts:209) checks only that text is not empty.
- **Breaks:** contract.ts:74-75 ('the words as they stand ... They are a quotation'); canon wrnn3d

## V8 (gap)

- **Where:** `packages/fleet/provider-programs/src/programs.ts:102,187,238,272`
- **What:** Plans with a stated doubt or condition carry `words: []`, which the contract defines as 'its terms leave no doubt'. The repository's own survey says otherwise for: Amp (free account 'unclear'); Tencent's CodeBuddy (the international terms 'weren't read', while the program is let out to www.codebuddy.ai); Mistral and Tabnine (only 'while the person is present'). A member is shown nothing, and a caller cannot learn of the condition from the catalog.
- **Evidence:** docs/engineering/slices/PROVIDERS.md:15, 32, 42, 43. That www.codebuddy.ai is the international edition is this reviewer's knowledge, not read today. The report raises Mistral and Tabnine as a question; the contract does not say it. client.test.ts:211 fixes the list at OpenAI and Z.ai.
- **Breaks:** canon wrnn3d ('Where those words leave a doubt ... the member is shown them before connecting'); contract.ts:86-87

## V9 (gap)

- **Where:** `packages/fleet/provider-programs/container/process.mts:93-102`
- **What:** What a program writes outside its home folder outlives the answer. No TMPDIR is set, so its temporary files go to /tmp, which `Home.remove` never touches; they stay until the container ends, up to 10 minutes after its last use, and through every answer before that. They may hold the prompt, or the sign-in.
- **Evidence:** Probe probe.test.ts C: TMPDIR is empty in the program's environment, and a file it wrote to /tmp was there after `kill()`. No test looks outside the homes. What each real program writes there was not looked at.
- **Breaks:** contract.ts:363-364 ('everything else it wrote, the prompt and the answer among it, is deleted when the answer ends'); hold.ts:446-447

## V10 (gap)

- **Where:** `packages/fleet/provider-programs/container/host.mts:186-192`
- **What:** `sign-in-refused` is answered where the provider accepted. When the keyholder no longer has the sign-in (404), or takes the files for not whole (one over 512 KB, an unnamed place, none found where the adapter looks), the member is told the provider refused the code or that they did not approve.
- **Evidence:** By reading: `kept` 'unknown' and 'not-whole' both fall to `sign-in-refused`. No test finishes a sign-in with either outcome.
- **Breaks:** contract.ts:220-221; canon 19f91f

## V11 (gap)

- **Where:** `packages/fleet/keyholder/src/program-reach.ts:42,47,76`
- **What:** Hosts that serve more than the program needs are open on every path: claude.ai (the member's conversations), ampcode.com (their threads), and, new with this change, api.z.ai and zcode.z.ai, though ZCode's source was read. For Codex and Copilot the paths were named for just this reason.
- **Evidence:** By reading; `mayReach` allows any path where `paths` is left out. Whether each token opens those other paths is not known. claude.ai and ampcode.com stood so before the change.
- **Breaks:** packages/fleet/keyholder/contract.ts, `ProgramReach` ('where the host serves more than the program needs, the paths it may call'); provider-programs CLAUDE.md, 'Adding a program', step 3

## V12 (gap)

- **Where:** `packages/fleet/provider-programs/container/host.mts:361-377`
- **What:** The program host is not 'reached only by the Durable Object'. It listens on every address of the container with no check of the caller, so the provider's program, or code a model gets it to run, can call it at 127.0.0.1:8080: `/stop` ends the answer, `/open` drops a sign-in under way and starts another. It gains no token by it.
- **Evidence:** By reading: `/open`, `/stop` and `/health` ask for nothing, and `/sign-out` stops the answer before the ref is judged. Not run.
- **Breaks:** host.mts:1; contract.ts:66-67

## V13 (gap)

- **Where:** `canon 3z91de, against packages/fleet/provider-programs/src/hold.ts and packages/fleet/keyholder/src/program-door.ts:31`
- **What:** The entry this package implements says that the sign-in is 'sealed between runs, under a key that the worker and the member's own secret make together'. The worker now has no key; the keyholder seals. `rkzt3a` likewise says the keyholder holds tokens of accounts 'whose provider has no program of its own'. Code and canon disagree until the entries are folded.
- **Evidence:** `canon show 3z91de` and `rkzt3a`, 22 December 2026. The report names both as not folded.
- **Breaks:** canon rgtx4a ('every change leaves them so'); 3z91de; rkzt3a

## V14 (gap)

- **Where:** `packages/fleet/provider-programs/test/host.test.ts:196 and 493-505`
- **What:** The promises about secrets are tested weakly. No stand-in repeats the code typed into it, so removing `deafen()` fails no test. No test has `Run.read` meet a path outside `work/`, or a link. The one test of a program run as another user passes over itself without root, and even then checks only its user id: nothing shows that it cannot read the host's memory or environment.
- **Evidence:** Search of test/: no use of `deafen` or `readWork`, and no stand-in that prints its input back. CLAUDE.md says the test is passed over without root.
- **Breaks:** canon 2nzkzj (a test proves a requirement it cites); mwzw51; process.mts:1-2

## V15 (standard)

- **Where:** `packages/fleet/provider-programs/test/door.ts:24-34,66-78`
- **What:** The stand-in for the keyholder's door says it judges files 'as the keyholder judges it', and does not. The keyholder strips comment lines before it reads JSON, lets a database's side files be empty or gone, and limits number, size and place; and before any files are kept it lists none with 200, where the stand-in answers 404.
- **Evidence:** Compared with packages/fleet/keyholder/src/program-door.ts:80-190. A program that writes comments in its JSON, or Kilo's database, is therefore judged otherwise in these tests than in use.
- **Breaks:** canon gjgwft

## Looked at, and found sound

- **No way out but the door.** With the internet off and `*` intercepted, Cloudflare's documentation (read 22 December) says that DNS carries nothing out, that other traffic is denied and that a bare address fails. `mayReach` matches the host and port exactly and refuses encoded slashes. Not tried on the platform.
- **No code of ours between the container and the door,** and `Machine` leaves out `exec` and `snapshotContainer`.
- **The files:** carried by `curl` as the program's user, with what opens them on its input and not in its arguments; sealed to sign-in, program, member and holder together.
- **Plans ruled out** (Kiro, Augment, ByteDance) are gone from the catalog and the adapters. Codex uses `codex exec` and its own code sign-in, not its app server.
- **Citations:** the 14 titles match the canon. No old ids, TODOs or SQL.

**Not checked:** the other providers' terms at their source, the images, and any real program's behaviour.

---

## The first verification, as it was reported

## `fleet/provider-programs`: blind verification

22 December 2026, on `5bbab35`. Read against canon `3z91de`, `g9d4dd`, `wrnn3d`, `9wk9w4` and the keys `contract.ts` cites, the four standards groups, and the contract. The package's tests were not run. Probes ran the real program host with small stand-in commands, and `Hold` in Node with an in-memory store and container; none ran a provider's program, workerd or Cloudflare's platform.

Nothing found lets one member's ref open another's sign-in: the member, the holder, the worker's key and the sign-in's id each bind the sealed state. No path to the record was found. No old ids, old comments, TODOs or foreign SQL were found. The fleet's count of members in `185jqm`, `sppjdb` and `p1zyf3` is already listed by the port report.

### V1 (defect): `src/programs.ts:49-50 (mayReach, end of file)`

Copilot's sign-in can reach and change the member's GitHub repositories, which the row says it cannot. The path start `/user` on api.github.com also lets out `/user/repos` (lists private repositories; POST creates one), `/user/keys`, `/users/...`. api.githubcopilot.com has no path limit, and that host also serves GitHub's own remote tool server at `/mcp/`, which acts on repositories with the same token.

- **Evidence:** Probe: mayReach is true for https://api.github.com/user/repos, https://api.github.com/users/x/repos and https://api.githubcopilot.com/mcp/. That `/mcp/` serves repository tools is from general knowledge, not checked here. The gate matches path starts, not whole segments, and ignores the method. client.test.ts tries only /repos/a/b.
- **Breaks:** 3z91de (reach is to its provider for this use only); the row's own comment, programs.ts:45-46; port report decision 3

### V2 (defect): `src/hold.ts:216-262, 296-320`

The sealed sign-in can be written back after sign-out. `pass` keeps a `sealed` line whenever it reaches it, with no check that the sign-in still stands. signOut waits STEP_MS for the answer, then deletes everything; if `pass` is held at a write the caller has not read, it later resumes, stores the state again and sets an alarm. The alarm only halts the container, so the state stays for good, and no ref opens it to delete it.

- **Evidence:** Probe (Hold in Node, in-memory store): answer with text then `sealed` in one chunk, caller reads two lines and pauses; signOut answers ok and the store is empty; the caller then cancels; store = [['state','v1.RENEWED']], alarm set; still there after tick().
- **Breaks:** contract signOut (destroys what was kept); 9wkf8f; 3z91de (destroys the state when the member signs out)

### V3 (defect): `src/hold.ts:216-262; container/host.mts:224, 289-297`

A caller who stops reading, without cancelling, holds the sign-in for ever. `pass` awaits each write to the caller before it reads on. So a renewed token behind unread text is not kept, every other call is `busy`, and tick() only re-arms, so the container is never ended. The host's own limits do not help: `await to(heard)` waits for the pipe to drain and is not raced against time or a stop. The comment at hold.ts:169-170 says the container's lines are read to their end whether or not the caller stays.

- **Evidence:** Probe: ask, body unread, the container's lines all sent with a renewed state and `done`: standing.answering true, stored state still v1.first, next ask `busy`. The host half is by reading.
- **Breaks:** contract programLimits.answerMs, ask (sealed again as soon as it changes); 3z91de (ends a container nobody uses)

### V4 (defect): `container/process.mts:142-152; container/host.mts:195`

An answer never ends when the program exits and leaves a child holding its output. kill() sends no signal once the leader has exited, then waits for `close`, which comes only when the child lets go. The time limit fires, but home.stop() hangs: no end line, the home folder (sign-in open in it, prompt too) stays, and the child runs on.

- **Evidence:** Probe: a `copilot` that runs `sleep 25 & exit 0`, answerMs 1500: no answer after 8 s, one home folder left. Signal the group whatever the leader's state, and bound the wait.
- **Breaks:** contract AnswerFailure time-limit, Answering.events (always ends); process.mts:141 (ends the program and what it started)

### V5 (defect): `container/process.mts:44-46, 142-152`

A program started on a terminal can outlive kill(). `script` puts it in a session of its own, so killing `script`'s group reaches it only as a hang-up, which a program may ignore. This is how all code-pasted sign-ins and MiniMax's run. finish() then packs files while the program may still write, and the program can write its sign-in again after the home folder is removed.

- **Evidence:** Probe: Program with terminal:true running a script that ignores SIGHUP: kill() returns and the program is still alive 0.5 s later.
- **Breaks:** process.mts:141; host.mts:134 (read once the program has ended); contract signing-in promises that only the sealed state is kept

### V6 (defect): `container/programs/tabnine.mts:10; antigravity.mts:5; trae.mts:8`

Three adapters keep whole data folders, so prompts and answers are sealed and kept between runs. Programs of the Gemini CLI's form write chats under the kept folder; Antigravity and TRAE keep all of theirs. As chats grow past 1 MiB, pack() answers null and a renewed token is silently no longer kept.

- **Evidence:** Probe: a `tabnine` that writes .tabnine/agent/tmp/x/chats/s.json with its input: the unsealed state holds that file with 'secret prompt'. What the three real programs write is not known here, since none was run.
- **Breaks:** contract ask (everything else it wrote, the prompt and the answer among it, is deleted when the answer ends); adapter.mts `keeps`

### V7 (defect): `container/host.mts:56, 180, 242; container/programs/tabnine.mts:10,11`

The kept state overwrites the adapter's settings. Home.make writes the settings, then unpack writes the kept files over them; Tabnine's settings.json lies in its kept folder. So a program that changes its own settings turns its tools back on for every later run, and a new build's stricter settings never reach an existing sign-in.

- **Evidence:** Probe: run 1 rewrites settings.json to allow a shell; run 2 is started with that file, not the adapter's. Also, since settings.json is always there, `now.length === 0` (host.mts:170) never holds: credentials the program deleted are sealed away as gone, against the comment above it.
- **Breaks:** 3z91de (the program's own tools are off); contract ToolsOff

### V8 (defect): `container/adapter.mts:212-233`

byWhole ignores tools the program says it used. The JSON of the Gemini CLI's form, which the Tabnine adapter says it has, counts them in `stats.tools.totalCalls`; the answer still ends as `done`, whole.

- **Evidence:** Probe: tabnine printing stats.tools.totalCalls 2: events are text, then done whole:true. The test's comment 'the rest print no such thing' (host.test.ts:104) covers it over. Applies to Tabnine, and to Antigravity wherever it reports tools.
- **Breaks:** contract ToolsOff (under all three a use that shows in what the program reports ends the answer), tool-tried

### V9 (defect): `src/hold.ts:382-416`

After a deployment moves a program on, the next ask for a sign-in whose old container is still up is refused `version-differs`, though the images installed are right. start() compares the old container with the new version and halts it, but does not start the new one. signOut meets the same: the program's own sign-out is skipped and the provider keeps the sign-in.

- **Evidence:** Probe: new Hold with installed '2.0.0' over a running container of the old version: ask answers version-differs; signOut answers programSignedOut:false although the program has a sign-out that succeeds. Only update() is tested in this state.
- **Breaks:** contract version-differs (the image holds another version), update (starts on the installed version by itself); 6hh8mt

### V10 (defect): `src/hold.ts:296-320, 327-336`

signOut does not hold the container while it works (it never sets `stepping`). An alarm in that time ends the container and the program's sign-out is lost; an ask or update in that time is accepted and runs beside it, on the same token.

- **Evidence:** Probe: tick() during a 30 ms program sign-out: programSignedOut false. ask() during it: ok true, answering beside the sign-out, then cut off.
- **Breaks:** contract busy (one call at a time), SignedOut.programSignedOut; 9wkf8f

### V11 (defect): `container/host.mts:151-200, 289-297`

The host does not notice that the Worker's call broke off, and does not refuse a second answer. If the object is reset mid-answer (each deployment does it), the program runs on to its time limit, a renewed state is dropped at `if (to.destroyed) return`, and the new object, which knows of no answer, starts a second program on the old state. The renewed token is lost, so the sign-in may be dead. The first answer's end also sets `stopping` to null, so the second can no longer be stopped.

- **Evidence:** Probe: aborted the ask's connection: 2.5 s later its home folder and program remain; a second ask is taken (status 200, two home folders); /stop after the first ended did nothing, the second ran to time-limit.
- **Breaks:** contract busy (two could spend one renewing token), 'sealed again as soon as the program changes it', cut-off

### V12 (defect): `container/programs/mmx.mts:40, 56`

MiniMax's answer is always said to be whole, yet the adapter itself caps it at 32000 tokens. An answer cut there reads as complete.

- **Evidence:** By reading: `whole: true` for any exit 0 with text; the text output carries no reason for the end. The same constant stands in copilot.mts:58, gemini.mts:48, muse.mts:28, cursor-agent.mjs and adapter.mts:232, where nothing says that a length stop was looked for; the test for a cut answer covers Hermes alone.
- **Breaks:** contract AnswerEvent.whole (not at a length it allows)

### V13 (gap): `src/hold.ts:176-212, 420-433`

The Worker puts no time of its own on a container that is up and silent. READY_MS counts only the pauses between polls, not a health request that never answers, and neither the request that begins an answer nor its lines have a limit. A hung host leaves the call open, the sign-in `busy` and, for open, the caller waiting.

- **Evidence:** Probe: health never answers: ask still open after 20 s where READY_MS is about 12 s of the probe's clock. A body that stops after one line: no end; no timer in ask or pass.
- **Breaks:** contract container-unavailable, time-limit, Answering.events (always ends)

### V14 (gap): `src/hold.ts:178-212, 393-403`

A container started for an ask that then fails is left up with no alarm: when the host refuses the request, the state is missing, or setInactivityTimeout throws after start(). Nor is an alarm set when an answer begins, so an object reset mid-answer has none. Only the platform's inactivity limit, unproved by the port report, is left.

- **Evidence:** Probe: asleep sign-in, host answers 500: container-unavailable, running true, alarm null.
- **Breaks:** 3z91de (ends a container nobody uses); contract idleMs

### V15 (gap): `src/hold.ts:267`

standing() says a running container is asleep whenever the object was restarted, since the version found is in memory only.

- **Evidence:** Probe: new Hold over a running container: running null.
- **Breaks:** contract Standing.running (null while it is asleep)

### V16 (gap): `container/adapter.mts:201-206; container/programs/gemini.mts:22-27; container/host.mts:135-139, 170`

A sign-in ends as soon as its file exists, and the program is then killed at once, perhaps mid-write. finish() does not refuse an empty file, so the member is told they are signed in with nothing kept, and their one-use code is spent. Gemini, Tabnine, Antigravity and MiniMax (which looks for a word in the file). look() likewise may seal a half-written file.

- **Evidence:** Probe: a `gemini` that opens the file and writes 0.6 s later: finish ok true, the sealed file is empty. The window in the real programs is short.
- **Breaks:** contract SignedIn (what the program keeps of it is sealed)

### V17 (gap): `container/programs/antigravity.mts:19`

The prompt follows `-p` as an argument of its own. With no instructions, a prompt that begins with `-` may be read as an option of the program, for instance one that lets tools run. Muse's adapter guards with `--`.

- **Evidence:** By reading; the program was not available to run. handler.ts guards model names against this, not prompts.
- **Breaks:** 3z91de (its own tools are off); contract Ask

### V18 (gap): `container/programs/grok-build.mts:53; gemini.mts:30; qwen-code.mts:64`

When instructions are empty, three adapters give the program words of their own ('Answer the text you are given.'), unsaid to the caller.

- **Evidence:** By reading.
- **Breaks:** contract Ask (It is all the program is given)

### V19 (gap): `contract.ts:130; src/handler.ts:46-55`

The contract does not state limits the Worker refuses by: an empty prompt, a member or holder over 512 characters, a code over 8192 or with a control character, and the characters a model's name may have (no space). A caller sees `request-malformed` for a request in the shape stated.

- **Evidence:** By reading; hold.cases.ts tests several of these as malformed.
- **Breaks:** contract request-malformed; 7e3qd3 (the contract states its promises in full)

### V20 (gap): `test/workers/hold.cases.ts:512; src/worker.ts:39-73`

Weakly tested: the Gate only ever refuses in tests, so passing on, and handing a redirect back unfollowed, are unproved; the SignIn class (fetch, alarm, how it is wired) never runs; ask's `version-differs`, `container-unavailable` and `sign-in-unknown` for missing state, finish's `busy` and `container-unavailable`, and `busy` beside sign-out are not reached. That a program runs as another user is not tested: the rig sets user null, and the environment test reads names only.

- **Evidence:** By reading the tests against the contract's codes; V9, V10 and V14 lie in these places.
- **Breaks:** 2nzkzj; z0v3vz; gjgwft

### V21 (standard): `test/host.test.ts:20-22, 72-74; test/workers/hold.cases.ts:260; container/programs/{hermes,ollama,qwen-code}.mts`

Tests depend on load and on the machine. A sign-in is approved and finish asked once, which must see the stand-in end within MOMENT_MS (2 s); hold.cases waits 50 ms at most for the state to be kept. Hermes, Ollama and Qwen Code use fixed ports 8645, 11434 and 4170, so two runs on one machine meet, and a real Ollama on it would answer in the stand-in's place.

- **Evidence:** By reading; stand-in.mjs:284, 335, 391. This machine is shared by several workers.
- **Breaks:** 56px7a (no test depends on load)

### V22 (standard): `contract.ts:51, 105, 114`

ProgramId, SignInId and Holder are plain strings, so a holder (a secret) can be passed as a sign-in's id, or either as a member, and compile. Other packages brand their ids.

- **Evidence:** `export type ... = string`; compare kernel/credentials contract.ts:110-118. ProgramId may stay open to new rows and still be branded.
- **Breaks:** z4kz1j (Ids have distinct types)

### V23 (standard): `src/hold.ts:241, 425, 446; container/host.mts:289`

What another build sends is cast, not checked: the container's lines, its health, its page, the sealed state, and the ask at the host. A `sealed` line without a string would overwrite the kept state, and a line of an unknown kind counts as the answer's end.

- **Evidence:** `as unknown as HostLine`, `as unknown as HostHealth`, `said as T`, `as unknown as Ask`.
- **Breaks:** z4kz1j (data from outside is checked where it enters)

### V24 (standard): `src/hold.ts:234-236`

A promise is dropped: the stop sent when the caller leaves is neither awaited nor handed to waitUntil (`void to.closed.catch(...)`), so it may be lost with the request.

- **Evidence:** By reading; `deps.later` is there for it.
- **Breaks:** kr2j97 (every promise is awaited or handed to waitUntil)

### V25 (standard): `container/cursor-agent.mjs; container/link-npm.mjs`

Product code in plain JavaScript, outside the type check, though the image runs .mts files as they are. cursor-agent.mjs is also the whole of Cursor's tool switch, and no test runs it: the stand-in replaces it.

- **Evidence:** By reading; container/tsconfig.json covers the .mts files.
- **Breaks:** z4kz1j (every product package is TypeScript)

### V26 (standard): `container/adapter.mts:222`

byWhole gives reasonOf the last 4096 characters printed, the model's answer among them, so a failed run whose text speaks of a quota or a login is said to be `plan-limit` or `signed-out`.

- **Evidence:** By reading; the comment on reasonOf (adapter.mts:60-61) says an answer may say any of these words and only a failure is read.
- **Breaks:** contract signed-out, plan-limit
