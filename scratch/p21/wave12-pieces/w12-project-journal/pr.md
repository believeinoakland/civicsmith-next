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

- With `slice/project-stances` and `main` (to 858) merged in, `pnpm check` of `slice/project-journal`, `app/plane` and `edge/words` passed, three test files (`selection` and `told` here, `program` of `app/plane`) at a second run by themselves, since at the first the busy machine's storage timed out. The key lists are what the canon says. `ci` runs the rest.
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

The merge of `slice/project-stances` raises two contract notices on this package, for `FlagStands` with `lookAtStanceFlag`, and for `WordsNamed`. Both are met here: a look goes by the stamp, and an asking by a thing purged takes the looks at its flags (`flagLookPurged`).

Nothing is open on what this branch changes. **Landed past, by item 533,** each on a package that this branch only uses:

- on published cases: `n2qfkhbnv`, `ntzaj0qr3` (`kernel/store`), `ne47fm3ct`, `nfgc61zfm` (`kernel/record-forms`), on editions no court order deletes any more;
- asked for by a package above: `n344h1a9j` (`slice/content`), `n0cd7hk4d` (`slice/import`), `n6pntc9rk`, `nn4vka7ja`, `n5xgwc82b` (`substrate/analysis`), `nw38hr10m` (`intake/sources`), `nqhsfn0j5` (`slice/web-search`), `nehfdky7q` (`substrate/norm-binding`), `nrwqxkb0h` (`substrate/organisations`);
- a reader of what a hold is on: `nqry8tjqm` (`intake/capture`), `nh3fz228s` (`slice/register-list`), `nmk948zbq` (`substrate/contracts`);
- `ntw3924qd` (`substrate/time`), `npxnvcscy` (`slice/looks`), `nywcx5n3f` (`slice/export`);
- met through `app/plane` and `edge/words` alone: `nf4ymd91k` (`slice/docket-signing`), on a response listed while a copy was written; `ndts44z8h`, `np71q4whx` (`slice/determinations`); `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj` (`slice/filings`).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs
