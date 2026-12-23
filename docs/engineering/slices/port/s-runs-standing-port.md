# Runs over the record, exploring's runs, and standing questions: report

22 December 2026, branch `claude/s-runs-standing`. The agent before had left nothing: no commit, no file, no fold.

**Done, in this order.**
1. `kernel/ops`, `kernel/credentials`: a run may be over the team's record alone (`{ kind: "record" }`, which names no item). It sees what a run over a question sees. Authority, looks, guides and capture already ask only whether a run is over a project or a question, so no code of theirs changes.
2. `kernel/credentials`: `exploringRuns(root).open` opens a run over a question with no session, for a member or the team.
3. `slice/assistant`'s contract corrected on transcripts, before any fold (below).
4. `slice/standing`: its contract, scaffold and type tests (`../contracts/standing.md`). It stands alone because it alone is given what looks with any member's sight while they are away, and `slice/find` is at the size limit already.
5. Folds `ctwwjzqbm` (T1 to T3), `ce9krpw9q` (T4) and `c9pvtpwax` (`pcrrbz`, `slice/standing`), as `fold-372a.json` to `fold-372c.json`, citing §6 item 372. None was left out. None is waiting for Bob.
6. `origin/main` merged in, which had taken sign-ins and Bob's answer of item 374 into the canon; `slice/assistant` follows both.

