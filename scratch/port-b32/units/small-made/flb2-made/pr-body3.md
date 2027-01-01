## What it does

A member may declare that a standard's text (reading-room or paywalled) is kept inside the team. It was kept in the document it was declared from and in others of the same bytes, but the assistant still read it in a redacted copy of that document, in the original of such a copy, in an archive's file, and in the kept part of a register's file (`5cajqx`).

- **`intake/text`:** `keptFrom` judges a document with those it was made from and those made from it, however long that line is, and still does once one of them is expunged. The ways, and which are followed, are in the table at the head of `src/line.ts`. Asked with `above`, a document is judged by itself and what it came out of alone. What goes with an expunged document is written down by ids alone, each with its way, without a digest. It goes along in a team's copy, sealed and for administrators alone, so that a copy put back answers as the team did; and it goes once no document of its line is held and no text is declared from one. The two tables of 926 are gone.
- **`intake/capture`:** `tiesOf` says, for many documents at once, which held document has another's bytes or came out of it, and by which way, whether by a first arrival, a later one or none that tells of it. A new column keeps the way of bytes that no arrival tells of. `copiesOf`, which told a part of this, is gone.
- **`intake/captured-files`:** `partsNamed` says which held documents a page or an archive names as its files, asked from either side. By it a file that came in by itself keeps the page that has it, and is kept by it, also once the page is expunged.
- **`slice/registers`:** one rule, which replaces the one that two reads found wrong. A row is kept by its place in the document that keeps it, and with all rows of its file by each document that has that file, asked `above`. So an entry on one row closes that row alone, whatever else has the same bytes, and a file beside the register's in an archive or a page closes none. Which documents have a file is kept by the file, in the new table `carrier`; of one that is expunged its id stays there sealed, on the same terms. As a kept file is expunged, a member's own redacted copy takes its place also where the team held the copy's bytes already; before, its rows were marked as removed.
- **`slice/register-imports`:** the words that a register's files have of themselves go by the same rule.
- **`app/plane`:** an expunged archive whose files were all held already, and of which a redacted copy was made, is known for an archive, so what was deleted as unlawful to hold is refused inside it.

## How it was checked

`pnpm check` passed for `intake/captured-files`, `intake/capture`, `intake/text`, `slice/registers`, `slice/register-imports`, `app/plane` and `edge/words`, on the branch as it stands: three cases were reset by the store's timeout while the machine was short of memory, and their two packages passed as they were run again by themselves. Three blind reads made eleven, seven and five findings; all are mended, but for one that is another package's and has its flaw notice (below). The ways in which an entry's document can stand to a register's file were written out in a table before the last mend, and most are tried in one case of `slice/registers` (`files.cases.ts`), hidden and open, held and expunged, and in a copy put back; those of a redacted copy are tried in `intake/text` alone. **Nobody else has read the last mend:** `src/kept.ts` and `src/carriers.ts` of `slice/registers`, `src/told.ts` of `slice/register-imports`, and in `intake/text` `above`, the kept part's way and `dropLines`. The changes to `app/plane` and `slice/register-imports` have no case of their own: they were read, not tried. The second reader exported and restored a reduced copy twice, before the last mend, and it answered the same; in the suite a copy put back is tried by emptying the tables that never leave.

Measured once in workerd, before the last mend, with an archive of 10,000 files and a redacted copy in which every file differs: a call that asks of all 20,000 takes 0.3 s, and expunging either archive under 2 s.

## Contract changes, and who must act

Nobody must act; `canon merged --dry-run` shows no notice. The unit's page, `docs/engineering/slices/port/owed/flb2-made.md`, says it in full.
- `intake/capture`: `tiesOf` is new, and `copiesOf` is gone, whose one user was `intake/text`.
- `intake/captured-files`: `partsNamed` is new.
- `intake/text`: `keptFrom` promises more, in its comment, and takes `above`, and no call where it is asked for anyone; whoever asks at the call gets the new answer at the next one. `slice/determinations` writes down what it says for a search, and a note there may stay findable until the daily round, within a day (`nzzpjxnw5`). `forgetText`: comment.
- `slice/registers`: the rule at the head says what is kept.

