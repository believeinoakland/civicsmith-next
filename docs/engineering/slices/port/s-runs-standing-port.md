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
- An answer a member judges may be kept, being their own act; what they are told first must say that it is then in the team's Civicsmith, not only on their device.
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
- `slice/standing`: 8 to 19 and structure 1 to 5 of its notes. Limits to tell Bob as done: 50 questions running for each member, 10,000 things known to each, 500 named at once, 2,000 characters, and clearing 30 days after the end.

**Population maps** re-run for the keys changed: they agree, but for a group with 13 children (`k45v2e`) that this work did not touch.

**What others owe.** `kernel/authority`, `slice/inquiry`, `slice/steps`: the new title of `4d7cme` in their citations (their notices say so). `slice/find`: a read of which things a call may still see, which `slice/standing` needs. The package that keeps litigation holds: its check by project, which the member's device asks too before it deletes. `intake/fetch`, `intake/capture`: item 374 in `Mandate` and `requestCapture`. The composition root: as `assistant.md` 12 and `standing.md` say.

**Questions.** None for Bob. Technical, followed meanwhile: `7z23py` in the words given doesn't say that an answer its member judged is kept (`vm8xj2`); recommend a `see` link between them.

**For harvest map §6 item 372:** the paragraph in `../contracts/contract-assistant-port.md`, (a) as corrected there; with the package and its reason (4 above), and the first three decisions here.
