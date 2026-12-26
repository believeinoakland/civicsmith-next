The code of `slice/project-journal`, written from its contract (wave 12 of the splits, harvest map §6 items 525, 528, 529 and 674), with what joins it to the program. What it met, every decision and what is owed: [its page](https://github.com/believeinoakland/civicsmith-next/blob/claude/w12-project-journal/docs/engineering/slices/port/owed/w12-project-journal.md).

## What it does

- **The selection** of a project: changed by things named or by a set that find holds, undone, its history, and the skeleton an invited member sees.
- **Milestones** and the reminders a member asked for, with the two kinds of item that tell of them.
- **Status reports**, kept beside those that correct them.
- **What members recall**: interviews, notes shared, claims and what each is tied to, withdrawn by whoever gave them.
- **A member's own checked words**, which nobody else is told of.
- Every text by its act, and its expunging; what a leaving takes with it; the feed; the projects' lane of the timeline; bringing a journal to a project begun from another; the rebuild of a copy.
- `app/plane` starts it, and `edge/words` has its words.

## How it was checked

- `pnpm check` of `slice/project-journal` passed on the code as it stands; `edge/words` passed, and `app/plane` type-checks. `ci` runs the rest.
- A blind check found nine faults and two smaller points. All within this package are mended, each promise with a test; the two beneath it are notices (below).
- The session that prepared the landing read those mends against the contract and found one more fault, mended with a test: `setMilestone` threw on a question dismissed for the team by somebody who can't know that the project draws on it, and a claim tied again to such a question was refused without naming it.

## Contract changes, and who must act

Nobody must act: `canon merged --dry-run` raises no notice.

- `ProjectJournalStart`: `whole` added, `demandKinds` taken out. `Milestone.stands`: `taken_off`. `MilestoneCode` has three codes for a milestone whose name was expunged, with `ReminderCode` beside it; `PROJECT_JOURNAL_ITEMS` is typed by it.
- `journalFlags`, `journalWords`: `sourceWithheld` (already in the branch of `slice/project-stances`).
- Comments of `startProjectJournal`, `SELECTION_MAX`, `Selected` and `setMilestone`.

## Technical decisions (text of a harvest map §6 item)

**How a project's journal is kept, and what can be named in it** (26 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). (1) What was done is a line in a file of acts, up to 32 KB to a file, and everything shown is worked out from them. *Tradeoff:* a long history is read whole. (2) What no edge may be drawn to, as another project's account or a question that was dismissed, is refused as unknown; an undoing and a bringing leave it out. *Tradeoff:* on a refusal each thing is tried by itself. (3) A selection has no edge to what was taken out. *Tradeoff:* when that is removed, the project isn't told. (4) *Reading* of `m3nb22`: the bound of a selection counts what whoever adds may see; what the record itself holds is refused without a figure. (5) A milestone brought keeps its random name, by which it is known if the act is given again. *Tradeoff:* one that would wait for nothing is passed over, and `NotBrought` has no word to tell the owner. (6) *Reading:* an author who left and is back may withdraw what they gave. (7) A claim withdrawn with its account can still be tied. (8) A report rests on 500 things at most; the contract gives no number.

## Left open

- `registerConfidential` waits for a package that counts such material, and `registerOwnWordsChecker` for `slice/filings`.
- `ui/subjects` wants a name for the timeline's source `projects`; until then an item says "from elsewhere".

**Known faults** (each beneath this package, each a notice):

- `nap95d25e` on `substrate/entities`: it registers no kind of row, so `changeSelection`, `keepReport` and `tieToClaim` refuse an entity as unknown, though the contract promises that one can be selected.
- `n26mb0d3c` on `kernel/authority`: `remindersLeft` tells the owners a second time of the reminders of a member who left twice, where nobody acted in the project in between.

**Questions for Bob:** none.

## Notices

**Met here:** `n5431r6pq`, `njmekaycm`, `nsnvkcmt9`. `nn956x4st`: this package's share is met; it stays open for `slice/projects`.

**Landed past, by item 533:** `ntfsvcyv1` on `slice/inquiry` `setQuestionAside`, raised here, whose mend belongs in `slice/question-keeping`. LANDER: add what `canon notices --below` names when this lands.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs
