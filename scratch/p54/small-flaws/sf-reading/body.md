Mends two flaws of `found/reading` in one change of its contract, and what `intake/acquisition` did with the same failures.

## What it does

- **A page the PDF worker failed on is owed.** It was told as `undecoded`, which is settled, so an hour's outage of that worker cost the page for good. It is now `pdf-worker-failed`, owed to a later reading, with whatever text tier 1 gave of it standing meanwhile. This covers an encrypted document too, whose pages land as owed where the worker fails before anything was read.
- **What the same build would do again is settled:** a page that alone ends the worker at every try, a page over its bound, and the pages of a file the worker refuses (`over-worker-bound`, `document-unreadable`, `password-required`). The worker's code stands in the page's `refusal`.
- **A range the worker was ended on is asked for again in halves,** so one bad page costs no other its text.
- **`intake/acquisition` tells an ended worker from one that is out.** Any HTTP status counted as "ended". It now also asks the worker's version: only one that answers was ended; else the pages are owed. The same mistake is mended for the OCR worker and for pictures beside text.
- **A whole document read again never replaces better text** where a page now has less text and a `refusal` (`gaveLess`).
- **A model that was measured gives its letter:** a model's `ReadPart` carries `cap`, `measuredBy` and `calibration`, as an engine's does.
- The stored state's form is `reading-state/7`. `edge/words` has the sentence for the new code, and the papers of wave 6 (`intake-text.ts`, `intake-acquisition.ts`) say the same.

## How it was checked

- `pnpm check` passed on `found/reading` and `intake/acquisition` after the last code change, before main was merged in. New cases cover an outage, a worker ended on a range, a file refused, an encrypted document and a reread during an outage.
- Main was then merged in without a conflict. `edge/words`, the only package both sides changed, was checked again and passed. The rest is left to `ci`.
- The check's nine findings (V1 to V7, A1, A2) are mended, but for one part of V1, which was rejected: decision 4 below.
- The key lists match.
- The first run failed one acquisition test, "a word-processing table's cells are read from its paragraphs" (`document_not_in_use`). It passed in both later runs, and the cause isn't proven. Those tests keep their own clock, for which `nfbztdag1` is open.

## Contract changes, and who must act

`canon merged --dry-run` would raise no notice. Must act: none.

- `PageUnread`: `pdf-worker-failed` is new, and `worker-failed` is the OCR worker's alone. Its users, `intake/acquisition` and `edge/words`, are in step here.
- `ReadPart`: the model's three fields. No other package uses it.
- Comments alone: `answerStep`, `StepFailed`, `Classifiable`, `CalibrationStep`, `CalibrationAnswer`, `TranscriberAnswer`, `composeChain`.

## Technical decisions (text for a harvest map §6 item)

**A page a worker failed on is owed, and what the same build would do again is settled.** 25 December 2026, a session, under Bob's delegation (items 208 and 243); part of the plan of items 531 and 533. (1) The PDF worker's failure has a code of its own, `pdf-worker-failed`, not a wider `worker-failed`, so that a member reads which program failed; the cost is one more code and sentence. (2) A file the PDF worker refuses is settled, not owed; the cost is that a later build which could read it isn't promised by `owed`, though a member can ask for the whole document again. (3) A range is halved only where the worker was ended on it; the cost is that tier 1 reads the halves again, and finding the page takes several steps of up to three tries each. (4) A page with some text of its own that alone ends the worker counts as read, its undecoded marks standing. (5) `TranscriberAnswer` names one model for all its pages, as acquisition's paper does. (6) That a worker was ended is told by its still saying its version; the cost is one more call at each try that got an HTTP status and no answer. Reading, not Bob's word: cacyfj, which speaks of a team with no PDF worker, holds as well for one whose worker is broken.

## Left open

- A worker that says its version and yet has every read answered with an HTTP status is taken as ended by each page, tried three times, so those pages are settled. Nothing the worker gives tells that from pages which really end it. Judged by the contract this is no fault: `StepFailed` defines `ended` so, and `PageUnread` settles a page that alone ends the worker at every try. A member can ask for the whole document again, and better text held isn't replaced.
- Owed by others: none.

## Known faults

None.

## Questions for Bob

None.

## Notices met, to close with this pull request

- `nc94tqyb9` (`PageUnread`) and `ne0rqxjts` (`ReadPart`): mended here.
- `n98w20rpg` on `found/reading`, and `n3rkpvz5n` and `n1kzajw40` on `intake/acquisition` (r90enf and vvz646, reworded: until a floor is measured there is none): the code does so already, `CONFIDENCE_FLOOR` being `null`.

