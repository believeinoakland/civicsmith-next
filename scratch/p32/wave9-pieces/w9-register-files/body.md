Wave 9 of the splits (harvest map §6 items 525, 528, 529 and 646; `docs/engineering/slices/splits/ORDER.md`). What is still owed, and to whom, is on `docs/engineering/slices/port/owed/w9-register-files.md`.

## What it does

- **`found/register-files`** is new, written from its contract on paper (604), which is now its `contract.ts` (23 KB). It opens a public register's file, unpacks ZIP and gzip as they pass, tells its encoding and form, and parts it into rows from any place in it: delimited text, JSON, or a sheet. It takes telephone numbers and street addresses out of the rows, keeping of an address only its town, postal code, neighborhood and district. It holds no table, clock or sight. The earlier `slice/registers` was not opened for it.
- **`found/row-changes`** asks its `partText` where a record and a field end, so one place says so. Its contract hasn't changed.
- **`edge/words`** names the package as a dependency, and says in `test/unmet-types.ts` why no member meets its codes yet.

`slice/registers` and `slice/register-imports` use it once they are written; until then only `found/row-changes` does.

## How it was checked

- A blind reading made ten findings and three asides. Nine findings are mended and tested where code could show them; one is settled in the contract's words (where a place stands). Of its examples one was rejected: a column headed `Home Address Zip` holds a postal code, and no street. The mends weren't read by a second checker.
- Beside the tests, by scripts not kept: some 390,000 small random files read as before the mends, and 185,000 texts, with the bound on a record set to 25 characters, read alike wherever they were cut. This showed three more faults, all mended.
- `pnpm check` of the three packages passed (153 tasks). After `main` was merged in, without a conflict, `edge/words`, the only package both sides changed, passed again. The key lists are current.
- Left to `ci`: the rest.

## Contract changes, and who must act

`canon merged --dry-run`: the merge would raise no contract notice. **Must act:** `found/register-files` * -> none: nobody uses it yet but `found/row-changes`, which this brings into step.

What differs from the paper:

- `ReadFrom` has a brand of its own, `readStretch` writes out its two answers, `CellRead.since` is a text or `null`, and `FileStretch.sha256` has `found/formats-container`'s type, since `kernel/grammar` is a tier above (`r5xmbv`).
- `FileUnread` has one more code, `beginning_too_long`, with `bound` and, where known, `size`: no record ends in the first 16 MB.
- Comments: when a quotation mark is a stray one, and which records are looked in for a field (`PartedAs`, `partText`, `readStretch`); where reading on begins (`RegisterBytes`); that a place in an archive holds text of the file (`ReadFrom`); and that a sheet's cell that can't be told leaves its row unread (`RowUnread`).

## Harvest map §6, a new item (number from the coordinator)

> **A public register's file is read from any place in it by `found/register-files`, which alone says where a record ends** (25 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). (1) Unpacking, CRC-32 and SHA-256 are written here, since nothing in reach can be stopped and gone on with. *Tradeoff:* some 500 lines of our own. (2) A place in an archive carries up to 32 KB of the file's text, which its caller keeps in a working table until the next place or the end. *Tradeoff:* contacts may stand in it meanwhile (`qkz15nwk3`). (3) A ZIP is read from its front and held to its list at the end. *Tradeoff:* one that can be read two ways shows as damaged only there, so nothing is taken of a file before its end. (4) What a file tells of itself comes from its first 256 KB, or twice that and so on up to 16 MB, whatever stretch is asked for. *Tradeoff:* a file with no record in 16 MB is refused. (5) A quotation over 8,000,000 characters began with a stray mark where most of the lines after its own fit; else it is one row too long. (6) A sheet is read whole in one stretch. *Tradeoff:* it is held in memory, within a spreadsheet's limit. (7) *Reading:* an address takes the next town, region and postal columns after it, before the next address column. (8) *Reading:* unless stated, a sheet's headings are the first row more than half as full as the fullest.

Further decisions, technical: a lone JSON object that holds an empty list lists nothing; that each line ends in a mark too many (`closed`) needs nine lines in ten, and at least three where the headings don't end so; `CellCut.address` is `null` where an address stood among other words; `writeLine` ends with a line feed.

## Known faults

None.

## Left open

