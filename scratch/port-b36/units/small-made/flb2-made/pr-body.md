## What it does

A member may declare that a standard's text (reading-room or paywalled) is kept inside the team. It was kept in the document it was declared from and in others of the same bytes, but the assistant still read it in a redacted copy of that document, in the original of such a copy, in an archive's file, and in the kept part of a register's file (`5cajqx`).

- **`intake/text`:** `keptFrom` judges a document with those it was made from and those made from it, however long that line is, and still does once one of them is expunged. The ways, and which are followed, are in the table at the head of `src/line.ts`. What goes with an expunged document is written down by ids alone, without a digest.
- **`intake/capture`:** `tiesOf` says, for many documents at once, which held document has another's bytes or came out of it, and by which way, whether by a first arrival, a later one or none that tells of it. A new column keeps the way of bytes that no arrival tells of.
- **`intake/captured-files`:** `partsNamed` says which held documents a page or an archive names as its files, asked from either side. By it a file that came in by itself keeps the page that has it, and is kept by it, also once the page is expunged.
- **`slice/registers`:** a kept file's rows are judged by the document that holds them, so an entry on one row doesn't close them all. As a kept file is expunged, a member's own redacted copy takes its place also where the team held the copy's bytes already; before, its rows were marked as removed.
- **`app/plane`:** an expunged archive whose files were all held already, and of which a redacted copy was made, is known for an archive, so what was deleted as unlawful to hold is refused inside it.

## How it was checked

`pnpm check` passed for `intake/captured-files`, `intake/capture`, `intake/text`, `slice/registers` and `app/plane`, with `main` merged in (184 tasks, 0 failed); after it one comment in the contract of `slice/registers` changed. A blind read of the first version made eleven findings, all mended. **Nobody else has read the mends:** that is commits `f8f30b92b` and later, with `partsNamed` and the changes to `slice/registers` and `app/plane` among them. The change to `app/plane` has no case of its own: it was read, not tried.

## Contract changes, and who must act

Nobody must act; `canon merged --dry-run` shows no notice. The unit's page, `docs/engineering/slices/port/owed/flb2-made.md`, says it in full.
- `intake/capture`: `tiesOf` is new. The comments of `copiesOf`, `arrivalsUntold` and `arrivalNamed` are shorter and promise the same.
- `intake/captured-files`: `partsNamed` is new.
- `intake/text`: `keptFrom` promises more, in its comment; its users get the new answer at the next call. `forgetText`: comment.
- `slice/registers`: the rule at the head says what `keptFrom` says.

## Technical decisions, for harvest map §6

> **A text kept inside the team is kept along the line of copies** (`flb2-made`; `5cajqx`, `aj7pvs`). (1) A document is judged with those it was made from and those made from it, and no line is cut short. Places are the same only between documents of the same bytes; elsewhere the whole document is kept, since capture doesn't say who made a redacted copy and a covered passage may move what follows. *Tradeoff:* a long document with one paywalled page gives the assistant nothing of its redacted copy, nor of itself where the entry was made from the copy. (2) *Reading* of `5cajqx`: an entry on a file keeps the page or archive it stands in, whose text may be that file's, but not the other files there; and two pages or archives that share a file don't go by each other. (3) `tiesOf` stands beside `madeFrom`, whose users need the first arrival alone. *Tradeoff:* two items answer nearly the same. (4) What an expunged document was tied to stays by ids alone, with no digest (item 925), and in no team's copy. *Tradeoff:* in a copy put back, what was kept through that document is whole, and no correction opens it; and a purge of one document leaves its ids there. (5) Untold rows written before the way was kept are taken for an archive's file. *Tradeoff:* an original that gave way before then is followed to its own copies, but not from one to the other. (6) Rows of a register are judged by the document that holds them, not by the file they came in as well.

## Left open

- By reading, not measured: two archives of thousands of files, one a redacted copy of the other with nearly all files changed, compare slowly as one is expunged.
- What can't be known, and the contract says so: another file of the same text that came from no document held is read like any other until the text is declared from it too.

Known faults: none. Questions for Bob: none.

## Notices

- **Met, and closed by this pull request:** `nzyzy66w2` (`keptFrom`), `nydta7erw` (`madeFrom`).
- **Met whole here too:** `n32sdjch8` (`namingOf`), raised by this unit for the item that is now `partsNamed`. It is for the coordinator to close.
- **Landed past, on packages this changes:** `njc48gssz` (`vkn739`) and `nmvcvawjb` (`5871np`) on `intake/capture`, and `nrcjc7ryx` (`vkn739`) on `slice/registers`: changed requirements on telephone numbers and on the key in a team's copy, neither of which this touches. `nrpkym3q3` on `intake/captured-files`: an upload's last bytes, mended in 935.
- **Landed past, on items these packages use, none of them touched:** telephone numbers: `nqh5zx0ct`, `n4v1a2xx0`, `n45qf3qcc`, `nb021mxsq`. The key in a team's copy: `nfrv3a7h8`, `ndtz921bd`, `n0djzesdy`, `nz0rwrx20`. A sent letter that loses a passage: `nesz30c95`, `nzqt6b68z`, `ndy655zg6`. Digests in receipts and review copies: `nzxggwxxq`, `n9v8469zv`. A finding against an office: `njtd3tgv7`. The ids of causes: `nr5373ct1`. Each needs a change in its own package.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
