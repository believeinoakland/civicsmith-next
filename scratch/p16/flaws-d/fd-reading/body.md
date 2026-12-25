Meets the flaw notices `nwb4c9mzn`, `n71k0pxpy` and `n8ktw71e9`. A page that gave no text didn't say who had been asked for it; what a PDF holds beside its text was read and then lost; and of a PDF read in ranges only the first range's page boxes were kept.

## What it does

- **Who was asked for a page.** `PageRecord.triedBy` of `found/reading` names, in order, who was asked for the page and answered, whether or not they gave text; `null` where nobody was reached. A page asked for again in vain, whose earlier reading stands, comes in `ReadingPiece.stood` with the same. A refusal of the OCR worker carries its `build` and `engine`.
- **What a PDF holds beside its text.** Its links, the files attached to it, its active parts and its properties come as `ReadingPiece.structure`, each once and however many they are. The `end` comes once every page was reached, before any picture is read, and names in `unestablished` the lists that say nothing of the document whole.
- **`found/formats-pdf`** gives the active parts with a range (`PdfRangeReading.active`), and the author and dates. It notes a property that can't be given (`property-undecodable`; `title-undecodable` covers more) and links named and not found (`links-unread`). An annotation whose `/Subtype` is given by reference is no longer dropped.
- **Page boxes** of every range are kept, a page keeping the first told of it.
- `intake/acquisition` as it is on main is brought into step.

## How it was checked

- `pnpm check` of `found/reading`, `found/formats-pdf`, `intake/acquisition` and `edge/words` passed after the last change (158 tasks). main was then merged in without conflict; of these four it had changed `edge/words` alone, whose check passed again (156 tasks). The rest is left to `ci`.
- New tests: links and active parts past one piece, with a range halved and with a rest that can't be read again; links named and not found; an unreachable page's `triedBy`; an author and a date that can't be given.
- Tried by hand: 60,000 links, and 66,000 active parts with 2 links, are all given, each once. That the boxes of later ranges are kept was tried by a script, and has no test of its own.
- An existing test of `found/formats-pdf` said that `/Title 12`, `/Title /Name` and a dangling `/Title` make no note. They now stand among the titles that do, as the contract promises (`8ghvb1`).
- `canon package-keys --check` is clean after the merge.

## Contract changes, and who must act

`canon merged --dry-run` raises four notices and no other.

- `found/reading` `PageRecord`, `ReadingPiece`, `PictureRead`. Must act: `intake/text`, which takes `triedBy` and `stood` into `ReadingPast.producers`, and lands a PDF's `structure` as any document's.
- `found/reading` `OcrWorkerRefused`, `PagesAnswer`. Must act: `intake/acquisition` as it is written anew in wave 6: it passes on `build` and `engine`, no longer lands `range.links` itself, gives `active: null` with a page read from a file of its own, and answers a `pages` step for pages whose text it has landed. The one on main is in step here.
- `found/reading` `StructureRead`, `ReadLink`, `ReadActive`, `PageStood` (what those are made of), and the comments of `ReadingState` and `stateJson`. Must act: none.
- `found/formats-pdf` `PdfRangeReading`, `PdfMetadata`, `Note`, and the comment of `PdfReading`. Must act: none.

The whole of it is in `docs/engineering/slices/port/owed/fd-reading.md`.

## Technical decisions (text for a harvest map §6 item)

**A page says who was asked for it, and a PDF's links, active parts and properties come with its reading.** 25 December 2026, decided by the session (technical; from the flaw notices `nwb4c9mzn`, `n71k0pxpy`, `n8ktw71e9`). (1) The lists keep `found/formats`' shapes, but a PDF's unresolved link and its active parts keep the PDF reader's own codes, since the office codes would say false things. Tradeoff: two more types. (2) `unestablished` may also say `named` and `envelope`. (3) `links` is there where a page wasn't opened or the reader notes a loss, though the others are given; `active` where the whole wasn't looked through to its end. Tradeoff: one damaged page makes "looked for" false of the document. (4) `images` always is: pictures stand on the pages' records. (5) `triedBy` leaves out one that failed, wasn't believed or refused the file whole. *Reading* of `s4czbj`: a re-read names only whom it asked. (6) What one piece has no room for is read again from the file, not held in the state (`8gthb9`). Tradeoff: past 4,096 links and active parts in a range, one more reading of its pages for each further piece; 60,000 links took 37 s over 15 stored steps. (7) An active part is told by its object's number and key; a Launch's target isn't carried, and encryption is no active part. (8) The state's form is `reading-state/8`: a reading in progress under the earlier form begins again. (9) Active parts are examined once per opened file. Tradeoff: `fleet/pdf-worker` pays for it too, unused, when it reads a first page.