- A register of millions of rows was not read on Cloudflare: owed in `docs/engineering/slices/port/OWED.md`.
- The words by which a heading names an address or a telephone number are English's and stand in this package, where `found/jurisdictions` should hold them with a language's other words. No promise fails by it today: English is the only language with a list there, a view of any other says by `readsStreets` that no street is looked for, and a profile's own headings are asked as well. The place for the words is raised as `ncx11x2b2`.

## Questions for Bob

`qkz15nwk3`, on `vkn739`: whether the piece of a packed file's text that reading on needs may be kept while the reading runs. Decided as recommended while he is away; nothing here waits for it, since only `slice/register-imports`, not yet written, will keep one.

## Notices this lands past

By item 533. Those of `slice/registers`, `found/formats` and `found/jurisdictions` were read in full; the others were judged by the entry or item that each names, and not read to their end. None bears on what the branch changes, and none is closed by it.

- `found/jurisdictions`: nkm9b30wj (the streets stay in the lists of what agendas and minutes name; an import still leaves them out) and ncx11x2b2 (above, raised by this unit).
- `found/formats`: nzqtje306 (what a workbook hides isn't told with its structure) and nse0zh31b (a tab within a cell of an indexed unit). The branch reads a sheet's cells by `readSheets`, and uses neither.
- `slice/registers`, whose code the jobs of this wave write anew: n5xgxk5p4 neef2n7at new10q472 nrn5g6s3d n2363re3q nz270fskv n1h7danhm nxtynbw0y ndq3mkvfv. The first half of new10q472, a line with a comma too many read a column off, can't happen in the new package; it closes when `slice/registers` rests on it.

The rest are on packages whose words `edge/words` only says; the branch changes there one dependency and a list in a test:

- `slice/public-read`: njxj772mg nacj7yq2f
- `tool/case-checker`: nq2hqr0zk
- `found/reading`: nwb4c9mzn
- `intake/acquisition`: nr3kac6vw nnht6tt7j n0zwtcdgs n1n934d00 n3cx6qkb4 n7zyr13hm na52qc09t njvvn30w9 nnhw9c918 nt0sv4cvt nt7g2rpeq nz97qgqbb nzg5cefm2
- `intake/review`: n95s96ker
- `intake/sources`: n4hm1vaqs
- `kernel/provenance`: nc81j0dzq nzc2vycb5
- `slice/action`: nrc1mh7ag nneeqyyyj
- `slice/case-document`: nacsc5zn1 npm2gc6pc
- `slice/case-drafts`: ny036h6wr nhaf189te n4wt9zenx nk27zmq85
- `slice/case-facts`: njmxs004w nce1g47p3
- `slice/case-judging`: ntq7z3j2m
- `slice/content`: nnvqx8dy3
- `slice/contradiction`: n0febwv3y np4yqcjs2 nvjy63jwf n8r6sp0a0
- `slice/docket`: nc2c5ew9c nw64wzkr0 ng4vytzhb ne7b6y98g nmkxs8sep nc11kfe82 nk6kedcxf n6qvcnjc7
- `slice/export`: n3f7kadte ng9whkjat nmdz5sztv
- `slice/filings`: nycr84pmv nn26qb5gn nd769mwqm npkrne1nr n4n4mt5xs nb42zqkk4 nhhkz177h n5vtqatjy
- `slice/following`: n115fsra4 n78qx3m7p nakhwgshs nvxazjeqv npsqh258p nm7bt8c7x
- `slice/import`: nwyam7e8z
- `slice/inquiry`: nwzbapbnm nwn652cc4 n0x4kyta4 nsebscrpg nh6bnf90p nc31fb0qs nb2csc3hn nv84d3xgn nhcsqv9qm n67v3w6ae np5jffa8d
- `slice/looks`: njkw330j4 npn44n0kg
- `slice/network`: nhznt452y
- `slice/operations`: n5ae0wmy8 npecr7ev7 nka9vbk56 nhdkf31v4 naj2pg6qt
- `slice/publication`: nsge677kq n66wnxbqy n8a83rg7f n2vk7fsz0 n4v0831jb njm2e91yz n7h0qgxn4
- `slice/restore`: n049b2t3n neqnpx95g
- `substrate/datasets`: nxshjf5ht
- `substrate/entities`: nxztk9rnq
- `substrate/time`: n49dy1pnm
- `slice/projects`: njmekaycm ndqwb1yt1

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