## Technical decisions, for harvest map §6

> **A text kept inside the team is kept along the line of copies** (`flb2-made`; `5cajqx`, `aj7pvs`). (1) A document is judged with those it was made from and those made from it, and no line is cut short. Places are the same only between documents of the same bytes; elsewhere the whole document is kept, since capture doesn't say who made a redacted copy and a covered passage may move what follows. *Tradeoff:* a long document with one paywalled page gives the assistant nothing of its redacted copy, nor of itself where the entry was made from the copy. (2) *Reading* of `5cajqx`: an entry on a file keeps the page or archive it stands in, whose text may be that file's, but not the other files there; and two pages or archives that share a file don't go by each other. (3) `tiesOf` stands beside `madeFrom`, whose users need the first arrival alone. *Tradeoff:* two items answer nearly the same. (4) What an expunged document was tied to stays by ids and ways alone, with no digest (item 925). It goes along in both kinds of a team's copy, for administrators alone, sealed by a secret that goes with it: within item 936 by Arch #16's reading, which Bob may overturn. **An administrator who can open the copy can read which removed documents were copies of which, or came out of which, and which had a register's file, those removed as confidential among them.** No screen, search, answer or refusal shows a tie, to an administrator either: the program alone uses it. A tie goes once no document of its line is held and no text is declared from one, as the last document goes. *Tradeoff:* where a norm is taken back only after that, the tie goes with the next document that is expunged; and a purge of one document leaves its rows. This takes the place of item 921 (3), and the tables of 926 are gone. *Why sealed:* the open part of a copy may not say that the bytes of a document removed as confidential are held elsewhere. (5) Untold rows written before the way was kept are taken for an archive's file. *Tradeoff:* an original that gave way before then is followed to its own copies, but not from one to the other. (6) A row of a register is kept by its place in the document that keeps it, and with all rows of its file by each document that has that file, judged by itself and what it came out of. *Tradeoff:* an entry on any of these, one a member brought in by itself too, closes all rows read from the file. (7) Two kept parts of one register's file don't go by each other, as two parts of a page don't, since they have different rows.

## Left open

- What can't be known, and the contract says so: another file of the same text that came from no document held is read like any other until the text is declared from it too.

Known faults in what this changes: none. Questions for Bob: none.

## Notices

- **Met, and closed by this pull request:** `nzyzy66w2` (`keptFrom`), `nydta7erw` (`madeFrom`), `n32sdjch8` (`namingOf`, by the item that is now `partsNamed`).
- **Raised:** `nzzpjxnw5` on `DETERMINATIONS_TEAM_TEXTS` of `slice/determinations`: a note may be found for up to a day after its document came to be kept without a change to a norm. It was so before for files of the same bytes; this change makes it likelier.
- **Landed past, on packages this changes:** `njc48gssz` (`vkn739`) and `nmvcvawjb` (`5871np`) on `intake/capture`, and `nrcjc7ryx` (`vkn739`) on `slice/registers`: changed requirements on telephone numbers and on the key in a team's copy, neither of which this touches. `nrpkym3q3` on `intake/captured-files`: an upload's last bytes, mended in 935.
- **Landed past, on items these packages use, none of them touched:** telephone numbers: `nqh5zx0ct`, `n4v1a2xx0`, `n45qf3qcc`, `nb021mxsq`. The key in a team's copy: `nfrv3a7h8`, `ndtz921bd`, `n0djzesdy`, `nz0rwrx20`. A sent letter that loses a passage: `nesz30c95`, `nzqt6b68z`, `ndy655zg6`. Digests in receipts and review copies: `nzxggwxxq`, `n9v8469zv`. A finding against an office: `njtd3tgv7`. The ids of causes: `nr5373ct1`. Each needs a change in its own package.

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8

---
_Generated by [Claude Code](https://claude.ai/code)_
