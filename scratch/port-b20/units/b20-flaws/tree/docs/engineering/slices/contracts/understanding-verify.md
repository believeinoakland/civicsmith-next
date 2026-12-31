# `slice/understanding`: blind verification

22 December 2026, at `e1db90f2`. 27 findings: 9 defect, 16 gap, 2 standard. V1 to V5 matter most: two let a hidden project show, one tells a member that nothing moved when it did, one drops a member's recorded decision, and one keeps a machine's draft unmarked.

**Read.** The package's 8 keys and the 109 others `contract.ts` cites (body and `see` links), the four standards groups by their entries' titles and `kr2j97`, `contract.ts` whole, the notes and the report. Of the contracts below: `kernel/work` whole; of `slice/inquiry`, `contradiction`, `import`, `publication`, `basis`, `operations`, `following`, `kernel/notice`, `intake/capture`, and the substrate packages, the items used here. DEC-136 and DEC-144 by search.

**Probes.** A script over the contract for ops that take a member's text and no draft mark (V5). Every citation's title and state was compared with the canon: all match and are settled. `biome check` is clean. No package test exists or was run, and there is no `src/`, as the mode intends; so Workers safety is judged only by what is passed in (a clock and randomness: yes; no state is exposed).

**Not raised.** What `understanding.md` already asks of other packages, and its points 14 to 39 where the contract keeps to them. No notice is open on the package.

Line numbers are of `packages/slice/understanding/contract.ts`.

## V1 · defect

**Where:** 775-778, 795-805

`conflict_found` tells of a hidden record to members who may not be told of one. Where the reader cannot see the other side, the cause still stands and names the candidate, for whoever may call `reevaluationOf`, `reevaluations`, `reachedFrom` or `causesOn`: that is, everyone who sees the question. `found_wrong_unseen` beside it is limited to "the project of theirs that is told of it"; `conflict_found` has no such limit. The assistant's case is not said either.

**Evidence.** `slice/contradiction`'s `SideMark` gives `unseen` only "to a member taking part in a project that rests on it", and leaves it out for the assistant; `unseenConflicts` takes a project the member takes part in. A member of the team outside the publishing project would learn here what both refuse them. Fix: a `conflict_found_unseen` with the member's own project, a session's alone, and `conflict_found` only where both sides are seen.

**Breaks:** pqp2ac, m3nb22

## V2 · defect

**Where:** 551-573, 603-621

A hypothesis the assistant worked out over a hidden project can become the whole team's by a take-up that says nothing. It is seen in that project alone "until then", and `takeUpHypothesis` takes `project: null`, which holds it with no fence. Nothing refuses, warns or asks for a reason, and the notes do not name it. Its statement was never the team's, and the run's project is what it speaks of.

**Evidence.** For a question surfaced in such a run, `slice/inquiry` refuses `opens_to_team` and gives a separate act, with a reason. Here `project` alone decides, and `null` is the ordinary value. Fix: keep it to the run's project unless the member says, by an act of its own weight, that it opens.

**Breaks:** wtjztg; 3b8zze by likeness

## V3 · defect

**Where:** 708-779, 795-805

A finding whose law, policy, standard or obligation moved reads as unmoved. `LegTarget` has the kinds `standard` and `occurrence`; no `Cause` covers a norm superseded or corrected, nor an obligation revised or withdrawn. `Reevaluation` then promises that with both lists empty "nothing of it has moved", which is false.

**Evidence.** `substrate/norms` answers `supersededBy`, and says that a correction *is* a new norm superseding the old; `substrate/obligations` has `withdrawObligation`. `slice/inquiry`'s `LegCondition` has none of these, `UnderstandingStart` is given no norms, and `understanding.md`'s list of changes to inquiry does not ask for them.

**Breaks:** zj8j2j ("superseded", "corrected"), rmtb4v, z5zsfd

## V4 · defect

**Where:** 1294-1315, 1573-1583, 1290-1291

A recorded decision disappears when the check stops answering. What was noticed is read from its owner at each asking and only the decision is kept here (structure 9), and every read answers a `NoticedFinding`, so a decision whose finding is no longer answered has no shape and no read. A detector switched off, a new version, a gate withdrawn or a run that finds nothing removes what the project adopted, deferred or set aside, with its reason. `adoptedInto` also has no `unread`, so a source that fails takes adopted findings out of the project's page unsaid.

**Evidence.** `NoticedUnknown` is "nothing noticed has the key now". `PursuitEntry` keeps the key and no reason. `noticedFindings` states `unread`; `adoptedInto` returns a bare page.

**Breaks:** bwp4zd ("a finding that silently disappears is indistinguishable from one never made"), rmtb4v

## V5 · defect

**Where:** 252-255, 1349-1362, the ops named below

