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
