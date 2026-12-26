Each change or removal found at a source now flags what cites the document, once, whichever package finds it. A document's source says since when it has stood as it does, and a document says since when it has named an entity. This lands two units as one: claude/cs-1 (pull request 791, which shows as merged once these commits are on `main`) and claude/ms-1.

## What it does

- `intake/capture`:
  - `recordSourceStatus` flags at each call that says `modified` or `removed`, whatever the status was before. `only` parts the two halves: `"status"` writes how the source stands and flags nobody; `"flag"` flags and leaves the status and its instants.
  - The last argument, `found`, says which package tells it, the version met, when the source showed it, and, by that package's own looks, whether the source stood otherwise in between. A change or removal that another package told already then flags nobody again.
  - `SourceStatus` says `since` beside `at`. `DOCUMENT` gains two columns, with a migration; a small table, `SOURCE_TOLD`, keeps who told what, and goes with the document.
- `slice/operations`: two acts that look at one address tell a document of one change once, a shell in between or a look that settles late included. It says what it `found`. The table of looks gains two columns, and the migration fills them.
- `substrate/entities`: `ConcernedDocument` says `since`, the earliest instant at which one of its references was resolved to the entity by whatever method. `RESOLUTION` gains `first_at`, begun with the earliest `made_at`.

## How it was checked

- `pnpm check packages/intake/capture packages/slice/operations`: 74 tasks, 0 failed, after the last change of code; two sentences of comment were shortened after it. `substrate/entities` passed in an earlier run and hasn't changed since.
- `slice/following`, `slice/registers`, `intake/review`, `edge/words` and `ui/document` typechecked before the last commit, which changed only the type of the optional `found`. They were not run again. `main` was merged in once, without a conflict.
- New cases: two watches and one change; a look that settles late; a change told late, whose source had gone back in between (it failed on the code before the mend); a follow and a watch that find one change or removal, one event, and the next, a second; `since` over thirteen calls, a day apart; and the three migrations.
- A blind checker read claude/cs-1, and claude/ms-1 before its last two commits of code (197005fa2 and b4ec887eb). **Those two have not been read by a second worker yet.**

## Contract changes, and who must act

- `intake/capture` `recordSourceStatus`: `only` and `found`, both optional. Must act: `slice/follow-readings` says what it `found` wherever it writes `modified` or `removed`.
- `intake/capture` `SourceStatus`: `since`. Must act: `slice/watches` goes by it in place of `at`.
- `substrate/entities` `ConcernedDocument`: `since`. Must act: `slice/watches` goes by it in place of what it works out from `referencesIn`.
- `slice/operations` `Look`: its comment alone. Must act: none.

`canon merged --dry-run` raises exactly these three. The other users, among them `slice/following`, `slice/registers`, `intake/review`, `edge/words`, `ui/document` and `substrate/ties`, need do nothing.

## Technical decisions, for harvest map §6

**Each change told of a source flags what cites the document, once for all who find it** (26 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). (1) `recordSourceStatus` of `intake/capture` flags at every call that says `modified` or `removed`; it had flagged only where the status differed, so whoever cited a document after its first change never learned of a second. (2) One change is known across packages by who told it, the version met and when the source showed it. A package keeps its own account, so its second telling is another change. *Tradeoff:* one small table, and a caller that names nothing always flags. (3) The caller judges by its own looks whether the source stood otherwise in between, since `intake/capture` sees none. *Tradeoff:* the call takes a function. (4) `slice/operations` keeps with each look what it told, and compares every act's looks at an address; no answer shows it, so nobody learns that another project watches there. *Tradeoff:* one version found at two addresses is two changes. (5) A document that holds many rows of a register is told at each stretch of reading in which a row moved. *Tradeoff:* one new version can flag a citer more than once. (6) Since when a document has named an entity counts a reference that a later reading no longer gives, and one reported as wrong only where all are, judged by its latest resolution.

Nothing to fold.

## Known fault, on `main` and outside this change

- `slice/following` on `main` doesn't yet say what it found (`n40ecwjhq`). Where a follow finds a change first and a watch finds it later, what cites the document is flagged twice, and `since` moves to the later day. The equal status hid this until now. A second change that only a follow finds still flags nobody. claude/w8-following-family replaces that code; `slice/follow-readings` must say what it `found`, and that landing closes the notice. By the coordinator's decision this lands past it.

## Left open

What is owed: `docs/engineering/slices/port/owed/cs-1.md` and `ms-1.md`. No question was raised for Bob.

## Notices

Closed by this pull request: `ndjebgje8`, `nek537473`, `nrnjhygqn` (it asks nothing of `intake/capture`, since `intake/review` keeps the reason), `nsqcq09ne`, `ndh0dt9nk`.

Landed past:

- `n40ecwjhq` (`slice/following`): above.
- `nae866m3v` (`slice/registers`): a row newly gone tells the files of rows gone before once more. claude/w9-registers replaces that code whole.
- `nfbztdag1`: the clock that many packages' tests keep, to be mended for all at once. This branch doesn't touch it.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
