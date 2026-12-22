# `slice/understanding`: report on the contract

22 December 2026, branch `claude/contract-understanding`. Mode: contract only; no implementation, nothing bound.

**Done.** `packages/slice/understanding` did not exist. It is scaffolded as the merged ones are (package file, project files, `CLAUDE.md` with its keys generated, root reference, lockfile). `contract.ts` is written with `declare` items and no `src/`: hypotheses and what bears on them; the system's own; private notes; what moved under a finding and its re-evaluation; aspirations, goals and the pursuit record; what was noticed unasked and its decision; expunging; two consumers, four kinds of item, four slots. `isHypothesis` fills the six hypothesis tests. The notes are `understanding.md`.

**The brief.**
- Its steps 3 and 4 (implement, port tests) do not apply in this mode. The package's `CLAUDE.md` and `contract.ts`, which it says to read first, did not exist.
- The canon has the package's entry already (`8yp0rz`), so none was made and nothing was folded.

**Tests.** None kept, dropped, added or run (`RULES.md` 6). For the build, from the old requirements (the old test files were seen by name only):
- carry over: every refusal of holding, revising and withdrawing; a hunch walked in its question and nowhere else; a hypothesis hidden and absent answered alike; a cause closed and returned by a later move; both strengths named for a published finding; departures; dead ends; one check with many instances; a list the same before and after an aspiration is declared; a note read by nobody but its author, with no trace after deletion;
- change: one item for a finding, not one for each cause; causes worked out from inquiry's conditions, not nine tables; a decision kept for each project;
- drop: refusal numbers and sentences, renumbered notes and migrations, the "changed from" audit, listeners, the newer-copy notice (inquiry's), objectives and progress (`slice/projects`');
- new: every read, refusal and item field by field for a hypothesis, a decision and a dead end of a hidden project, read from outside; a project hidden, then opened; `workServes` with no slot filled; a source of noticed findings that fails; an unmeasured AI.

**Checked.** `turbo run typecheck` on the package passes and `biome check` is clean on the folder. Cited titles were written from the canon by script; every entry cited is settled. No other package was changed.

**Contract changes elsewhere.** None made. Asked for in `understanding.md`: three of `slice/inquiry`, which has no code yet; smaller ones of the substrate, publication and network.

**Notices.** The package has none open.

**Decisions.** Points 14 to 39 and structure 1 to 9 of `understanding.md`, each with its tradeoff. The four that most deserve a second look: a project's decisions kept in the team's scope (structure 3); one re-evaluation for the whole team (21); every member reads a member's aspirations (27); a departed member's notes (36).

**Questions.** For Bob: none. Technical: T1 to T6, each recommendation followed meanwhile. T1 restores private notes, which Bob agreed to and the canon has only by their sharing.

**Not read.** The old sources but for a search of `hypotheses`' limits and refusals, and the old tests. The old requirements of `hypotheses` and `intent` whole, `reevaluation`'s to the start of its private part. Bob's old rulings by search. Harvest map items 309 to 358 by search and openings, cut short; `case-drafts.md` by search, `import.md` nearly whole. Of the contracts it rests on, the parts used here. Many cited entries outside the package's own groups by title alone.

**For the blind check, where a fault is likeliest:** what `NotTheHolder`, `HypothesisWithdrawn` or `already` tell of something hidden; `reevaluations` where only a hidden project has concluded; `found_wrong_unseen` and `conflict_found` for the assistant; the origin a question shows when made from something noticed; `Goal.under` and the pursuit record around hidden projects; whether `CauseId` can be kept without inquiry's change; citations whose entry was read by title only.

## Fixes

After the blind check (`understanding-verify.md`), 22 December 2026. 27 findings: 27 fixed, none rejected (V5 but for two reasons, named). Each was read against the canon and the contracts first. No code exists, so no behavior could be tested; where a type can hold a fix, `test/contract-types.ts` does, and the type-check fails if it is undone (V1 to V6, V9, V12, V14 to V19, V22, V26, V27). The rest are promises in words, for the code's tests. The type-check passes and `biome check` is clean. Where this section and the text above differ, this section holds.

| Id | | Why, and how |
|---|---|---|
| V1 | fixed | `conflict_found_unseen`, with the member's own project alone. Both `_unseen` causes are a session's only, told as `slice/contradiction` tells them |
| V2 | fixed | `proposal_kept` refuses it; `takeUpHypothesisForTeam` opens it, with a reason and for good |
| V3 | fixed | Four causes: `norm_superseded`, `obligation_revised`, `obligation_withdrawn`, `occurrence_moved`; `norms` passed in; inquiry's condition asked for in the notes |
| V4 | fixed | `noticedDecisions` answers every decision with what was found then and whether it is noticed now. `adoptedInto` answers the same. What was found is not shown while its check may not be (`4ehffh`) |
| V5 | fixed | `Wording` is a text with its mark, one for each text of every act. `setHypothesisAside` and `expungeWords` keep a bare reason: the first is `kernel/work`'s shape, the second is shown nowhere |
| V6 | fixed | A question is found again within one project alone, and what `already` drops is stated. The origin's name tells of no project |
| V7 | fixed | Such an entry goes only to who may read the project's thinking, else is left out whole; `project: null` never means withheld |
| V8 | fixed | A link moves no date of the goal's. A hypothesis is seen by who sees everything any form of it named, so its history has no hole |
| V9 | fixed | `wordsKept` gives every text, replaced or taken back, with its act; decisions' are in `noticedDecisions`, a proposal's in `readHypothesisProposal` |
| V10 | fixed | The order is promised, and what never moves a row |
| V11 | fixed | The promise says what it leaves to `slice/inquiry`, and that whoever says "unaffected" asks there too |
| V12 | fixed | `rests_on_weaker`, once a member has acted on the weaker question, so that a move goes one hop (`byg757`) |
| V13 | fixed | A project's list holds what it decided of things of no project; when the item leaves is stated |
| V14 | fixed | `for_another_project`; `asked` is the named project's decision, or one outside any |
| V15 | fixed | `readNoticed`, by the key or by a question's origin, with every instance paged; a registered source offers the same |
| V16 | fixed | `readGoal`, `readAspiration`; a goal's earlier words by `wordsKept` |
| V17 | fixed | `readHypothesisProposal`, open or decided; the hypothesis names its proposal. One taken up for a hidden project stays open to others |
| V18 | fixed | `HypothesisProposal.project`, which also gives `PositionCode` its cause |
| V19 | fixed | What is taken up edited is a `HypothesisTaken`, which has no question |
| V20 | fixed | The promise says what each asker gets, and `null` is any project; the change to operations and following is in the notes |
| V21 | fixed | What has no date comes first in every dated list, in a steady order |
| V22 | fixed | `first` is gone: whoever tells the member keeps that they did |
| V23 | fixed | Said to be left out, and why; the item is asked of `substrate/organisations` |
| V24 | fixed | Reasons of decisions go too, with what was found; an open proposal whose words went closes, and reads as `null` |
| V25 | fixed | `ends_missing` covers a flow; money to somebody from an unknown source is `other` |
| V26 | fixed | `adoptedInto` takes the project from outside and refuses by code |
| V27 | fixed | `project_absent`; an overdue obligation's `check` is its id, with no version; `outside_a_run` |

**Contract changes,** all in `packages/slice/understanding/contract.ts`; no other package's contract uses any item of it.
- New ops: `readHypothesisProposal`, `takeUpHypothesisForTeam`, `readAspiration`, `readGoal`, `readNoticed`, `noticedDecisions`, `wordsKept`.
- New types: `Wording`, `HypothesisTaken`, `ProposalDecided`, `NoticedDecided`, `WordsKept`; new codes `proposal_kept`, `proposal_not_kept`, `noticed_unread`, `outside_a_run`, `thing_unknown`; six causes. Gone: `NoticedAsked`, `writeNote`'s `first`.
- Changed: every text given is a `Wording`; `HypothesisProposal.project`; `Hypothesis.fromSystem`; `HypothesisProposed.keptTo`; `takeUpHypothesis`, `askOfNoticed`, `surfaceNoticed`, `reevaluations`, `adoptedInto`, `NoticedReader`; `UnderstandingStart.norms`, with the dependency on `substrate/norms`.

