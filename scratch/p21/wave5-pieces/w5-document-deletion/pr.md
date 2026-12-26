One unit of wave 5 of the splits (harvest map §6 items 525, 528, 529, 532, 556 and 606; `docs/engineering/slices/splits/ORDER.md`), the second landing of the published record's two pieces. It builds item 606. What is owed stands in `docs/engineering/slices/port/owed/w5-document-deletion.md`.

## What it does

- **A document of a published case is destroyed alone**, by the signed entry `document_deletion`, for one edition or for every one through the newest, because a court order says so or because the document is unlawful to possess. The edition, its text, conclusions, manifest and that document's fingerprint stay.
- **Every form of it goes**: its original, its copy, its text, what Civicsmith made from it for a calculation, and its place in each archive, which is written again without it. An archive that is itself a document of the edition goes with its text and has its own stamp.
- **A whole edition is deleted only for an order that names it whole.**
- **`slice/docket`** tells the owner first what goes, what stays elsewhere (plain, as a copy, as the same bytes, in an archive) and that the edition can never again be checked whole. An archive the record learns of later is told of at the next firing, and can be destroyed by its digest.
- **`slice/public-read` and `ui/published`** show the edition as it was, with a stamp that names the document and the ground, and in the document's place a note and the way to the entry. `edge/words` has the words.

## How it was checked

- `pnpm check` passed whole on `slice/public-docket`, `slice/publication`, `slice/docket` and `ui/published` after the last change, and on `slice/public-read`, `slice/import`, `slice/restore` and `edge/words` before it. All packages type-check.
- Two checkers who wrote none of it read it. What they found is mended with a test, but for one finding, rejected: that another document of the same edition with the very same words loses its text file. By the contract that file is the destroyed document's own, and one file can't be both gone and served; the other document keeps its original.
- Main was merged in twice, the second time for a conflict with 684. Since 676 the record names an archive by its document and gives the nearest alone, so the look for an archive learned of since now goes to any depth, with a case added; `tools/world-docket` gives the docket's cases that reader. After it `pnpm check` passed whole on `slice/public-docket`, `slice/publication`, `slice/docket`, `slice/public-read`, `slice/import`, `edge/words` and `ui/published`, all packages type-check, and Biome and `canon package-keys --check` are clean.

## Contract changes, and who must act

- `slice/public-docket` `EntryBody`, `DocketEntry`, `Stamp`, `DeletionGround` -> `slice/import`: read `document_deletion` as a move that leaves the edition standing, and tell whoever would build on it. Until then it lists one on a watched docket as an entry it can't read.
- `slice/public-docket` `DeletionGround`, `Stamp` -> `slice/case-document`: in `PreviousEdition` the ground `unlawful_to_hold` no longer arises for a deleted edition.
- `slice/public-docket` `EntryBody` -> `tool/case-checker`: a case file that lacks a destroyed document is `file_missing`, and its words are to send the reader to the docket.
- Everything else of `slice/public-docket`, `slice/publication`, `slice/docket` and `slice/public-read` -> none: users are brought into step here, or meet nothing new. `sameDocuments` is new, and `slice/docket` alone uses it.

## Technical decisions, for harvest map §6

> **A document of a published case is destroyed alone, in code** (25 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). It builds item 606. (1) What goes is told by digest within an edition. *Tradeoff:* another document there with the very same words loses its text file, not its original; a text without a word is no document's, so scans aren't touched. (2) *Reading*, asked as `qpqcgvm6k`: what was made from the document for a calculation goes too. *Tradeoff:* that calculation can't be worked out again. (3) What was taken is kept in `taken`, only added to and exported. *Tradeoff:* some rows repeat the entry. (4) No archive of an edition is written while a document of it is being destroyed. *Tradeoff:* the archives wait as long as the store fails. (5) One entry takes the claims of all its editions at once, or waits. (6) A page's stamp and note say which document went, and it lists no paths of deleted files. (7) Once something was so removed, `docket-late` looks at every firing for archives learned of since. *Tradeoff:* a few reads for each removal, each time, and to name such an archive the record is asked about every published document's bytes.

## Left open

