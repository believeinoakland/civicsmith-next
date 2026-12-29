Mends flaw notice `netzz0wfn` in `ui/subjects`: a follow whose readings all fail was listed as if it were read. Lets a member take back a quotation of an office's answer. Mends `nkcjb7za4` in `substrate/obligations`, which stood in the way of taking one back.

## What it does

- **A follow whose readings fail says so,** on a person's or a body's page, in the registers of a proceeding, and for a register followed already: how many looks in a row brought nothing, since when and why, and that a turn is overdue. What the team's own pacing, browser or copy caused is counted apart, as ours. A register whose last reading brought nothing is no longer said to have nothing new.
- **"Take back", with a reason,** stands on "How this date was worked out" beside each answer quoted of a duty that isn't withdrawn. It reads the duty again and sends its list less that one. A quotation gone already sends nothing and says so.
- **A revision of a duty keeps what the places' lists have dropped since.** `reviseObligation` asked for every quoted status again, so once the places no longer listed one, no revision that kept it was taken. An answer quoted that the version before holds isn't asked again, and neither is a due date's rule, which had the same fault. A new one is still refused `status_unknown` or `rule_unknown`.
- `edge/words` has six new texts of screens.

## How it was checked

- `pnpm check` passed on `ui/subjects` and `edge/words` after the last change to the screens, on `edge/words` again after main was merged in (the only package both sides changed), and on `substrate/obligations` after its mend. The rest is left to `ci`.
- Tests: two of `ui/subjects` cover the failing follow and taking back; a new one of `substrate/obligations` covers a revision after the lists have dropped the status and the rule. Before the check's mends, the pages were set beside their drawings at desktop and phone width.
- The check's findings (V1, V2, A1) are mended here, and V3 is `nkcjb7za4`.
- Not checked: the states mended after the check weren't looked at in a browser. No test covers the sentence for looks that go further back than those asked for, nor that a row's number is never used again.
- The key lists match.

## Contract changes, and who must act

- `reviseObligation`: its comment says that an answer quoted, or a due date's rule, that the version before holds isn't asked of the lists again. Must act: none, since it refuses less than before. `canon merged --dry-run` would raise no notice.

## Technical decisions (text for a harvest map §6 item)

**A failing follow's reason is read from its looks, and a revision asks the places' lists only for what is new.** 25 December 2026, a session, under Bob's delegation (items 208 and 243); part of the plan of items 531 and 533. (1) `Follow` holds no reason, so `follow_looks` is asked for each follow that fails, up to 200 looks, the most it gives at once; the cost is one more ask for each, and code to remove once `Follow.failing` has `why` (`nm7bt8c7x`). (2) The reason is the latest of its sort since the last look that read the source; where none is found the page says that it isn't known, and whether earlier looks weren't asked for. (3) A closed address and an unread browser are told beside the source's count, since the contract counts apart only pacing and what stopped here. (4) A quotation is known by its status and whole citation, in `ui/subjects` and in `reviseObligation`; the same status quoted from another passage is a new one. (5) The one last taken back stays as a row with its receipt while the page is open; the cost is that the old row may stand beside it until the duty is read again. (6) A due date's rule that is kept isn't asked again either; the cost is that a revision no longer makes a member replace a rule that was dropped, though each read already says that the deadline isn't held. Reading, not Bob's word: `hyr2sg` quotes a status as written, so it stays true after a list changes.

## Left open

- A reason more than 200 looks back isn't found, and the page says so. `Follow.failing` is to tell it: `nm7bt8c7x`, wave 8.

## Known faults

None that this branch brings or leaves in the packages it changes. The one it works around is `nm7bt8c7x`, on `slice/following`.

## Questions for Bob

- `qr39crbmr` (on `43wr4h`): any member who may change a duty can take back a quotation. Decided while he was away, and built.

## Notices met, to close with this pull request

- `netzz0wfn` (`ui/subjects`, `person`) and `nkcjb7za4` (`substrate/obligations`, `reviseObligation`).

## Notices it lands past (item 533)

