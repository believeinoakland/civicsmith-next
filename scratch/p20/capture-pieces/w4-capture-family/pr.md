Wave 4 of the splits (harvest map §6 items 525, 528, 529, 530 and 593; `docs/engineering/slices/splits/ORDER.md`). What is still owed, and to whom, is on `docs/engineering/slices/port/owed/w4-capture-family.md`.

## What it does

The old `intake/capture` is gone. Four packages, each written anew from its contract, stand in its place, and `app/plane` starts them after `intake/captured-files`:

- `intake/capture` files a document as evidence by one act, whichever route brought it, and states of it how, when and by whom each copy arrived, its grade, how its source stands, whom it is limited to and who holds it. It alone writes documents to the record. It cuts back a paid result's address and removes a document.
- `intake/gathering` brings documents in: an address captured there and then, requests that wait, a page's parts and rendering, uploads, imports, pulls, registers' files, and files cut out of an archive.
- `intake/review` reads a held copy over: digests, the page as it looked, links with their verdicts; it lists what is held, sets aside, releases, retires, and keeps what members say of a document.
- `intake/withholding` limits, opens and hands on, redacts, removes, and cuts a paid address in every place that kept it.

What rests on them is in step: `edge/words` has a vocabulary for each; `intake/file-safety` takes `keeping`; `slice/operations`, `inquiry`, `find`, `following`, `registers`, `restore`, `ui/document`, `ui/find` and `ui/intake` take each item from the package that has it.

Contract sizes: capture 89,925 bytes, gathering 83,097, review 66,663, withholding 63,190.

## How it was checked

- Each piece was checked blind, and its mends again; then the whole was, with seven findings and two asides, all mended. Not read by a second checker: the mends made while landing, listed next.
- Landing it over today's `main` showed three faults, each mended:
  - Every look `intake/gathering` gave the log stood at the internet's level. By `arfq6z` a capture, and an attempt at an address something is held from, is a look among the documents. A step that had looked there in vain was never told of the later find (`txwjk4`). That a document limited to projects doesn't count as held has no test.
  - A file of an imported case that one member had fetched and another's edition files was refused for good. It is filed, and its receipt says who had it.
  - A reason that is a paid address and nothing more stayed whole after a cut where the record or a row of `intake/capture` keeps it for good (`pv4be6`): of a weighing, a release, a retirement, a match, or for limiting, opening, handing on or removing a document. Such a reason may not begin with a web address any more (`words_malformed`).
- `pnpm check` passed over the last code of `kernel/provenance`, the four, `edge/words`, `app/plane`, `substrate/entities` and `slice/operations`, `registers`, `following` and `import`. `intake/file-safety`, `slice/contradiction`, `docket`, `inquiry`, `case-drafts` and `ui/subjects` passed before the last mends, and `slice/steps` after the first two of them. `pnpm typecheck` passed whole.
- Left to `ci`: the rest.

## Contract changes, and who must act

Stated for each package under "Must act" on the page: nobody. Every user on `main` is changed here. New items: `isObservationSound` and `beginsWithAddress` of `kernel/provenance`. `approveRedaction` has `document_unknown`. Comments alone: `kernel/passages`, `slice/publication`, `intake/file-safety`, and 13 packages of `substrate`, two of which now name `kernel/passages` for what moved there.

## Harvest map §6, a new item (number from the coordinator)

> **`intake/capture` is four packages in code, `intake/capture`, `intake/gathering`, `intake/review` and `intake/withholding`, each written anew from its contract** (25 December 2026, decided by the sessions that built them, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). (1) A letter, what still holds removed bytes, and which links are a site's furniture are worked out at each reading. *Tradeoff:* more is read, and nothing goes stale. (2) Stops of our own count apart from a source's failures, and are told as ours. (3) What is judged of a link is told to every reader of its page, so it weighs only what all may see. *Tradeoff:* who sees more gets no better verdict. (4) A reason that no cut can reach may not begin with a web address. *Tradeoff:* a member whose reason does is asked to say why first. (5) An attempt at an address counts as a look among the documents only where something open to the team is held from it. (6) A redacted copy keeps no name of its own. *Tradeoff:* a search by name finds none. (7) *Reading:* what was made in person isn't "given". (8) *Reading:* a call that sees a document and none of its receipts reads grade C and nobody named. (9) *Reading:* opening and approving are never undone and don't ask the password (item 462). (10) An archive's own address is always asked for whole. *Tradeoff:* a second fetch of a copy that is held.

