# w2-case-facts: what is left (written 25 December 2026, UTC, by the first landing worker)

**State.** Branch `claude/w2-case-facts`, head `730555bd`, pushed; no pull request. The account is `account.md`, beside this page, with the changes below.

**Waits for:** the record's family. `claude/w2-passages` isn't on origin yet and hasn't merged. No pull request of a unit was open but those held on purpose. The canon's entries are folded and the keys are the canon's.

**Done while landing**
- `tool/case-checker`: one sentence of `src/specification.ts` says that a served register file's `address` may be null (V1; `w2-case-contracts.md` asks for it in this pull request). `pnpm check packages/tool/case-checker`: 17 tasks, 0 failed.
- Six comments that named `slice/case-document` as the holder of moved items name `slice/case-facts`: three in `slice/content`'s contract, two in `slice/case-preparation`'s, one in `found/images`'. Comments alone: biome run, no tests run.
- The unit's page: "Must act" now raises one notice, to `slice/case-preparation` (null address and `extract_misstated`).
- origin/main was not merged in, since main moves again with the record's family. `git merge-tree` on main at `6c1256e0` found no conflict.

**To do**
1. Once `claude/w2-passages` is in main, and no other unit's pull request is open: merge origin/main once. The record's family changes `app/plane`, `edge/words`, `slice/content` and `tsconfig.json` too, so look for conflicts there. `pnpm install`, then `pnpm check` of what both sides changed.
2. `canon merged --dry-run`, `canon package-keys --check` of the six packages, `canon notices --below slice/case-facts,slice/case-document,slice/publication,edge/words,app/plane,tool/case-checker,slice/content,slice/case-preparation,found/images`.
3. Open the pull request with the description below, unsubscribe, go on with steps d to g.

**Notices, looked at on 25 December; none seems to bear on what the branch changes.** Those on the packages it changes were read whole, but for nhg82s7ke, read in part. Of those it only uses, registers and time were read whole, and of the other flaws only "what goes wrong" and "who mends it"; of njc92xw4h nrqxn8dxj ne2r2j8zp n44x1xgev nqpdcgc5e only the title. Read these before landing.
- Closed by this pull request, since they ask nothing more of the code: slice/case-facts n6hwz4n98 nbppsv7p7 ncb70pstx nfz2rb1g8 nmh88wg6c np64matk7 nvh290vay nxw52megg; slice/case-document n951v8aq4 nstn0krb7 (the split's own entries).
- slice/content n6fs076fd: the record's split (the check is registered with `kernel/passages`). It should close with `claude/w2-passages`; look whether it did.
- slice/case-preparation nhg82s7ke (item 487, a docket's cleaned copy) and the flaws nrqwadcb6 n6h98r47s n1psj4xka npg7vb2t8 ncq1cdkmv n1ns85q53 nq3g8n7s6 (wave 13): only two comments of that contract change here.
- slice/publication nsge677kq n66wnxbqy n8a83rg7f: orders and deletions, wave 5's job; here only the origin of its types changes.
- Brought up by `app/plane` and `edge/words`, on packages the branch doesn't change: njc92xw4h nrqxn8dxj ne2r2j8zp (testing an unlisted AI); nee07ts06 n9n5sk9q0 njh20b4hs (capture, wave 4); n44x1xgev nqpdcgc5e (covers and accounts); nt24c0r7d (provenance, wave 3); nrc1mh7ag (action, wave 14); n0febwv3y (contradiction, wave 9); nc2c5ew9c nw64wzkr0 ng4vytzhb (docket, wave 10); nycr84pmv nn26qb5gn nd769mwqm npkrne1nr n4n4mt5xs nb42zqkk4 nhhkz177h (filings, after wave 14); n115fsra4 n78qx3m7p nakhwgshs nvxazjeqv npsqh258p (following, wave 8); nwzbapbnm nwn652cc4 nmrthqe10 n0x4kyta4 nsebscrpg nh6bnf90p nc31fb0qs nb2csc3hn nv84d3xgn nhcsqv9qm n67v3w6ae (inquiry, wave 8); njkw330j4 (looks, wave 4); n5xgxk5p4 neef2n7at new10q472 nrn5g6s3d n2363re3q nz270fskv n1h7danhm nxtynbw0y (registers, wave 9); ndr821k2t n6a7ev269 (analysis, wave 5); nq7rqpe67 (norms, wave 4); n7tfaedzg namzcrbh7 (time).

**Known faults of the unit:** none found. **Questions for Bob:** none raised.

## Draft of the description

What it does: `slice/case-facts` holds the code of what a finding in a case rests on, moved out of `slice/case-document`, which now takes the types from it and passes none on (92 items). An address of a register's file that was removed from the team's record can be stated as null, and the page then says so. `writeCalculationInput` throws on a cell nested deeper than `readCalculationInput` reads. `edge/words` gives `left_out` of an unnamed source's earlier timestamp its own words; it shared a section's heading by mistake.

How it was checked: `pnpm check` of case-facts, case-document, publication, app/plane, edge/words (138 tasks) before the last fix, of case-facts after it (8), and of tool/case-checker (17), 0 failed; `tsc -b` of the repository before the last fix. [Add what the merge asks.]

Contract changes, and who must act: as "Must act" of docs/engineering/slices/port/owed/w2-case-facts.md. `slice/case-preparation` alone: a null address in an extract, and in `extract_misstated`. The rest asks nothing of anyone.

Item for harvest map §6: **What a finding in a case rests on has a package of its own, `slice/case-facts`** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). The code is moved, not written anew, and the contract is the paper's but for one sentence: a calculation's input is refused in writing where it nests past what is read back, since otherwise nobody could make the calculation again. Raising the reader's bound was rejected, for that bound promises that a deeper text is refused unread. The four small readings share one file: one file each reads more plainly, but the contract then passed the 75,000 bytes one checker reads. It stands 4 bytes under, so whoever adds to it trims or takes a second checker. The makers of calculations for tests stand in both packages, about 200 lines twice, since a test can't take another package's fixtures. A removed address is null, and the page says "an address since removed from the team's record"; the words are a reading of the paper, and open until the first case is signed. The format's specification says the same. No other signed byte changes.

Left open: the comment of `CASE_LIMITS` is case-document's own unit's; `slice/registers` can't state a null address until nz270fskv is mended (wave 9), so no case holds one yet.

Known faults: none.

Notices: [the list above, by its reasons.]

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emDHMLoJeBT5yxNYfq

---
**Superseded, 25 December, second landing worker:** main merged in, pull request #508 opened from head `156d0a1c`; its description (`body.md` here) is the record. Left: `ci`, the merge by the workflow, closing the notices it met.