A machine's draft is kept with no mark. `askOfNoticed` takes the question's words and no `drafted`, though `openQuestion` and `OpenedFor` both take one, so a question drafted by the assistant reads as the member's own. The same holds of `retireAspiration` (`taught`), `recordDeadEnd` (`note`), `recordReevaluation` (`note`), `sayBearing`, `decideNoticed`, `departFromAspiration`, `judgeContact`, `linkObjective`, `closeGoal` and `withdrawHypothesis`: each answers a `Written`, whose `drafted` is promised to be "the mark of a machine's draft of them, or `null`", and would always say `null`.

**Evidence.** The probe. `kernel/work`: "Every package that keeps text a machine may have drafted keeps this mark, or `null`, beside the text", and a mark left out is refused, never read as `null`. In `declareGoal` and `reviseGoal` one mark stands for two or three texts, so which was drafted cannot be told.

**Breaks:** 711200, 0xnnfv; the promise of `Written`

## V6 · defect

**Where:** 1349-1362 against 1325-1327

`askOfNoticed` tells one project what another decided. It answers "one already opened for the same check that the member may see", with `already: true`, and leaves the key's project out. A question asked from project A's finding is the team's, so project B, asking of its own finding, learns that the same check was already asked of. `decideNoticed` promises that none is told, and rule 8 of the package's `CLAUDE.md` says so without exception. What B's member wrote, with its subjects, is dropped, and A's instances may not be B's.

**Evidence.** The question's origin (`from: "package"`, `of`) is shown to all who see it. Either the promise needs its exception stated, or the question is found again within one project.

**Breaks:** the contract's own promise (1326); 8 of `CLAUDE.md`

## V7 · defect

**Where:** 1180-1195, 1196-1207

The pursuit record shows a project's decisions with no fence stated. `finding_adopted`, `finding_deferred` and `finding_set_aside` carry the member, the project and the finding, and `pursuit` of a team's aspiration is answered to every member. Only a dead end is limited to those who see the project's thinking. So a member who has not joined a discoverable project reads what it set aside, which `noticedFindings` refuses them. For a hidden project the type allows `project: null` with the rest shown.

**Evidence.** `project: Id<string> | null` is "in which project, or `null`", which leaves "outside any" and "one you may not learn of" alike. Fix: such an entry is given only to who may read that project's thinking, and left out whole otherwise.

**Breaks:** 2x4bv8, m3nb22; rule 8 of `CLAUDE.md`

## V8 · defect

**Where:** 1067-1091, 1133-1142, 432-440

A hidden project's act moves a date every member reads. A goal is seen by all; `changedAt` is "when it last changed", and `linkObjective` changes the goal. An outsider sees the date move with no objective, no word and no close to explain it.

**Evidence.** Nothing says that a link the call may not learn of is left out of `changedAt`. The like, smaller: `readHypothesis` leaves out an act that named something hidden, so a history with no `held` act says that its first form named one.

**Breaks:** m3nb22 ("creating or changing a hidden project leaves an outsider's answers unchanged"), 8vc2p7

## V9 · defect

**Where:** 1468-1488, with 472, 1115 and 1328

Words that may not be held cannot be reached to be expunged. `expungeWords` names acts, and an `ActId` is learned only from a `Written` that a read shows. No read answers a judgment of bearing since replaced, a goal's earlier words, an earlier decision on something noticed, a taken-back judgment of a contact, a departure ended, or the reason a proposal was set aside. All are kept ("stays in the record").

**Evidence.** There is a history for a hypothesis (`readHypothesis`) and in part for an aspiration (`pursuit`), and none for the others. `setHypothesisAside` answers a reason with no act id. For the same reason what "stays in the record" is readable by nobody.

**Breaks:** etn4a5, 9vk4q9; 5sa174 in spirit

## V10 · gap

**Where:** 492-513

The order of the rows of the side-by-side is not promised, nor of `bearings` within one. With pages of at most 200, an implementation could put supporting legs first and cutting ones on a later page and keep every word of the contract. State the order, and that no role or judgment moves a row.

**Breaks:** 1vfvys, 7016j9

## V11 · gap

**Where:** 795-805, 708-709

"Nothing of it has moved" is also said of a finding whose cited passage has changed or gone in a newer copy, or in a new reading. The type says elsewhere that these are `slice/inquiry`'s, but the answer does not, so a screen that shows it reads as unaffected. Say in the promise what it does not cover, or answer that inquiry holds such a notice.

**Breaks:** rmtb4v

## V12 · gap

**Where:** 708-779

A finding that rests on another whose strength weakened hears nothing. `weakened` is only of a published finding against its own edition. zj8j2j lists "weakened" among the facts about the target. Point 23 defers to the first question changing, but a question can weaken with no change of conclusion, and `Cause` has no code for that either.

**Breaks:** zj8j2j

## V13 · gap

**Where:** 1294-1315, 1325-1342

A project cannot read its decision on something that belongs to no project. `decideNoticed` lets a project decide on an overdue obligation, which was noticed for none; `noticedFindings` with a project answers what was noticed for it, and with `null` shows decisions made outside any. The project's setting aside, and its reason, show in neither. When the item leaves is not said either ("until that project decides", where it is of none).