Further decisions, technical: a file is taken up where it broke off only by a strong tag; a run's file that can't be filed within its day runs out with it; a member's own check that takes up a waiting request starts its count of failures afresh, so it may wait an hour again where it would have waited a day; a place in public names a document of an edition by its path, since that document is destroyed alone (item 606); a page's part its source refused isn't asked for again by itself; opening and handing on judge every document as it stood, then write once.

## Known faults

None.

## Left open

- Asked of Bob, and nothing waits for it: whether a member may take back a mistaken match (`qymjc1j19`); whether a signed account that is a paid address and nothing more stays whole (`qy0j95h3k`; it does until he answers; it tells him too that a match's reason is cut, where it is now refused as it is given); whether words that may name a giver travel locked (`qs50tj6m6`; they stay behind until then); and `qm0f8pp6d` and `qny0exanm`, on what is removed for good.
- `documentStanding` could tell what a member said of a batch. It is kept and exported.
- Until a package offers the reader of runs, `intake/gathering` refuses every request of a run. Until `slice/publication` offers `publishedPlaces`, `app/plane` makes that reader (`src/published.ts`).
- `ui/document` and `ui/find` don't show `documentStanding` yet.

## Questions for Bob

None new.

## Notices met: close these with this pull request

Each was read by the unit that met it, and those of `kernel/record` and `substrate` as this landed.

- `intake/capture`: nee07ts06 n9n5sk9q0 njh20b4hs nsrappgfp n37hemscx n881bme8q n08atcwr5 n16sk35x1 n25pk42h3 nbdg78tnw newcerc1j nn8bgz41h ntrkq2gwa nvqj8gnc4 nvrs040ge nxgkhyfaz nk12mkxt0 n8psfhbz8 nc86kyx0k nv22nhc78
- `intake/gathering`: n5vv9hhyn nv2rxb2e6 nfzqbqfc9 n262pyq6z ng9zeqdb3 nm0zap4xj n2f81q1h1
- `intake/review`: n0p1h86ra nvqsn9tdr nqc6qbts6 n3e0y2cwa
- `intake/withholding`: neq1dy5wh nz76n9gkq nqhxxws2v n0fq2eh69
- `kernel/record`: n41zqmz2g. No reason of a match can be the address any more, so nothing has to be cut from an edge.
- `substrate/ties` nawcfdas3 and `substrate/entities` nhy9rb4np: the comments name `kernel/passages`.
- `kernel/record` n8texng9k, and ncx1xtv84 on `intake/capture` and nvynpzftz on `intake/review` (`cutEdgeNotes`): of the words these name, those that a captured document can have are reasons that may no longer begin with an address, so there is none to cut. `cutEdgeNotes` has no caller, and claude/fc-match-reasons isn't needed for this.

## Notices this lands past

By item 533. By the entry, item or change that each names, and by the report's first lines, none bears on what the branch changes. Not each was read to its end.

- `intake/capture` (the clock that the tests' worlds keep; open until its last copy is gone): nfbztdag1
- `found/formats` (how it reads a spreadsheet; the branch only rests on it): nse0zh31b nzqtje306
- `intake/acquisition` (its text is written anew in wave 6; the branch changes a tests' world there): ndm92jdry nr3kac6vw nnht6tt7j n0zwtcdgs n16wwxr31 n1n934d00 n1vx0023r n3cx6qkb4 n3fb9sseh n5k92fahz n736zarn5 n7zyr13hm n9k6705yy na52qc09t ngg835nez nh24jx2ad nh6w8rn87 njvvn30w9 nkcfmkmbt nnhw9c918 nqekvn6rt nt0sv4cvt nt7g2rpeq nvye54je8 nw7cv1jk9 nyt1p95n2 nz97qgqbb nzg5cefm2 n3k6yxaec
- `kernel/provenance` (the two kinds of a team's copy, a job of wave 5; the branch adds three readers of words and changes no table or export): n317q9hgw nc81j0dzq nzc2vycb5
- `slice/case-drafts` (written anew in wave 9; only its tests' world changes): ndgrh5hw6 np65r1p8t ny036h6wr nhaf189te n85qy7cwj n4wt9zenx nk27zmq85 nbqknprqm
- `slice/content` (`coverDocument`, mended as wave 7 moves it; only a test changes): nnvqx8dy3
- `slice/contradiction` (its family's jobs; only its declaration and its tests' world change): n0febwv3y np4yqcjs2 nvjy63jwf n8r6sp0a0 n2atpcpzj
- `slice/docket` (written anew in wave 10; only its tests' world changes): n0hpsbvde n94a77hjq nyfgf1s8y ng4reptpa nc2c5ew9c nw64wzkr0 ng4vytzhb n74nm8zmk nrfdfpwrn n5e0wt0r1 naw8jef0m ng6t9m0y6 nv5nq3h98 n5cqa3wqb nab5ntm9r ne7b6y98g nj9dh2yzk nmkxs8sep nc11kfe82 ngn8kckds nk6kedcxf ntsgh90b4 nvctm8q8h n6qvcnjc7
- `slice/following` (its family's jobs of wave 8; only a test changes): n115fsra4 n78qx3m7p nakhwgshs nvxazjeqv npsqh258p n4xy4nd6h nm7bt8c7x
- `slice/import` (its own contract job; only its tests' world changes): npf3wx2xw nwyam7e8z nz2svs4qt nmee9kmve
- `slice/inquiry` (its family's jobs of wave 8; the branch changes one line, on a leg out of use): nwzbapbnm nwn652cc4 n0x4kyta4 nsebscrpg nh6bnf90p nc31fb0qs nb2csc3hn nv84d3xgn nhcsqv9qm n67v3w6ae npgfr9p8z np5jffa8d
- `slice/operations` (wave 7 divides it; the branch changes what a look met, and none of these is on that): n5ae0wmy8 npecr7ev7 nka9vbk56 nhdkf31v4 naj2pg6qt nr2m970fa
- `slice/publication` (wave 5 moves it; a comment changes here): nsge677kq n66wnxbqy n8a83rg7f nmywcqzx0 n2vk7fsz0 n3vg8j359 n4v0831jb njm2e91yz npwfm597n n7h0qgxn4
- `slice/registers` (wave 9 writes it anew; the branch changes two refusals): n5xgxk5p4 neef2n7at new10q472 nrn5g6s3d n2363re3q nz270fskv n1h7danhm nxtynbw0y ndq3mkvfv ne3tezdp4
- `slice/restore` (the two kinds of a copy, wave 5): n049b2t3n neqnpx95g nrm72yf4t n6c5b8h02
- `slice/steps` (the export classes, wave 5; only its declaration and tests' world change): nddaazns5
- `substrate/contracts` (the export classes; a comment changes here): n3wpvzfjv
- `substrate/entities` (the export classes, sorting names and streets; comments change here): n26a2j5n5 nkrc3rtv2 nxztk9rnq
- `substrate/obligations` (mended by claude/fc-overdue-ahead; a comment changes here): nptfga6r6
- `substrate/time` (how fast events are found; a comment changes here): n49dy1pnm
- `ui/subjects` (screens for datasets and analysis; only a test and a declaration change): n6g23efsd nk0p4bban nfw42yhya
- `slice/public-read` (court orders and deletions): njxj772mg nacj7yq2f
- `found/jurisdictions` (streets in lists): nkm9b30wj
- `intake/sources` (how a source's part travels): n4hm1vaqs
- `slice/export` (the two kinds of a team's copy): n3f7kadte ng9whkjat nmdz5sztv
- `slice/looks` (a name whose document went is mended by 403 (`njkw330j4`), and a register's bringing in as a reason; no promise of the four rests on either): njkw330j4 npn44n0kg
- `slice/network` (court orders): nhznt452y
- `substrate/datasets` (an interval's rounding): nxshjf5ht
- `slice/case-facts` (streets in lists, and which acts of an escalation are public): njmxs004w nce1g47p3
- `slice/case-document` (court orders and deletions): nacsc5zn1 npm2gc6pc
- `kernel/record-declared` (what a hold covers): n2jkf3f68
- `found/recognisers` (streets in lists): nb0khfxcs
- `tool/case-checker` (a whole edition's deletion): nq2hqr0zk
- `found/reading` (which engine read a page): nwb4c9mzn n71k0pxpy
- `slice/action` (its own acts): nrc1mh7ag nneeqyyyj
- `slice/case-judging` (streets in lists): ntq7z3j2m
- `slice/filings` (no code yet): nycr84pmv nn26qb5gn nd769mwqm npkrne1nr n4n4mt5xs nb42zqkk4 nhhkz177h
- `slice/projects` (its own family): njmekaycm ndqwb1yt1
- `found/readers-civic` (streets in lists): nkbysawzf

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