- For Bob: `qpqcgvm6k`, on what was made from a destroyed document (built as recommended). `q9v5vr4zg` (words in the edition's own text: withheld by an order and nothing more) and `qd8st048v` (who else is told: nobody new) stand open.
- `w5-removed-shown`, the next unit: `why`, `removedFrom` and `response_withdrawn`, and that a case whose numbers aren't sure says so on its pages.
- No screen asks for a deletion yet; `slice/docket-signing` is wave 10's.
- `slice/public-docket`'s contract is 93,022 bytes, past the 90,000 its paper kept to and under 100 KB.
- For the canon, by the architecture role: `399deg` is built and can go; of `wp95fe`'s three things the first is built for a document deleted, and not yet for one an order withholds.
- Known faults: none.

## Notices

Closed by this pull request: `n7h0qgxn4`, `njm2e91yz`, `n4v0831jb`, `npwfm597n`, `n6qvcnjc7`, `nk6kedcxf`, `ngn8kckds`, `ntsgh90b4`, `nc11kfe82`, `nvctm8q8h`, `nacj7yq2f`, `naqx7sfjv`.

Passed by, each for the reason given:
- `n2vk7fsz0`, `n3vg8j359`, `npjqhxfv2`, `njxj772mg`, `n91sf3k3j`: the note on what an order removed, and telling whoever would build on it; `w5-removed-shown`.
- `nw7mkjnss` (what `wp95fe` still says is unbuilt) and `njctvzff1` (numbers that aren't sure): `w5-removed-shown` and `slice/docket-signing`.
- `nwyam7e8z`, `nz2svs4qt`, `nmee9kmve` (`slice/import`), `npm2gc6pc`, `nacsc5zn1` (`slice/case-document`), `nq2hqr0zk` (`tool/case-checker`), `nhznt452y`: importers and readers of the same rulings; their own jobs. Only a test of `slice/import` changes here.
- `slice/docket`'s others (`n0hpsbvde`, `n94a77hjq`, `nyfgf1s8y`, `ng4reptpa`, `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `n74nm8zmk`, `nrfdfpwrn`, `n5e0wt0r1`, `naw8jef0m`, `ng6t9m0y6`, `nv5nq3h98`, `n5cqa3wqb`, `nab5ntm9r`, `ne7b6y98g`, `nj9dh2yzk`, `nmkxs8sep`): wave 10, which writes it anew.
- `ncgp2ecx8`, `npf3wx2xw`, `n049b2t3n`, `neqnpx95g`, `nrm72yf4t`, `n6c5b8h02`: the kinds of a team's copy, which this doesn't touch.
- On packages that are only used, whose code and words don't change here, most of them named only because `edge/words` uses every package with codes: `found/formats` nzqtje306; `found/reading` nwb4c9mzn; `intake/acquisition` nr3kac6vw, nnht6tt7j, n0zwtcdgs, n1n934d00, n3cx6qkb4, n7zyr13hm, na52qc09t, njvvn30w9, nnhw9c918, nt0sv4cvt, nt7g2rpeq, nz97qgqbb, nzg5cefm2; `intake/review` n95s96ker; `kernel/provenance` nc81j0dzq, nzc2vycb5; `kernel/work` n2xa5vkyr; `slice/action` nrc1mh7ag, nneeqyyyj; `slice/case-drafts` ny036h6wr, nhaf189te, n4wt9zenx, nk27zmq85; `slice/case-facts` njmxs004w, nce1g47p3; `slice/case-judging` ntq7z3j2m; `slice/content` nnvqx8dy3; `slice/contradiction` n0febwv3y, np4yqcjs2, nvjy63jwf, n8r6sp0a0; `slice/export` n3f7kadte, ng9whkjat, nmdz5sztv; `slice/filings` nycr84pmv, nn26qb5gn, nd769mwqm, npkrne1nr, n4n4mt5xs, nb42zqkk4, nhhkz177h, n5vtqatjy; `slice/following` n115fsra4, n78qx3m7p, nakhwgshs, nvxazjeqv, npsqh258p, nm7bt8c7x; `slice/inquiry` nwzbapbnm, nwn652cc4, n0x4kyta4, nsebscrpg, nh6bnf90p, nc31fb0qs, nb2csc3hn, nv84d3xgn, nhcsqv9qm, n67v3w6ae, np5jffa8d; `slice/operations` n5ae0wmy8, npecr7ev7, nka9vbk56, nhdkf31v4, naj2pg6qt; `slice/registers` n5xgxk5p4, new10q472, nrn5g6s3d, n2363re3q, nz270fskv, n1h7danhm, nxtynbw0y, ndq3mkvfv; `substrate/datasets` nxshjf5ht; `substrate/entities` nxztk9rnq; `slice/projects` njmekaycm, ndqwb1yt1.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