## Left open

- What `intake/text` and the new `intake/acquisition` owe, as above.

Known faults: none. Questions for Bob: none.

## Notices

- Met here: `nwb4c9mzn`, `n71k0pxpy`, `n8ktw71e9`. Closed by this too: `nt0e6qjf4` (hidden parts of a workbook in the envelope), which asks nothing of `found/reading`'s code: its `structure` hands the envelope on as `found/formats` gives it. What it asks of `intake/text` stands in that package's own notice, `n4xkf0tr7`.
- Landed past, on `intake/acquisition`, of which this branch touches only how a range and a refusal of the OCR worker are passed on and landed:
  - `n0zwtcdgs`, `n16wwxr31`, `n1n934d00`, `n1vx0023r`, `n3cx6qkb4`, `n3fb9sseh`, `n5k92fahz`, `n736zarn5`, `n7zyr13hm`, `n9k6705yy`, `na52qc09t`, `ngg835nez`, `nh24jx2ad`, `nh6w8rn87`, `njvvn30w9`, `nkcfmkmbt`, `nnhw9c918`, `nqekvn6rt`, `nt0sv4cvt`, `nt7g2rpeq`, `nvye54je8`, `nw7cv1jk9`, `nyt1p95n2`, `nz97qgqbb`, `nzg5cefm2`: entries whose text or links changed as the family is split (items 529 and 620); they are for the package as it is written anew in wave 6.
  - `ndm92jdry`: which tables an export carries. `nr3kac6vw`: telephone numbers in what a document names. `nnht6tt7j`: the details of refusals of its ops. `n3k6yxaec`: the unread lines of rosters and charts.
- Landed past, on packages that `edge/words` or `intake/acquisition` only use, or that use them. This branch changes none of them, nor anything these notices speak of; in `edge/words` it changes one list in a test:
  - `found/recognisers`: `nb0khfxcs`
  - `found/text-chain`: `n1v52gsta`
  - `tool/case-checker`: `nq2hqr0zk`
  - `intake/review`: `n95s96ker`
  - `intake/source-parts`: `nbewfkkmk`
  - `kernel/provenance`: `nc81j0dzq`, `nzc2vycb5`
  - `slice/action`: `nrc1mh7ag`, `nneeqyyyj`
  - `slice/case-document`: `nacsc5zn1`, `npm2gc6pc`
  - `slice/case-drafts`: `ny036h6wr`, `nhaf189te`, `n4wt9zenx`, `nk27zmq85`
  - `slice/case-facts`: `njmxs004w`, `nce1g47p3`
  - `slice/case-judging`: `ntq7z3j2m`
  - `slice/content`: `nnvqx8dy3`
  - `slice/contradiction`: `n0febwv3y`, `np4yqcjs2`, `nvjy63jwf`, `n8r6sp0a0`
  - `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`
  - `slice/export`: `n3f7kadte`, `ng9whkjat`, `nmdz5sztv`
  - `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`
  - `slice/following`: `n115fsra4`, `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `nm7bt8c7x`
  - `slice/import`: `nwyam7e8z`
  - `slice/inquiry`: `nwzbapbnm`, `nwn652cc4`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `np5jffa8d`
  - `slice/network`: `nhznt452y`
  - `slice/operations`: `n5ae0wmy8`, `npecr7ev7`, `nka9vbk56`, `nhdkf31v4`, `naj2pg6qt`
  - `slice/registers`: `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`
  - `slice/restore`: `n049b2t3n`, `neqnpx95g`
  - `substrate/analysis`: `n0p5n3k54`
  - `substrate/datasets`: `nxshjf5ht`
  - `substrate/entities`: `nxztk9rnq`
  - `slice/projects`: `njmekaycm`, `ndqwb1yt1`
  - `found/readers-civic`: `nkbysawzf`

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