- `ui/subjects`: n6g23efsd (a sample from a declared table: the job after `claude/w5-analysis`; nothing here touches samples)
- `slice/following`: nm7bt8c7x (why a follow fails: wave 8 changes that contract; until then the page reads the reason from the looks)

The others are each on a package only used from here: its own flaw or changed entry, and no file of that package is in this branch. Those on `slice/following`, `slice/operations`, `slice/looks` and `slice/registers` were read by what each says goes wrong or changed, and none bears on what this branch changes. The rest were read by the item or entry each names.

- `substrate/entities`: nxztk9rnq
- `substrate/analysis`: ndr821k2t, n6a7ev269, n72b7t8zg, n89fb96g0, na2d546sp, nknvvhfdr, nzw153r66, n1wwcd62w
- `intake/capture`: nee07ts06, n9n5sk9q0, njh20b4hs, n37hemscx, n16sk35x1, nv22nhc78
- `slice/content`: nnvqx8dy3
- `slice/following`: n115fsra4, n78qx3m7p, nakhwgshs, nvxazjeqv, npsqh258p, n4s597928, n61cbh9n0, n79zcpkv1, ng2x76b13, nmbk0zfmj, nmmmxn7s4, nqy6zn6pr, ntcb6n2te, nz0dwfz22
- `slice/registers`: n5xgxk5p4, neef2n7at, new10q472, nrn5g6s3d, n2363re3q, nz270fskv, n1h7danhm, nxtynbw0y, nnzb0y2g2, ndq3mkvfv, n86xc76wj, nvh6jw4jr
- `found/calc`: nyx6sqxfa
- `slice/operations`: n5ae0wmy8, npecr7ev7, nka9vbk56, nhdkf31v4, naj2pg6qt, nmf4hxn43, nmwjpwrxa
- `intake/acquisition`: nr3kac6vw, nnht6tt7j, n0zwtcdgs, n1n934d00, n3cx6qkb4, n7zyr13hm, na52qc09t, njvvn30w9, nnhw9c918, nt0sv4cvt, nt7g2rpeq, nz97qgqbb, nzg5cefm2
- `kernel/provenance`: nc81j0dzq, nzc2vycb5, n64q7711z
- `slice/looks`: njkw330j4, npn44n0kg
- `slice/case-facts`: njmxs004w
- `fleet/browser`: nckq250j3
- `slice/public-read`: njxj772mg, nacj7yq2f
- `tool/case-checker`: nq2hqr0zk
- `intake/sources`: n4hm1vaqs
- `slice/action`: nrc1mh7ag, nneeqyyyj
- `slice/case-document`: nacsc5zn1, npm2gc6pc
- `slice/case-drafts`: ny036h6wr, nhaf189te, n4wt9zenx, nk27zmq85
- `slice/case-judging`: ntq7z3j2m
- `slice/contradiction`: n0febwv3y, np4yqcjs2, nvjy63jwf, n8r6sp0a0
- `slice/docket`: nc2c5ew9c, nw64wzkr0, ng4vytzhb, ne7b6y98g, nmkxs8sep, nc11kfe82, nk6kedcxf, n6qvcnjc7
- `slice/export`: n3f7kadte, ng9whkjat, nmdz5sztv
- `slice/filings`: nycr84pmv, nn26qb5gn, nd769mwqm, npkrne1nr, n4n4mt5xs, nb42zqkk4, nhhkz177h
- `slice/import`: nwyam7e8z, nbxkpj8c5, nbzw8jef0, nqj33snp2, ns2nfv5j7, ntqw7s2px, nwvbmjxgc
- `slice/inquiry`: nwzbapbnm, nwn652cc4, nmrthqe10, n0x4kyta4, nsebscrpg, nh6bnf90p, nc31fb0qs, nb2csc3hn, nv84d3xgn, nhcsqv9qm, n67v3w6ae
- `slice/network`: nhznt452y
- `slice/publication`: nsge677kq, n66wnxbqy, n8a83rg7f, n2vk7fsz0, n4v0831jb, njm2e91yz, n7h0qgxn4
- `slice/restore`: n049b2t3n, neqnpx95g

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
