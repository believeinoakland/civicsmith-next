The code of `slice/project-journal`, written from its contract (wave 12 of the splits, harvest map §6 items 525, 528, 529 and 674), with what joins it to the program. What it met, every decision and what is owed: [its page](https://github.com/believeinoakland/civicsmith-next/blob/claude/w12-project-journal/docs/engineering/slices/port/owed/w12-project-journal.md).

## What it does

- **The selection** of a project: changed by things named or by a set that find holds, undone, its history, and the skeleton an invited member sees. An entry of the registry can be selected, and reported on.
- **Milestones** and the reminders a member asked for, with the two kinds of item that tell of them. The reminders of a member who left are told of once, also where they left twice.
- **Status reports**, kept beside those that correct them.
- **What members recall**: interviews, notes shared, claims and what each is tied to, withdrawn by whoever gave them.
- **A member's own checked words**, which nobody else is told of.
- **Its flags**, told event by event, by what each member may be told of. A look settles what its member was shown and nothing for anybody else, and is itself told only to whoever may be told of one of the things it was at. The one consumer, `project-journal-flags`, clears once a day a flag that no member can be shown any more.
- Every text by its act, and its expunging; what a leaving takes with it; the feed; the projects' lane of the timeline; bringing a journal to a project begun from another; the rebuild of a copy.
- `app/plane` starts it, and `edge/words` has its words.

## How it was checked

- `pnpm check packages/slice/project-journal` passed on the code as it stands. LANDER: `pnpm check packages/edge/words packages/app/plane` after main is merged in, and the key lists. `ci` runs the rest.
- A blind check, the read of the session that prepared the landing, and a second blind check of what came after. Every finding is mended, the last four in 5842abd9d: whom a look is told to, before and after a purge; the flag on a report whose question was purged; two comments. That commit was read once more before the landing, and nothing was found.

## Contract changes, and who must act

- `journalFlags`, `lookAtJournalFlag`, `journalWords`, `askJournalWords`, `journalChangedSince` -> `slice/projects`: they tell a caller less, and `seen` is the stamp of `FlagStands`. The merge raises one notice there; its code, on `claude/w12-projects`, hands the stamp through already.

Nobody must act on the others:

- `ProjectJournalStart`: `whole` added, `demandKinds` taken out. `Milestone.stands`: `taken_off`. `MilestoneCode` has three codes for a milestone whose name was expunged, with `ReminderCode` beside it; `PROJECT_JOURNAL_ITEMS` is typed by it.
- `journalFlags`, `journalWords`: `sourceWithheld` (already in the branch of `slice/project-stances`).
- `ProjectJournalStart` has `scheduler` and `lastJoined`, and `ProjectJournalConsumer` its one name; `app/plane` is brought into step here.
- Comments of `startProjectJournal`, `SELECTION_MAX`, `Selected` and `setMilestone`.

## Technical decisions (text of a harvest map §6 item)

**How a project's journal is kept, and what can be named in it** (26 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). (1) What was done is a line in a file of acts, up to 32 KB to a file, and everything shown is worked out from them. *Tradeoff:* a long history is read whole. (2) What no edge may be drawn to, as another project's account or a question that was dismissed, is refused as unknown; an undoing and a bringing leave it out. *Tradeoff:* on a refusal each thing is tried by itself. (3) A selection has no edge to what was taken out. *Tradeoff:* when that is removed, the project isn't told. (4) *Reading* of `m3nb22`: the bound of a selection counts what whoever adds may see; what the record itself holds is refused without a figure. (5) A milestone brought keeps its random name, by which it is known if the act is given again. *Tradeoff:* one that would wait for nothing is passed over, and `NotBrought` has no word to tell the owner. (6) *Reading:* an author who left and is back may withdraw what they gave. (7) A claim withdrawn with its account can still be tied. (8) A look at a flag keeps, by name, the events its member was shown and what each was of. *Reading* of `arfayn`: a look at something purged is told to nobody, its author included, and is found for its expunging by that thing's id. *Tradeoff:* a flag that no look can clear stands until the daily consumer reads it. (9) A report rests on 500 things at most; the contract gives no number.

## Left open

- `registerConfidential` waits for a package that counts such material, and `registerOwnWordsChecker` for `slice/filings`.
- `ui/subjects` wants a name for the timeline's source `projects`; until then an item says "from elsewhere".

**Known faults:** none.

**Questions for Bob:** none.

## Notices

**Met here:** `n5431r6pq`, `njmekaycm`, `nsnvkcmt9`. `nn956x4st`: this package's share is met; it stays open for `slice/projects`.

LANDER: `ntfsvcyv1` on `slice/inquiry` `setQuestionAside`, raised here, was not among the open ones on 26 December 08:00 UTC. Of the changed packages' notices, as they stood then:

**Landed past, by item 533:**

- `n8kycvsd0`, `nc8w2mrxt`, `nq3t9sqcx` on `app/plane`, and `nk772cjq9` on `edge/words`: the rules on court orders, retired. They are cited in `published.ts` and `slice-public-docket.ts`, which this branch doesn't touch.
- LANDER: add those on packages beneath that `canon notices --below` still names (87 stood on 26 December).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs
