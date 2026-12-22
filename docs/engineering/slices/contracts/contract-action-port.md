# `slice/determinations` and `slice/action`: report on the contracts

22 December 2026, branch `claude/contract-action`. Mode: contracts only; no implementation, nothing bound.

**Done.** Neither package existed. Both are scaffolded as the merged ones are (package file, project files, `CLAUDE.md` with its keys generated, root reference, lockfile). Each `contract.ts` holds `declare` items and no `src/`. Notes: `determinations.md` (18 things decided that a member would meet, 8 choices of structure) and `action.md` (25 and 10).
- `slice/determinations`: determining, superseding, looking again; the comparison before it, from a member, the assistant or a conflict in the record; consequences, whether they were put right, cures; success records; outcomes carried to a case; one consumer, one kind of item, two slots and one reader given at start.
- `slice/action`: starting, changing and moving an action; what was sent and came back; dates and reminders; promises; reading; proposals; pressure; litigation holds; three consumers, six kinds of item, three slots, and the thirteen readers others wait for.

**The two decisions asked for.**
- *Litigation holds are in `slice/action`.* The canon gives them to it; a hold may be on one entry of an action, which only this package can resolve; and `slice/plans` is a level later. `holdCheck` fills `registerHoldCheck`.
- *`slice/action` stays whole.* Only size speaks for a split, and the estimate (about 5,500 lines of code and 2,100 of contract; an estimate, not measured) is at the limit and not surely past it. Pressure and holds are named as what comes out first, past 7,700 lines.

**The brief.** Its steps 3 and 4 (implement, port tests) do not apply in this mode, and the `CLAUDE.md` and `contract.ts` it says to read first did not exist. The canon has both package entries (`sevvc7`, `w16ang`), so none was made and nothing was folded.

**Tests.** None kept, dropped, added or run (`RULES.md` 6). For the build, from the old requirements and survey G §6 (the old test files were not opened):
- carry over: each refusal of `determine` with its control; a check void, run again and published; a cure of each wrong kind; consequences never summed across states; the two override grounds; an addressee of each kind; a clock worked in the office's day, beside `substrate/time`'s own answers; one overdue item; holds at each place, hidden ones, and the preview;
- change: a finding of another project's published case is taken; figures come from calculations; a request without a receipt has no day; the entry has its own id; a hold on a case covers its project;
- drop: second approvals, templates' approval, lease and splice refusals, stored overdue marks, word lists, refusal numbers;
- new: the list "where a fault is likeliest" in `action.md`.

**Checked.** `turbo run typecheck` passes on both packages with everything they rest on, and `biome check` is clean on both folders. Cited titles were written from the canon by script. `canon stale --local` could not run here (it needs `npm ci` in `tools/canon`).

**Contract changes elsewhere.** None made. Asked for in the notes: a way to start a step in this package's commit (`slice/steps`); a count of work kept as rows (`slice/network`); a place in a case for carried outcomes and a determination (`slice/case-preparation`, `slice/case-document`); an owner for the edge kind `cites` (`kernel/record`); comments in `substrate/obligations` and `kernel/store`.

**Written against an unmerged branch.** `slice/case-preparation` was read on `claude/contract-case-preparation`. Nothing imports it: `HeldCases` (determinations) and `outwardActs` (action) repeat its shapes, to be compared again once it merges. `slice/case-signing` has no contract; `openRequestsFor`, `publicationHeld` and `registerOpened` are what I expect it to use.

**Notices.** Neither package has one open.

**Decisions.** Points 12 to 29 of `determinations.md`, 15 to 39 of `action.md`, and the structure lists. Those that most deserve a second look:
- a request with no recorded receipt starts no duty (action 22);
- the gate on a claim of a breach at the start (17);
- a hold on a case covers its project (29); an administrator learns who placed a hold they can't see (31);
- an action in no project (15), and an ended one reopened (20);
- the team's own withdrawn edition makes a determination undetermined (determinations 13).

**Questions.** For Bob: none. Technical: T1 to T4 of `determinations.md` and T1 to T7 of `action.md`, each recommendation followed meanwhile. Four ask for a fold before the build: determinations T1 and T2, action T2 and T3.

**Not read.** The old source beyond `action-grammar`'s vocabularies and line counts; the old tests. The old requirements of the six action modules, `conformance` and `consequences` were read cut to the first part of each paragraph, so a late amendment may be missed. Harvest map items 309 to 366 by their openings, and whole only where they name determinations, holds or this package. Of the integration-contracts files, the lines that name these packages. Of the contracts they rest on, the items used, `slice/steps` nearly whole. Of the coding, comment, test and code standards, each entry's opening. Every entry of the two packages' groups was read whole.

## Fixes