## Notices it lands past (item 533)

154 others stand on these packages or on what they use. Those on `intake/acquisition` were read whole and the others by what each says goes wrong or changed; none bears on what this branch changes. But for those on `intake/acquisition`, each is on a package only used from here: its own flaw or changed entry, and no file of that package is in this branch.

- `intake/acquisition`: ndm92jdry, nr3kac6vw, nnht6tt7j, n0zwtcdgs, n16wwxr31, n1n934d00, n1vx0023r, n3cx6qkb4, n3fb9sseh, n5k92fahz, n736zarn5, n7zyr13hm, n9k6705yy, na52qc09t, ngg835nez, nh24jx2ad, nh6w8rn87, njvvn30w9, nkcfmkmbt, nnhw9c918, nqekvn6rt, nt0sv4cvt, nt7g2rpeq, nvye54je8, nw7cv1jk9, nyt1p95n2, nz97qgqbb, nzg5cefm2, n3k6yxaec (wave 6 writes this package anew: its contract on paper takes up the reworded or relinked entries, telephone numbers, details of refusals, export classes and a roster's unread lines. None is on what a failed worker costs a page)
- `found/recognisers`: nb0khfxcs
- `found/text-chain`: n1v52gsta
- `found/jurisdictions`: nkm9b30wj
- `intake/capture`: nee07ts06, n9n5sk9q0, njh20b4hs, n37hemscx, n16sk35x1, nv22nhc78
- `slice/looks`: njkw330j4, npn44n0kg
- `found/readers-civic`: nkbysawzf
- `substrate/entities`: nxztk9rnq
- `kernel/provenance`: nc81j0dzq, nzc2vycb5, n64q7711z
- `fleet/browser`: nckq250j3
- `slice/public-read`: njxj772mg, nacj7yq2f
- `tool/case-checker`: nq2hqr0zk
- `found/calc`: nyx6sqxfa
- `intake/sources`: n4hm1vaqs
- `slice/action`: nrc1mh7ag, nneeqyyyj
- `slice/case-document`: nacsc5zn1, npm2gc6pc
- `slice/case-drafts`: ny036h6wr, nhaf189te, n4wt9zenx, nk27zmq85
- `slice/case-facts`: njmxs004w
- `slice/case-judging`: ntq7z3j2m
- `slice/content`: nnvqx8dy3
- `slice/contradiction`: n0febwv3y, np4yqcjs2, nvjy63jwf, n8r6sp0a0
- `slice/docket`: nc2c5ew9c, nw64wzkr0, ng4vytzhb, ne7b6y98g, nmkxs8sep, nc11kfe82, nk6kedcxf, n6qvcnjc7
- `slice/export`: n3f7kadte, ng9whkjat, nmdz5sztv
- `slice/filings`: nycr84pmv, nn26qb5gn, nd769mwqm, npkrne1nr, n4n4mt5xs, nb42zqkk4, nhhkz177h
- `slice/following`: n115fsra4, n78qx3m7p, nakhwgshs, nvxazjeqv, npsqh258p, n4s597928, n61cbh9n0, n79zcpkv1, ng2x76b13, nmbk0zfmj, nmmmxn7s4, nqy6zn6pr, ntcb6n2te, nz0dwfz22, nm7bt8c7x
- `slice/import`: nwyam7e8z, nbxkpj8c5, nbzw8jef0, nqj33snp2, ns2nfv5j7, ntqw7s2px, nwvbmjxgc
- `slice/inquiry`: nwzbapbnm, nwn652cc4, nmrthqe10, n0x4kyta4, nsebscrpg, nh6bnf90p, nc31fb0qs, nb2csc3hn, nv84d3xgn, nhcsqv9qm, n67v3w6ae
- `slice/network`: nhznt452y
- `slice/operations`: n5ae0wmy8, npecr7ev7, nka9vbk56, nhdkf31v4, naj2pg6qt, nmf4hxn43, nmwjpwrxa
- `slice/publication`: nsge677kq, n66wnxbqy, n8a83rg7f, n2vk7fsz0, n4v0831jb, njm2e91yz, n7h0qgxn4
- `slice/registers`: n5xgxk5p4, neef2n7at, new10q472, nrn5g6s3d, n2363re3q, nz270fskv, n1h7danhm, nxtynbw0y, nnzb0y2g2, ndq3mkvfv, n86xc76wj, nvh6jw4jr
- `slice/restore`: n049b2t3n, neqnpx95g
- `substrate/analysis`: ndr821k2t, n6a7ev269, n72b7t8zg, n89fb96g0, na2d546sp, nknvvhfdr, nzw153r66, n1wwcd62w

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