**Breaks:** bwp4zd, xby15b

## V14 · gap

**Where:** 1349-1362

`askOfNoticed` does not say whose decision `asked` is. The finding may be project P's while `project` is Q or `null`; `decideNoticed` refuses that (`for_another_project`), and this op has no such refusal, though it records a decision.

**Breaks:** cfwc8v; 34 of the notes

## V15 · gap

**Where:** 1264-1289, 1349-1362

Something noticed cannot be opened. `Hypothesis.fromFinding`, `PursuitEntry.finding`, a question's origin and an item each name a `NoticedKey`, and no op takes one and answers it. The origin is said to name the check "by which the instances are found", but nothing finds them. Past the newest 200 instances `more` is `true` and there is no next page.

**Breaks:** w4t96y (one question with 58 instances), a3vyxk (with its basis)

## V16 · gap

**Where:** 1067-1091, 1152-1164, 1002-1019, 1180-1195

No op reads one goal or one aspiration by its id, though `Goal.under` and every `PursuitEntry` name one; `goalOf` is for packages. A goal has no history at all, though its earlier words are kept.

## V17 · gap

**Where:** 286-314, 586-591

How a hint was worked out is lost when it is taken up. `Hypothesis.fromSystem` keeps only the uptake: not the proposal, `how`, `from`, each part's contribution or the false-alarm share. The proposal is no longer open, so no read answers it. One set aside is "kept, with the reason", and no read shows it.

**Breaks:** 6ema10, b386fv ("the record must show whether the machine's words survived it")

## V18 · gap

**Where:** 517-529, 551-573

A member's own proposal cannot be kept to a hidden project. `HypothesisProposal` names no project, so what a member proposes from one is shown to all who see the question. `PositionCode` is among the op's refusals with nothing in its arguments to cause it.

**Breaks:** wtjztg

## V19 · gap

**Where:** 603-621

Content taken up edited, or in the member's own words, is a whole `HypothesisProposal`, `question` included. The contract does not say whether another question may be named, and `QuestionUnknown` is not among the refusals. If it is ignored, say so.

## V20 · gap

**Where:** 1527-1537

`workServes` cannot be given to every package it names. `slice/operations` and `slice/following` ask by an act or a follow (`act`, `followed`), and neither offers the root what one is over, so the answer is always "neither" for an aspiration; the notes concede it (structure 6), the contract promises the reverse. Inquiry, steps and acquisition ask with no project, so a project's own aspiration never orders their work.

**Breaks:** pnt2q9 ("then an aspiration in force")

## V21 · gap

**Where:** 1243-1249, 1294-1315, 819-829

"The newest first" cannot be kept: `NoticedInstance.at` and `Cause.since` may be `null`, and three of the four substrate sources give no date today. Where the undated stand is not said. An implementation that puts them last hides them behind the dated.

## V22 · gap

**Where:** 644-655, 664-671

`first` cannot be true to both of its promises. A member who writes a note, deletes it and writes another either is told of courts twice, or learns by `false` that a note was kept, and the package holds a sign of it.

**Breaks:** 6skcb0 ("once"), or the promise of `deleteNote`

## V23 · gap

**Where:** 1237-1242

What the machine noticed of a member's own declared tie (`TieNoticed`, read by `tieMatches`) is in no `NoticedSource`, and the notes do not say that it is left out or who puts it before the member. `substrate/organisations` declares no kind of item.

**Breaks:** pkvndx, g14nxg (reached by nobody)

## V24 · gap

**Where:** 1489-1501, 586-591

A document's removal leaves words that may repeat it. `forgetUnderstood` clears hypotheses, bearings, proposals and re-evaluations "since any may repeat it", and not the reason of a decision on something noticed that rests on the document. The words of a proposal still open cannot be shown as gone either: `HypothesisProposal.statement` is never `null`, and nothing says that such a proposal closes.

**Breaks:** 2tmbhk

## V25 · gap

**Where:** 273-275, 319-320

`flow` is defined as something that "went from one to the other", and `EndsMissing` requires two things only of a cause, an identity and a relation. A flow with no ends joins nothing. Require them, or say why not.

## V26 · standard

**Where:** 1573-1583

`adoptedInto` takes a position as text and has no refusal for one it did not give, nor for a project the caller may not read, unlike every other paged read here. A malformed position can only throw or read as the start.

**Breaks:** 19f91f

## V27 · standard

**Where:** 819-829, 1264-1289, 1363-1375

Refusals and answers left to be guessed, where a builder would choose: what `reevaluations` answers for a project the call may not learn of (empty, with no refusal, reads as "nothing moved"); what `NoticedFinding.check` and `version` hold for an overdue obligation, which has no check; and which of `ActRefused`'s codes `surfaceNoticed` gives outside a run.

**Breaks:** xh1y8s