**What governs transcripts** (`arch6-assistant.txt`, the discussion session's reading; both rulings checked in the old repository, `INVESTIGATIVE-SESSION.md` §14a and `DECISIONS.md`):
- DEC-61 (6 August 2026): transcripts are "DEVICE-LOCAL ... Never in the record store", since "They need to be protected from subpoenas". A copy in the team's Cloudflare account can be demanded of Cloudflare without the team knowing. DEC-113 (1 October 2026, "as recommended"): a hold stops deletion for sessions in the threatened action's project and others the member names. "(B) any hold stops all scheduled deletion in the group" was offered and not taken; the contract as merged was (B).
- The team's copy holds what was asked, found and answered only while the run needs it, and goes as soon as the member's device has taken the answer; where none comes, a day after the run ends, or after a standing question's reading, is the longest. A hold reaches a run over a held project and no other; even there the copy goes once the device has it, and stays until one does. A run belongs to what it names as its context, so the last sentence of `5qbxm3` does not apply.
- *Overturned by Bob (item 380), like V9 and the last sentences on `7z23py` below:* of an answer a member judges only the verdict and its cause are kept. It read: an answer a member judges may be kept, being their own act.
- T1, T2, T3 and T5 folded as listed; T4 on `7z23py` in the words given, with a source row for DEC-61 (DEC-113 had one).
- *Tradeoff:* an answer whose member doesn't come back within a day is lost, though what the run proposed stays.
- It can be built so: `answerTaken` is said by the device with the mark `runProgress` gave. A judged answer is given back by the device, and the mark, a keyed digest, shows that it is what the run said.

**Tests.** ops 76 pass, credentials 138 pass; type tests in both slices; every dependent of `kernel/ops` type-checks; Biome is clean. Added: four cases in credentials (`ai.cases.ts`), and to existing ones a record context in ops and three assertions in credentials. Dropped or weakened: none. Old tests: none applied, since the old code had neither; the old standing questions' 27 tests are for that package's code. The two kernel packages ran twice, the second time because `main` had changed `kernel/ops` in the merge.

**Contract changes, and who uses them.**

| Item | Change and reason | Users |
|---|---|---|
| ops `RunSubject` (in `CallContext`, `CallerRun`) | gains the record | authority, looks, guides, capture, steps (`handToRun`: whether a step may be done in a run over the record is `run_apart`'s to say) |
| credentials `RunContext`, `RecordContext`; `openRun`'s promise | the same | `slice/assistant`, `slice/standing` |
| credentials `ExploringRuns`, `ExploringFor`, `exploringRuns` | new | `slice/assistant` |
| credentials `QuestionCheck` | may be asked for a member who is away, or in the scheduler's class for the team; it must answer both | `slice/inquiry` (`questionCheck`; contract only) |
| assistant `answerTaken`, `AnswerMark`, `AnswerGiven`, `MarkUnknown`; `runProgress`, `judgeAnswer`, `RunOwn.forgottenAt`, `expungeFromAssistant` | transcripts, above | none yet |
| assistant `RunOver`; `RecordUnready` gone; `AssistantStart.exploring` | 1 and 2 above | none yet |
| assistant `standingReading`; `StandingReading` gone | the slot is `slice/standing`'s `StandingReader`; an answer is read from the run and never handed over | `slice/standing` |
| assistant `directRunLogin`, `openRunLogin`, `RunWait`'s `login`, `AddressUndirected`, `runMandate` | `SourceLoginId` is gone from `intake/fetch`; item 374 | none yet |

**Notices taken,** to be closed with this pull request. ops: `ng3n7g7xz`, `nsct3fncp`, `n9efqb6tb`. credentials: `n1dtjbpdb`, `n66yhvg38`, `nvxycarbb`, `ndmnd9qer`, `nfq7v5jfw`, `n1t7gb7r0`, `npda7sbk3`, `nhhqsaf3r`. assistant: `ncr6qqr0f`, `ne0snt7kx`, `ntdas3ss5`, `n4wg87tda`, `nz0qd5arz`, `njrg5r6yx`, `n0x58y02v`, `nbqfz3a2y`. What changed for them: the citations of `4d7cme`, and in the assistant's contract the transcripts, sign-ins and item 374. The rest asked for no change.
**Left open:** `nanxzarkp` (`e0k0v5`, which search tool): it arrived during this work, changes `fleet/agent` too, and how a search is made waits for Bob's answer to `qgk9875ts`. What it needs is in `assistant.md`, Truly Bob's.

**Decisions,** each with its tradeoff.
- *Exploring's credential is recorded as minted by whoever switched exploring on:* the member for their own account, the one given for the team (`b9vgvb`). *Against:* that name is the caller's word.
- *Its question is judged as the member away sees it, or as the scheduler does for the team.* *Against:* `slice/inquiry` must answer two more callers. A question kept to a project is refused either way.
- *Credentials doesn't ask whether exploring is on:* its one holder does. *Against:* the fence is who holds it.
- *A run opened and lost by a crash before its holder noted it* is ended by its credential's term alone. *Against:* an unused row; keep the term short.
- *The record's row keeps an empty item,* so no table changes form.
- `slice/standing`: 8 to 19 and structure 1 to 5 of its notes. Limits to tell Bob as done: 50 questions running for each member, 10,000 things known to each, 500 named at once and 2,000 characters. Clearing 30 days after the end is retention, no such limit.

**Population maps** re-run for the keys changed: they agree, but for a group with 13 children (`k45v2e`) that this work did not touch.

**What others owe.** `kernel/authority`, `slice/inquiry`, `slice/steps`: the new title of `4d7cme` in their citations (their notices say so). `slice/find`: a read of which things a call may still see, which `slice/standing` needs. The package that keeps litigation holds: its check by project, which the member's device asks too before it deletes. `intake/fetch`, `intake/capture`: item 374 in `Mandate` and `requestCapture`. The composition root: as `assistant.md` 12 and `standing.md` say.

**Questions.** None for Bob. Technical, followed meanwhile: `7z23py` in the words given doesn't say that an answer its member judged is kept (`vm8xj2`); recommend a `see` link between them.

**For harvest map §6 item 372:** the paragraph in `../contracts/contract-assistant-port.md`, (a) as corrected there; with the package and its reason (4 above), and the first three decisions here.

## Fixes

After the blind verification (`s-runs-standing-verify.md`). Ten fixed; V5 and V9 are real and are left to the coordinator, since each needs a change to the canon and one may be Bob's. None rejected. No assertion was weakened.

- **V1, fixed.** `openExploring` reads the question's id as `openRun` does (`questionArg`). A project's id, or no id, is `context_absent`, and the check is never handed one.
- **V2, fixed.** Whoever switched exploring on must be active, before and after the question is judged; else `member_not_active`. *Tradeoff:* a team's exploring stops when the member who switched it on leaves, until another does.
- **V3, fixed.** `StandingStart` takes `QuestionCheck` and `PositionReader`. `askStanding` refuses `context_absent` and `not_joined_participant`. `clearStanding` answers `context_absent` over a project out of sight, before any hold is asked of. What ended 30 days ago answers as one that never was, held or not, since a question that stayed listed would tell of the hold.
- **V4, fixed here; the canon is owed.** Weighed again: it still stands alone, on the fence (two holders, each for one use; `find` runs every search statement, `following` talks to outside hosts), on its rows being the most private a team has, and on `find`'s size. Corrected: the contract, its `CLAUDE.md`, `standing.md`, `SURVEY.md`. "It alone" in point 4 of this report's list is wrong for the same reason. `pcrrbz` still says it: text below.
- **V5, real, left to the coordinator.** The retention after a run ends is new to the canon, touches DEC-61, and by item 208 is Bob's. The contract follows the canon as it stands. The question is below.
- **V6, fixed.** `StandingConsumer`: the last day holds by the clock at each step, whichever consumer wakes first. `StandingReader.read` begins nothing after it; `standingReading` says the same (`reading_ended`).
- **V7, fixed.** `next` is `null` where no turn is left, and the answer to `askStanding` shows it. No refusal added.
- **V8, fixed.** A question over a question or the record is kept while any hold stands in the team (`5qbxm3`). DEC-113's narrower reach is of transcripts on devices. *Tradeoff:* its member learns that a hold stands somewhere in the team.
- **V9, real, left to the coordinator.** The contract is right (`vm8xj2`, and the member is told first); the entry left the exception out. Text below, with V5.
- **V10, fixed.** `end` returns a promise of an outcome, does no harm given twice, and is asked again by `standing-upkeep` where it failed.
- **V11, fixed.** Two cases in `ai.cases.ts` widened: the four bad ids, for a member and the team; and a `switchedOnBy` who never was, who left while the question was judged, and who left before.
- **V12, fixed.** The paragraph for the harvest map says both questions are answered, by items 373 and 374.

**Contract changes, and who uses them.**

| Item | Change and reason | Users |
|---|---|---|
| credentials `ExploringRuns` | words alone: whose activity is judged, and which ids are absent (V1, V2) | `slice/assistant` |
| standing `StandingStart.questions`, `.position` | new (V3) | composition root |
| standing `askStanding`, `clearStanding` | codes added; what a hold covers, and who is told (V3, V8) | none |
| standing `StandingState.next` | may be `null` (V7) | none |
| standing `StandingConsumer`, `StandingUnknown` | words alone (V6, V3) | none |
| standing `StandingReader.read`, `.end` | nothing after the last day; `end` is awaited (V6, V10) | `slice/assistant` (`standingReading`, which returns the type) |
| assistant `standingReading` | words alone (V6, V10) | none |

**Tests.** `kernel/credentials` once, in full; type tests of both slices; Biome on the changed folders.

**Owed to the canon, not folded** (this task was not to fold).

- `pcrrbz`, `why`: "It may look for a member who is away, as only it and the package that publishes signed cases may, and it holds what each member asks alone, so it is kept small and does nothing else; and a team with no AI has standing questions too, so they cannot live in the assistant."
- `7z23py`, `body`, if V5 is answered A: "Transcripts are internal notes: kept on the member's device, time-limited, deleted at publication, never in the record. The team's Civicsmith holds what a run needs only until the member's device has taken the answer, and never more than a day after the run ends, or after a reading for a standing question, unless a litigation hold covers the run's project and no device has taken it. An answer its member judges, so that the assistant's accuracy can be measured, is kept there with its question by that member's own act, once they were told so. Deletion on devices stops while a hold covers the project, and a device that cannot check for one deletes nothing." With a `see` link to `vm8xj2`.

**The question of V5, for Bob if the coordinator agrees.** He ruled that transcripts are kept on members' devices and never in the record store, because what lies in the team's Cloudflare account can be demanded there without the team knowing. A run works in that account, so its words are there while it works; that can't be avoided. May they stay after it ends, until the member's device has taken the answer?
- **A. Yes, for a day at most** (as built, and as `7z23py` now says), and longer only where a hold covers the project and no device has come. *Cost:* for up to a day a demand on Cloudflare could reach them.
- **B. No: they go when the run ends.** *Cost:* an answer finished while the member is offline is lost, so a standing question read overnight could never be read by its member.

*Recommend* **A:** without it, work done while a member is away has no answer to give them, and most copies go within moments. If B: `answerTaken`, `assistant-forgetting`, `NewsRead` and `STANDING_READ` change.

## Landing

22 December 2026. `origin/main` merged in; one conflict, in `slice/assistant`'s `directRunLogin`, where both sides had put `SourcePlace` in the place of `SourceLoginId`: this branch's words are kept, which hold `main`'s, and the argument is `place`, as in `openRunLogin`. The tree type-checks. No test was run again: both sides changed only `slice/assistant`, whose tests are its types, and what changed in the packages below is words.

**Done here for other packages.** The new title of `4d7cme` in `kernel/authority`, `slice/inquiry` and `slice/steps`. `slice/inquiry`: `questionCheck` says it answers for a member who is away and for the scheduler too. `slice/steps`: a run over the team's record alone serves no step (`run_apart`).

**Notices taken besides,** none asking for a change: `n2he8geyj`, `ncm4nhktg`, `nejqt8681`, `nv0qtmj42`, `nzdk0hrr7` (accounts that serve only while their person is there: the assistant passes on the refusal and its words as they come, and never asks for an account in the context of a member who is away); and `4d7cme`'s in the three packages above, `nvznxgmnn`, `ne87mvbj0`, `n4d3pdxp4`.

**Credit** (items 368 and 371): nothing in this unit speaks of it.

**Bob's:** V5, in `FOR-BOB-s-runs-standing.md`, not raised. **Owed to the canon still:** `pcrrbz`'s `why`, and `7z23py`'s `body` with its `see` link once he answers, as above.

## Text for harvest map §6, item 372

Recorded, condensed, as item 372 (9), after the paragraph of `../contracts/contract-assistant-port.md`, which is (8):

> **Runs over the team's record, exploring, and standing questions** (`../engineering/slices/port/s-runs-standing-port.md`). (p) *A run may be over the team's record alone,* and sees what a run over a question sees; it serves no step (`4d7cme`). *Tradeoff:* something found in it is tied to no question until a member ties it. (q) *Exploring's credential is recorded as minted by whoever switched exploring on,* who must still be active (`b9vgvb`). *A session's reading, which narrows Bob's exploring setting* (K2350, K2421): he gave the setting to the account's owner, bounded by the account's limits and by "no AI" alone. *Cost:* a team whose account says Yes stops exploring when that member leaves, until another switches it on. (r) *A question explored is judged as the member away sees it, or as the scheduler does for the team;* one kept to a project is refused either way. *A session's reading too, which narrows the same setting:* K2421 has projects among the owners who may switch it on. *Cost:* a question kept to a project is never explored, though its account says Yes; and `slice/inquiry` answers two more callers. (s) *`kernel/credentials` doesn't ask whether exploring is on: its one holder does.* *Tradeoff:* the fence is who holds it. (t) *Standing questions have a package of their own,* since few may look for a member who is away, since what each member asks alone is the most private thing a team holds, and since a team with no AI has them too (`pcrrbz`). *Tradeoff:* one more package. (u) *A litigation hold is told of only to a member who sees the project it covers:* one who no longer does, and asks to clear a standing question over it, is refused as for a project that never was. *Tradeoff:* they aren't told why it can't be cleared. (v) *One over a question or the record is kept while any hold stands in the team,* since it belongs to no project (`5qbxm3`). *A session's rule, not Bob's:* of members' transcripts he passed over "(B) any hold stops all scheduled deletion in the group" (DEC-113). *Tradeoff:* more is kept than the hold needs, and its member learns that a hold stands somewhere. (w) *Limits, told to Bob as done* (K1881): 50 standing questions running for each member, 10,000 things known to each, 500 named at once and 2,000 characters. *Tradeoff:* chosen, not measured. (x) *What ended is cleared after 30 days.* That is retention and no protective limit. *Tradeoff:* an old question's list is lost, though the things in it stay in the record. That what a run was asked and answered may stay for a day at most, as (a) has it, is Bob's own ruling (22 December 2026): "The team's account holds what a run needs only until the device has it, a day at most, unless a litigation hold covers that run's project and no device has collected it." Folded besides: `pcrrbz`'s reason (`c0c6kpkd0`), and in `7z23py` that a device which cannot check for a hold deletes nothing (`ck4n3caxv`; DEC-113).
