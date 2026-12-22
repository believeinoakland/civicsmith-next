# `slice/projects`: report on the contract

22 December 2026, branch `claude/contract-projects`. Mode: contract only; no implementation, nothing bound.

**Done.** `packages/slice/projects` did not exist. It is scaffolded as the merged ones are (package file, project files, `CLAUDE.md` with its keys generated, root reference, lockfile). `contract.ts` declares: closing and stage; readiness; the objective, its condition, progress and gaps; the bar; stances and conclusions; the selection and the skeleton for an invited member; milestones; reports, the interview, claims and shared notes; watching and quiet; the second half of a fork; what a project is left with when a member goes; expunging; six consumers, six kinds of item, four slots, and thirteen readers for the slots of ten packages. The notes are `projects.md`.

**The brief.**
- Its steps 3 and 4 (implement, port tests) do not apply in this mode. The package's `CLAUDE.md` and `contract.ts`, which it says to read first, did not exist.
- The canon has the package's entry already (`zxxx5t`), so none was made. Nothing was folded, pushed or raised.
- "Whether a project is closed" is `standingReader`; find's slot is `focusReader`; the replay of cascades is `project-cascades`; item 357 (c) is `ifTheyLeave` and points 12 and 24 to 27 of the notes.

**Tests.** None kept, dropped, added or run (`RULES.md` 6). `test/contract-types.ts` holds what the types must refuse, and that each reader fits the slot it is for; the type-check runs it. For the build, from the old requirements (the old test files were seen by name only):
- carry over: the stage walked by its inputs alone, and back by a withdrawal; a stage written by hand never read; the three refusals of a hidden, absent and unjoined project; a milestone stuck and never met by dropped work; overdue told once; an undetermined instance leaving progress undetermined; amounts that may not be added; a report's draft with no figure about a member; an arrival told once; a conclusion moving no byte of the question;
- change: closing in two places read as one; progress asking for evidence on a question; a fork bringing no conclusion; sources never added by a machine;
- drop: refusal numbers and sentences, front-matter splicing, page caps as answers, planning proposals, declared-op tables, the "set by hand" stage column;
- new: every read and refusal from outside a hidden project, field by field; `withheld` where a colleague sees less; each act cut short between its two scopes and made again; a project with no active owner; a member who left the project and one who left the team; every slot unfilled.

**Checked.** `turbo run typecheck` on the package passes and `biome check` is clean on the folder. Every cited title was written from the canon by script; all are current, and six are provisional there (`2k0v3e`, `7yx7ha`, `jhfs3f`, `pksm4g`, `vkf4bz`, `x5344y`).

**Contract changes elsewhere.** None made. Asked for in `projects.md`; the ones to make first are `watchInvestigation`'s transaction (`slice/operations`; no user yet), the stake's reader (`kernel/authority`), the team's default bar (`kernel/instance`) and a claim that may be `null` in `Drawing` (`slice/inquiry`; no user yet).

**Notices.** The package has none open, so none was taken.

**Decisions.** Points 13 to 36 (22a and 34a to 34c added after the blind check) and structure 1 to 10 of `projects.md`, each with its tradeoff. Those that most deserve a second look: evidence as a kind of need (13); closing refuses nothing (15); a clone with no conclusion (28); who withdraws the words of a member who left (24); the count shown on leaving a project (26).

**Questions.** For Bob: none. Technical: T1 to T8, each recommendation followed meanwhile. T1 (the default bar is missing from the list of an administrator's powers) and T2 (where a stance is stored) are places where two entries disagree.

**Not read.** The old sources and tests; behavior comes from the requirements of `investigation` and `project-stage`, whole, and of `intent` and `basis-versions` by the rules on projects, long ones cut. Harvest map items 309 to 359: 309 to 313, 357 and the end of 358 whole or in part, the rest by the sentences that speak of projects. `BELOW.md`, the integration files and the notes of `steps`, `contradiction`, `import` by search. Of the contracts it rests on, the parts used here. Bob's old rulings by search.

**For the blind check, where a fault is likeliest:** what `withheld`, `earnedBy` and `StageRead` tell a colleague of a document they can't see; `closeProject` for `abandoned` cut short between the two writes; who reads what once `registerOpened` answers `team`; `ifTheyLeave` asked by an owner about a member of other hidden projects; whether `project-cascades` flags another package's bundle through this package's hold; `projectSkeleton` for a question limited to another project; and whether each cited entry, many read by title alone, says what it is cited for.

## Fixes

After the blind check (`projects-verify.md`), 22 December 2026. 29 findings: 28 fixed, 1 rejected (V14, whose cause, a sentence of the contract's header, is corrected). Each was read against the canon and the contracts first. There is no code, so no behavior could be tested; where a type can hold a fix, `test/contract-types.ts` holds it (V1, V2, V6, V11, V18, V19). The rest are promises for the code's tests.

| Id | | Why, and how |
|---|---|---|
| V1 | fixed | `StanceListed.act` is the last act on the stance, whatever it was. `Milestone.act` likewise, which had the same fault |
| V2 | fixed | `declareBar` and `applyInProject` take `was`; `ProjectShown.last` and `projectBar`'s `last` give the act that took a bar or a condition away, and the two acts answer their own |
| V3 | fixed | What is withheld from the member stays as it was, and the answer says that something is (`Condition.withheld`, `Milestone.withheld`) |
| V4 | fixed | Whatever `setMilestone` leaves out is taken off on the record, in `takenOff`, with its reason |
| V5 | fixed | A claim quoted from an account loses its words when the account is withdrawn or expunged, whoever recorded it |
| V6 | fixed | Both are bare strings; a type test holds every `reason` and `why` of every op to that |
| V7 | fixed | The kept gaps are given to each reader under their own sight. What the closer could not see is not kept, and `withheld` says so |
| V8 | fixed | The contract and point 15 say what goes on; `closeProject` answers it (`work`), and `readProject` tells it before. An assistant's run can't be told of from here, and that is said |
| V9 | fixed | Deactivated there, it reads `abandoned`, whatever was closed here; `closeProject` on such a project makes good the gaps and the watches; `reopenProject` ends both. Asked of `slice/operations`: such a watch does not run while the project is closed |
| V10 | fixed | The owner's words are never given to authority; those said to authority's own act are shown as authority's, and the limit is stated |
| V11 | fixed | `FalsifierKept` has a form for words that are gone |
| V12 | fixed | `flagsOn` shows the flags on the work, the selection and accounts, and `lookedAtFlag` records that they were looked at. It takes a stance not concluded too, which `lookedAgain` refuses |
| V13 | fixed | A fifth kind of edge, `recounts`, from an account to what it names; `StatusReport.rests` has `gone` |
| V14 | rejected | A document limited elsewhere is answered exactly as an absent one (`8vc2p7`, `jppjc8`, `wh3v52`), as `substrate/time` answers a stage, so a word that something is missing would disclose it. The header promised otherwise and is corrected; the screen says to every reader alike that this is worked out from what they may see. Where the project's own work names it, `withheld` is said, now of `WorkGoesOn` too, and `quietSince` is then `null` |
| V15 | fixed | Every item, date and measurement is worked out again under its reader's sight, or left out whole. A stage that nothing they see earns can't be told while something is withheld, whether or not it was reached |
| V16 | fixed | `undetermined` where something is withheld and nothing shown is stuck, however the unseen one stands |
| V17 | fixed | `LookAgain.withheld`, said whether or not anything moved. A flag tells nothing unseen: a stance cites its question alone, and whoever may not see that is not given the stance |
| V18 | fixed | Reports, shared notes, interviews and recalled claims are out of `thinkingOf` (`8c4vng`, `2nbsas`, `pkg7an`); they open to the team alone, where a later withdrawal still removes them. Point 34a and T5 |
| V19 | fixed | `Written.gone` and a page's `sourceWithheld` carry the reason; `OpenedReader` says what would tell of a source, an unjudged thing taken as such; `thinkingOf` has no `withheld` of its own |
| V20 | fixed | `behind` names each watch, named request and sweep; the contract says what each departure does to them |
| V21 | fixed | Nothing of a stance is found by a search, nor a report on one question, which had the same fault. The claim is found with its question |
| V22 | fixed | A stance's record holds every act on it (`StanceEntry`), and `StandsOn` has its `why` |
| V23 | fixed | A draft's mark is kept; the caller gives one reason, which stands on each act that needs one; nobody else's is brought |
| V24 | fixed | `remindersLeft`, for `slice/plans` to tell the owners once. The promise about owners is replaced: nothing here is told to owners alone |
| V25 | fixed | An aspiration in force comes after an open gap, by `workServes` |
| V26 | fixed | Said at `Interview` and in point 9: such an answer is recorded as testimony by `slice/content`'s `recordObservation`, and may be tied to a claim |
| V27 | fixed | With no need left the watching ends. A closed project is not watched afresh (`project_closed`) |
| V28 | fixed | A passage is given by its document. Actions are `slice/action`'s to answer, asked for in the notes |
| V29 | fixed | The assertions that could not fail for their reason are gone; those on `was`, bare reasons, publication and gone words take their place, and range over every op |

**Contract items changed, with the finding.** Inputs: `closeProject` (V6), `changeSelection` (V6), `declareBar` (V2), `applyInProject` (V2), `startFrom` (V23). Answers and types: `ProjectsPage`, `Written` (V19), `LeftUnknown` (V7), `Life` (V9, V10), `closeProject`, `WorkGoesOn` (V8, V14), `StageRead` (V15), `Condition`, `setCondition` (V2, V3), `NeedProgress` (V14), `declareBar`, `projectBar`, `ProjectShown` (V2, V12), `StandsOn`, `readStance` (V22), `ConclusionEntry` (V11), `LookAgain` (V17), `StanceListed` (V1), `applyInProject` (V2), `Milestone` (V1, V16), `StatusReport` (V13), `IfTheyLeave` (V20), `WordsKept`, `ProjectChanged` (V12, V22), `OpenedReader` (V19), `ThinkingOpened`, `thinkingOf` (V18, V19). Refusals: `declareBar`, `applyInProject` (`moved`), `watchWork` (`project_closed`), `startFrom` (`text_malformed`). New: `WordsGone`, `FalsifierKept`, `StanceEntry`, `FlagShown`, `flagsOn`, `lookedAtFlag`, `NotFlaggedHere`, `CauseWithheld`, `ProjectClosed`, `remindersLeft`. No package's contract uses this one yet, so nothing else is touched.

**Checked.** The package's type-check and `biome check` pass. It has no test file to run: its tests are the type tests.

**Asked of others, new.** `slice/operations`, `slice/action`, `slice/assistant`, `slice/case-signing` and `kernel/authority`: in the notes' tables. Questions for Bob: none.

## Landing

22 December 2026. `origin/main` merged in without a conflict; the lockfile needed nothing new. The whole tree type-checks, and `biome check` is clean on the three packages changed. No citation of this package is stale. No test was run: this package was changed on one side only, and the other two hold contracts and no tests.

- **Made here,** each in a contract with no code and no user but this package: `slice/operations`' `watchInvestigation` takes a transaction or `null`, and a call repeated changes nothing; a watch that stands for an investigation's sake waits while its project is closed or deactivated, or while that can't be told; `slice/inquiry`'s `Drawing.concluded.claim` may be `null` once the claim was expunged. This replaces "None made" above.
- **Left listed, with why:** the rest of the tables in `projects.md`. The stake's reader and the two reads of `kernel/authority`, and the team's default bar in `kernel/instance`, are code with tests in finished packages, and T1 is to be folded first. `memberPauses`' count waits on the handing on in `intake/capture`. The others belong to packages not yet written, or to the builds of `slice/inquiry` and `slice/network`.
- **Read against what main brought** (harvest map §6 items 359 to 364): nothing here moves. Item 360 (5)(e), that nobody opens material whose member has left, is what `registerConfidential` counts.
- **Canon folds:** T1, T2, T3, T5, T6 and T7, folded with harvest map §6 item 368. T4 is a reading and changes nothing.
- **Notices:** none open on this package. Those on `slice/operations` and `slice/inquiry` are for their own rounds, and stay open.
- **For Bob:** nothing, so there is no `FOR-BOB-projects.md`.

## Corrected after landing

22 December 2026, with harvest map §6 item 368. **Only the author withdraws a shared note, an interview or a claim** (24): the contract had let an owner do it once the author had left, on item 357 (c), which concerns confidential material, watches and sweeps alone. The discussion session reads item 304 as covering these too. Changed: the words of `withdrawAccount`, `NotYoursToWithdraw`, `IfTheyLeave.accounts` and `ifTheyLeave`; no type. No package uses them, so no notice is owed. The build owes a test that an owner is refused before and after the author leaves, and may still expunge.

## Technical decisions, as recorded in harvest map §6 item 368

> **The contract of projects: objectives, stages, conclusions, milestones and closing** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../engineering/slices/contracts/projects.md`, points 13 to 36, which holds every other point with its tradeoff). (a) *A condition may also ask that the evidence on a question reach a letter, whatever the answer* (`r56p84`). *Tradeoff:* a second kind to explain, against investigations that follow no declared flow having no measure of progress. (b) *A stage counts as met where a records request was answered that no such record exists, and the page says so* (old K2417). *Tradeoff:* an agency's word stands for the record. (c) *Closing stops the sweeps, the watching of the work and its notices; watches and requests that members asked for, steps and a run of the assistant already begun go on, and the page says what does, except the assistant's runs.* *Tradeoff:* work, and some cost, can go on in a closed project, against undoing a member's act without them. (d) *A stage, a milestone or progress that something withheld could change reads "cannot be told" to that member* (`8vc2p7`). *Tradeoff:* two members can read different stages of one project. (e) *Only its author withdraws a shared note, an interview or a claim; no owner does, and once they have left nobody does* (read by the discussion session from item 304, whose "Author alone" names connections, sources and placements; not Bob's words on these). Words that must not be held can still be expunged on the four grounds. *Tradeoff:* what a departed member shared by mistake stays. (f) *Leaving a project is shown as leaving the team is: what the member alone holds is counted, to them and to an owner who would remove them* (item 357 (c), `zfxwwe`). *Tradeoff:* an owner learns that number, against material closed for good by a removal. (g) *A project started from another brings no conclusion, report, interview or shared note* (`2nbsas`). *Tradeoff:* the member concludes again. (h) *The team's default bar is offered and never applied by itself* (`5mhwtg`). *Tradeoff:* a project whose owner forgot has none. (i) *A project's thinking opened to the public is its questions, what it ruled out, concluded or took back, and why; reports, shared notes, interviews and recalled claims open to the team alone* (`8c4vng`, `2nbsas`, `pkg7an`, narrowing `hcfewr`). *Tradeoff:* a publisher can't show an interview. (j) *A watch that stands for an investigation waits while its project is closed or deactivated, as a sweep does; one a member asked for goes on.* *Tradeoff:* a change at such a source is seen only once the project is opened again.
