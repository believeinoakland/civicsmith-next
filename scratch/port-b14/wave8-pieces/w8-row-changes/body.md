A new package, `found/row-changes`, written from its contract on paper. It reads a text of rows (JSON, XML, a web page's table, a parted or fixed-width text, records, or plain lines) and tells how two versions of it differ, row by row and field by field. It is the one package beneath the families of `slice/following`, and lands by itself (wave 8 of the splits, harvest map §6 items 525, 528 and 529). Nobody uses it yet.

## What it does

- **`openRows`** finds how a text writes its rows, and gives them one at a time, however long the text is and in whatever pieces it comes. The rows are those of the list whose records have the key.
- **`compareRows`** matches rows by their key alone and answers counts, a page of the differences, and the place to go on from. Where the two versions have no key in common, or one lists nothing, every row is `undetermined`, and none is told as gone.
- **`edge/words`** names the package among its dependencies, and says in `test/unmet-types.ts` why nobody meets its codes yet.

## How it was checked

- `pnpm check packages/found/row-changes` passed on the code as it stands. `pnpm check packages/edge/words` passed after the last merge of `main`.
- A blind check of the code against the contract found 14 points, and the account four more. All 18 are mended.
- Outside the suite, 6,000 random texts with quotes read the same whole and in pieces of 1 and 3 bytes.
- While landing, two more cases were found and mended, each with tests: a list that was emptied beside a record or another list with the same keys, and a list that another beside it outgrew. Both were told as rows changed, added or gone; now they are `undetermined`.
- Not covered by a test: a source that tries to make two rows share their numbers.

## Contract changes, and who must act

The contract is new. Against the paper only comments differ: which empty lists count as rows; what an undetermined row's fields hold; that a page may end before its limit; that a page reads both versions once more; and when a key that stands in both is no key in common. `canon merged --dry-run` raises no notice. Nobody must act: no package uses it.

## Decisions, as the text of a harvest map §6 item

**How the rows of a text are found, and when two versions can't be compared** (25 December 2026, a session, under items 208 and 243; none of it Bob's words). In `found/row-changes`, new. (1) The rows are those of the list whose records have the key; a list that describes another's columns is no list of rows, and a thing with over 1,000 names is a map, whose lists are one. (2) *Reading* of `8ghvb1`: where no key stands in both versions, or their rows stand in lists apart, all are `undetermined`. *Tradeoff:* a list whose rows were all replaced, or that another outgrew, is `undetermined` too; in return an outage is never told as rows gone. (3) An empty list counts as the rows only under a usual name (`rows`, `records`, `results`, `result`, `entries`, `features`, `data`, `value`), or where no record has the key. *Tradeoff:* any other record with an empty list is one row, so that a change in it is told. (4) Rows are compared by three numbers made with a seed drawn anew each time, so nobody who writes a source can choose two rows that share them. *Tradeoff:* two rows that differ could share them once in some billions. (5) JSON or XML that is broken or cut is read as lines, a web page with no table has no rows, and a page whose spans make over a million cells, and ten more for each of its characters, has none either. (6) A change of a value's type alone isn't told.

## Known faults

None.

## Left open

- A list that is renamed is still matched by its keys, on purpose. A web page's tables have no names to tell them by, so where another of its tables becomes the longest, its rows are compared with those of the one read before; the contract says that the longest is read.
- For `slice/follow-readings`, when it is written: the words of `RowChanged`; go on by `next` alone; clear the shelf by its parts' numbers; and hand `compareRows` the `rows` that `openRows` answered, not wrapped. All in `docs/engineering/slices/port/owed/w8-row-changes.md`.
- `docs/engineering/slices/port/owed/w8-following-contracts.md` links twice to the paper's old place; that page is another unit's.

## Open notices it lands past (item 533)

None is on the two packages. All are on packages that `edge/words` only names as dependencies, and this branch touches neither their code nor their words: `slice/public-read` njxj772mg, nacj7yq2f; `tool/case-checker` nq2hqr0zk; `fleet/browser` nckq250j3; `found/calc` nyx6sqxfa; `found/reading` nc94tqyb9, n98w20rpg; `intake/acquisition` nr3kac6vw, nnht6tt7j, n0zwtcdgs, n1n934d00, n3cx6qkb4, n3rkpvz5n, n7zyr13hm, na52qc09t, njvvn30w9, nnhw9c918, nt0sv4cvt, nt7g2rpeq, nz97qgqbb, nzg5cefm2; `intake/capture` nee07ts06, n9n5sk9q0, njh20b4hs, n37hemscx, n16sk35x1, nv22nhc78; `intake/sources` n4hm1vaqs; `kernel/provenance` nc81j0dzq, nzc2vycb5, n64q7711z; `slice/action` nrc1mh7ag, nneeqyyyj; `slice/case-document` nacsc5zn1, npm2gc6pc; `slice/case-drafts` ny036h6wr, nhaf189te, n4wt9zenx, nk27zmq85; `slice/case-facts` njmxs004w; `slice/case-judging` ntq7z3j2m; `slice/content` nnvqx8dy3; `slice/contradiction` n0febwv3y, np4yqcjs2, nvjy63jwf, n8r6sp0a0; `slice/docket` nc2c5ew9c, nw64wzkr0, ng4vytzhb, ne7b6y98g, nmkxs8sep, nc11kfe82, nk6kedcxf, n6qvcnjc7; `slice/export` n3f7kadte, ng9whkjat, nmdz5sztv; `slice/filings` nycr84pmv, nn26qb5gn, nd769mwqm, npkrne1nr, n4n4mt5xs, nb42zqkk4, nhhkz177h; `slice/following` n115fsra4, n78qx3m7p, nakhwgshs, nvxazjeqv, npsqh258p, n4s597928, n61cbh9n0, n79zcpkv1, ng2x76b13, nmbk0zfmj, nmmmxn7s4, nqy6zn6pr, ntcb6n2te, nz0dwfz22, nm7bt8c7x; `slice/import` nwyam7e8z, nbxkpj8c5, nbzw8jef0, nqj33snp2, ns2nfv5j7, ntqw7s2px, nwvbmjxgc; `slice/inquiry` nwzbapbnm, nwn652cc4, nmrthqe10, n0x4kyta4, nsebscrpg, nh6bnf90p, nc31fb0qs, nb2csc3hn, nv84d3xgn, nhcsqv9qm, n67v3w6ae; `slice/looks` njkw330j4, npn44n0kg; `slice/network` nhznt452y; `slice/operations` n5ae0wmy8, npecr7ev7, nka9vbk56, nhdkf31v4, naj2pg6qt, nmf4hxn43, nmwjpwrxa; `slice/publication` nsge677kq, n66wnxbqy, n8a83rg7f, n2vk7fsz0, n4v0831jb, njm2e91yz, n7h0qgxn4; `slice/registers` n5xgxk5p4, neef2n7at, new10q472, nrn5g6s3d, n2363re3q, nz270fskv, n1h7danhm, nxtynbw0y, nnzb0y2g2, ndq3mkvfv, n86xc76wj, nvh6jw4jr; `slice/restore` n049b2t3n, neqnpx95g; `substrate/analysis` ndr821k2t, n6a7ev269, n72b7t8zg, n89fb96g0, na2d546sp, nknvvhfdr, nzw153r66, n1wwcd62w; `substrate/entities` nxztk9rnq.

## Questions for Bob

None; all of the above is technical.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