**For the coordinator.** V17: `kernel/work` says a proposal "is decided once". Here one taken up for a hidden project is decided once for each side of the fence (point 41 of the notes); its comment should allow that. Points 40 to 46 are new decisions. Other packages' changes are in the notes' tables. For Bob: none.

## Landing

22 December 2026. `origin/main` merged in without a conflict; the lockfile needed nothing new. The whole tree type-checks, and `biome check` is clean on both packages changed. Every title this package cites was compared with the canon again: all are current and settled. No test was run: the package has none but its types, and the change to `kernel/work` is to a comment.

- **Made here:** `kernel/work`'s comment on accepting a proposal allows the case of V17. The notes `operations.md` and `looks.md` give `slice/projects` what is its own: the watched investigation, the sources an objective rests on and the authority `objective`.
- **Changed by what main brought:** a flag on another team's case is seen only by those who may see work that cites the edition (`c0y74n`, harvest map §6 item 358). The cause `flagged` now says that it is told only where the call may see such a leg. *A test the build owes:* a flag on an edition that only a hidden project's question cites, read by one outside it, field by field as if there were none.
- **Added for `slice/docket`,** whose contract landed meanwhile and leaves it to this package: the cause `contested`, on every finding of an edition that an outside response contests (`3r4djs`), read from `docketMovedAfter`; the docket is passed in. Whoever may not see the filing sees no such cause.
- **Left listed, with why:** the changes to `slice/inquiry`, which are to be made together: they fix how a leg says when each thing came about, and that package's own build has to be able to keep it. The dates and feeds of the substrate, the reads asked of publication, network, operations and following, which are more than small. The slots that `slice/projects` and `slice/assistant` fill have no package yet.
- **Canon folds owed:** T1 (private notes), T2 (the package's entry and its links), T4 (30 days), T5 (a hypothesis when its project is made discoverable), and T3's reading. Nothing was folded.
- **Notices:** none open on this package.
- **For Bob:** nothing, so there is no `FOR-BOB-understanding.md`.

## Technical decisions, as text for a harvest map §6 item

> **What a member judges from: hypotheses, re-evaluation, aspirations and goals, private notes, and what the system noticed** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../engineering/slices/contracts/understanding.md`, which holds every other point with its tradeoff). (a) *Only its holder revises a hypothesis; each member says for themself how something bears on it, and no sum or rank is shown.* *Tradeoff:* near-alike hypotheses may stand side by side, and members count by eye, against a total that would read as strength. (b) *A hypothesis kept to a hidden project shows to all who see its question once the project is made discoverable* (`wtjztg`). *Tradeoff:* the screen that opens a project has to say so. (c) *One re-evaluation serves the whole team, and one item is told for a finding, however much moved under it; after 30 days it says that nobody has looked.* *Tradeoff:* one project's member closes a cause for the others, by name and with a note; the 30 days are chosen, not measured. (d) *News goes one step* (`byg757`): a finding resting on a question that got weaker is told once somebody has acted on that question. *Tradeoff:* later news further up. (e) *Every member can read a member's own aspirations, and goals are the team's*, as the requirements Bob approved had it. *Tradeoff:* some will write less; the screen says so first. (f) *Private notes are kept as Bob agreed (DEC-136 (3))*: read by their author alone, in no count and no export, and left unread when the author leaves. *Tradeoff:* material that may not be held could lie in a note nobody can find. (g) *What was noticed is decided for each project alone; what was deferred or set aside can be decided otherwise later.* *Tradeoff:* the same check in two projects is decided twice, against telling one project of another. (h) *A proposal the whole team sees, once taken up for a hidden project, stays open to everybody else.* *Tradeoff:* two members may take up the same one, against its closing telling of the project. (i) *A project's decisions and hypotheses live in the team's scope, fenced by this package's reads.* *Tradeoff:* sight rests on this code, against one list needing two packages and two writes. (j) *A flag on another team's case is a cause only for whoever sees a leg that cites it* (`c0y74n`, item 358).
