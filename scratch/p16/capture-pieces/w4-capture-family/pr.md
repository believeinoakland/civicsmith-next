Wave 4 of the splits (harvest map §6 items 525, 528, 529, 530 and 593; `docs/engineering/slices/splits/ORDER.md`). What is still owed, and to whom, is on `docs/engineering/slices/port/owed/w4-capture-family.md`.

## What it does

The old `intake/capture` is gone. Four packages, each written anew from its contract, stand in its place, and `app/plane` starts them after `intake/captured-files`:

- `intake/capture` files a document as evidence by one act, whichever route brought it, and states of it how, when and by whom each copy arrived, its grade, how its source stands, whom it is limited to and who holds it. It alone writes documents to the record. It cuts back a paid result's address and removes a document.
- `intake/gathering` brings documents in: an address captured there and then, requests that wait, a page's parts and rendering, uploads, imports, pulls, registers' files, and files cut out of an archive.
- `intake/review` reads a held copy over: digests, the page as it looked, links with their verdicts; it lists what is held, sets aside, releases, retires, and keeps what members say of a document.
- `intake/withholding` limits, opens and hands on, redacts, removes, and cuts a paid address in every place that kept it.

What rests on them is in step: `edge/words` has a vocabulary for each; `intake/file-safety` takes `keeping`; `slice/operations`, `inquiry`, `find`, `following`, `registers`, `restore`, `ui/document`, `ui/find` and `ui/intake` take each item from the package that has it.

Contract sizes: capture 89,925 bytes, gathering GSIZE, review RSIZE, withholding WSIZE.

## How it was checked

- Each piece was checked blind, and its mends again; then the whole was, with seven findings and two asides, all mended. Not read by a second checker: the mends made while landing, listed next.
- Landing it over today's `main` showed three faults, each mended:
  - Every look `intake/gathering` gave the log stood at the internet's level. By `arfq6z` a capture, and an attempt at an address something is held from, is a look among the documents. A step that had looked there in vain was never told of the later find (`txwjk4`). That a document limited to projects doesn't count as held has no test.
  - A file of an imported case that one member had fetched and another's edition files was refused for good. It is filed, and its receipt says who had it.
  - A reason that is a paid address and nothing more stayed whole after a cut where the record or a row of `intake/capture` keeps it for good (`pv4be6`): of a weighing, a release, a retirement, a match, or for limiting, opening, handing on or removing a document. Such a reason may not begin with a web address any more (`words_malformed`).
- `pnpm check` passed over the last code of CHECKED.
- Left to `ci`: the rest.

## Contract changes, and who must act

Stated for each package under "Must act" on the page: nobody. Every user on `main` is changed here. New items: `isObservationSound` and `beginsWithAddress` of `kernel/provenance`. `approveRedaction` has `document_unknown`. Comments alone: `kernel/passages`, `slice/publication`, `intake/file-safety`, and 13 packages of `substrate`, two of which now name `kernel/passages` for what moved there.

## Harvest map §6, a new item (number from the coordinator)

> **`intake/capture` is four packages in code, `intake/capture`, `intake/gathering`, `intake/review` and `intake/withholding`, each written anew from its contract** (25 December 2026, decided by the sessions that built them, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). (1) A letter, what still holds removed bytes, and which links are a site's furniture are worked out at each reading. *Tradeoff:* more is read, and nothing goes stale. (2) Stops of our own count apart from a source's failures, and are told as ours. (3) What is judged of a link is told to every reader of its page, so it weighs only what all may see. *Tradeoff:* who sees more gets no better verdict. (4) A reason that no cut can reach may not begin with a web address. *Tradeoff:* a member whose reason does is asked to say why first. (5) An attempt at an address counts as a look among the documents only where something open to the team is held from it. (6) A redacted copy keeps no name of its own. *Tradeoff:* a search by name finds none. (7) *Reading:* what was made in person isn't "given". (8) *Reading:* a call that sees a document and none of its receipts reads grade C and nobody named. (9) *Reading:* opening and approving are never undone and don't ask the password (item 462). (10) An archive's own address is always asked for whole. *Tradeoff:* a second fetch of a copy that is held.

Further decisions, technical: a file is taken up where it broke off only by a strong tag; a run's file that can't be filed within its day runs out with it; a member's own check that takes up a waiting request starts its count of failures afresh, so it may wait an hour again where it would have waited a day; a place in public names a document of an edition by its path, since that document is destroyed alone (item 606); a page's part its source refused isn't asked for again by itself; opening and handing on judge every document as it stood, then write once.

## Known faults

None.

## Left open

- Asked of Bob, and nothing waits for it: whether a member may take back a mistaken match (`qymjc1j19`); whether a signed account that is a paid address and nothing more stays whole (`qy0j95h3k`; it does until he answers); whether words that may name a giver travel locked (`qs50tj6m6`; they stay behind until then); and `qm0f8pp6d` and `qny0exanm`, on what is removed for good.
- `documentStanding` could tell what a member said of a batch. It is kept and exported.
- Until a package offers the reader of runs, `intake/gathering` refuses every request of a run. Until `slice/publication` offers `publishedPlaces`, `app/plane` makes that reader (`src/published.ts`).
- One reviewer's screen, `ui/document`, doesn't show `documentStanding` yet.

## Questions for Bob

None new.

## Notices met: close these with this pull request

Each was read.

- `intake/capture`: nee07ts06 n9n5sk9q0 njh20b4hs nsrappgfp n37hemscx n881bme8q n08atcwr5 n16sk35x1 n25pk42h3 nbdg78tnw newcerc1j nn8bgz41h ntrkq2gwa nvqj8gnc4 nvrs040ge nxgkhyfaz nk12mkxt0 n8psfhbz8 nc86kyx0k nv22nhc78
- `intake/gathering`: n5vv9hhyn nv2rxb2e6 nfzqbqfc9 n262pyq6z ng9zeqdb3 nm0zap4xj n2f81q1h1
- `intake/review`: n0p1h86ra nvqsn9tdr nqc6qbts6 n3e0y2cwa
- `intake/withholding`: neq1dy5wh nz76n9gkq nqhxxws2v n0fq2eh69
- `kernel/record`: n41zqmz2g. No reason of a match can be the address any more, so nothing has to be cut from an edge.
- `substrate/ties` nawcfdas3 and `substrate/entities` nhy9rb4np: the comments name `kernel/passages`.
MUSTACT
## Notices this lands past

LEFT

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