22 December 2026, from the blind check in `contract-action-verify.md`. Each finding was read against its canon entries and the contracts of the packages concerned. 36 fixed, none rejected, 1 waiting for a fold (V35). No package uses either contract yet, so no other contract is affected. Neither package has code, so no test could be written or run; both type-check with all they rest on, and `biome check` passes.

- **V1** fixed: `KindClaimsNothing` is gone; an action of any kind may claim a breach, with its determination or ground.
- **V2** fixed: the published risk is what governs each breach claim, and `undetermined` where nobody stated one (`pnhs15`).
- **V3** fixed: `CaseReader` is given at start, a hold on a case names its project, and a draft is held by its project.
- **V4** fixed: `askFromAction` and `markPressure` take pressure recorded outside any action; `PressureListed` shows earlier marks and questions opened.
- **V5** fixed: `saidBy` on a reply; `responsesOf` answers the office's own words and counts apart those whose speaker can't be told.
- **V6** fixed: `acceptForAction` and `layOutReply` take `seen` and can answer `action_moved`.
- **V7** fixed: `possibly_overdue` in `ClockStands`.
- **V8** fixed: each entry of the calendar file says its basis, its calendar's confirmation and its uncertainty.
- **V9** fixed: `elsewhere` is gone, and the answer turns only on holds the call may see.
- **V10** fixed: the short form has no word a member wrote, and starts at the first sending.
- **V11** fixed: those words are `Written` when read and `Wording` when given; an entry says that it was `expunged`.
- **V12** fixed: `ReceiptAsked` carries what shows the receipt.
- **V13** fixed: `stands` is true while the cure is not ended and its determination is live and compliant.
- **V14** fixed: `Measure` holds the unit or currency; `UnitDiffers` refuses a figure in another; totals join one measure only.
- **V15** fixed: `OwnActsReader` takes ids of things in the record; a question is judged by what its answer rests on.
- **V16** fixed: asked at the start, `null` until a member says, and no silence is recorded until then.
- **V17** fixed: the action goes back to `planned` and may be addressed anew; the date the entry carries, or states for the other side, reads `taken_back`.
- **V18** fixed: a member's reminder comes though the action ended; a late reply leaves an ended action ended.
- **V19** fixed: `beforeStarting` takes the day or event the law's time counts from.
- **V20** fixed: pressure recorded for the whole team waits while any hold stands.
- **V21** fixed: `frees` lists the kinds of thing a hold keeps (`KeptByHold`).
- **V22** fixed: a project's hold reaches each of its actions whole; a case's hold stops that case's set time alone, and keeps the project's material.
- **V23** fixed: `not_without_counsel` governs wherever either says so.
- **V24** fixed: listing by something unseen answers none; `basisMoved` speaks only of what the call may see.
- **V25** fixed: `ResponseShown.arisen`.
- **V26** fixed: `OpenRequest.replies` gives each reply and which claims it answers, with no count.
- **V27** fixed: `recordSent` no longer refuses for the addressee, and one undetermined can be named afterwards.
- **V28** fixed: `LawMissing` is for a records request's rule, or a law not on the list.
- **V29** fixed: for actions of no project the administrators are told.
- **V30** fixed: `AllAddressed` is the first that fits, in a stated order; a part measuring zero needs no statement.
- **V31** fixed: parts, statements and cures go on under the determination that takes the place, for each breach both find.
- **V32** fixed: `OutcomeCarried.holds`, a full `NothingToCarry`, and `outcomesPublished` for whoever signs.
- **V33** fixed: an order that can't be told is refused, saying so.
- **V34** fixed: `HeldCases.findings` has `untold`, and `HeldUntold` is a refusal of its own.
- **V35** real, not fixed: it needs a fold of `sevvc7`, which this task may not make; the change is written in `determinations.md`, T1.
- **V36** fixed: `action.md` says who meets each rule, and names the case reader and `substrate/policies`.
- **V37** fixed: no list names a code twice (checked by script); `TextMalformed` covers a missing reason; `settleClock` opens a date again.

**Contract changes, with reasons above.** `slice/action`: removed `KindClaimsNothing`; added `CaseReader`, `OverrideGroundAsked`, `SaidBy`, `SaidByAsked`, `PressureAsked`, `KeptByHold`; changed the shapes named in V2 to V12, V16 to V19, V21, V25 and V26. `slice/determinations`: added `HeldUntold`, `UnitDiffers`, `outcomesPublished`; `MeasuredIn` became `Measure` and `MeasureAsked`; changed `HeldCases`, `OwnActsReader` (used by `slice/action`), `OutcomeCarried`.

**Since the first report.** `slice/case-preparation` has merged to `main`; this branch has not taken `main` in. `slice/case-signing` now has a contract on its branch, and `action.md` says how the readers here meet its slots.
