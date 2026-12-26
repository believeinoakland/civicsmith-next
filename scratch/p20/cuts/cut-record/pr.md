**What it does.** `kernel/record` is cut in two, as [`record-forms.md`](docs/engineering/slices/splits/record-forms.md) draws it (harvest map §6 items 528, 529 and 770 (a)). Bob answered `qdpvwq3f9` on 25 December 2026, "As recommended.": two packages.

- `kernel/record-forms` (canon `2aj85f`) is new: 76 types, what each act on the record is asked and answers. It has types alone, so it has no `src/` and no tests.
- `kernel/record` keeps its 44 functions and values, and passes the 76 types on, so nobody who uses it changes a line. Its `src/` and `test/` are untouched. Its contract goes from 96,476 bytes to 65,216; the new one has 35,793.
- `edge/words`: its lists follow. `isBuilt` in `test/contracts.ts` (formerly `hasCode`) now also counts a contract that has types of its own and no `export declare`. Before, it skipped a contract of types alone. Of all packages, only `kernel/record-forms` changes by it.
- `app/plane`: one line in the list of libraries of `test/names.test.ts`.

**How it was checked.**
- A script compared the 120 items with the contract before the cut: 76 and 44, exactly the drawing's lists, none in both, each word for word with its comment. A second script, written without sight of the first, agrees. `main` hasn't changed `kernel/record` since.
- `pnpm check packages/kernel/record` passed before `main` was merged in. `pnpm check packages/edge/words` passed after the last merge, since both sides had changed that package.
- Also before `main` was merged in, and not run again: `test/names.test.ts` of `app/plane`, and `pnpm typecheck` of the whole. Neither merge had a conflict. `ci` runs the rest.
- After the last merge, `canon package-keys --check --since origin/main` finds the four key lists right.

**Contract changes, with who must act.** `kernel/record`, every item: none must act. Nothing promised changed, and `canon merged --dry-run` says that the merge would raise no contract notice.

**Technical decisions**, as the text of a harvest map §6 item:

> **What each act on the record is asked and answers is a package beneath the record** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). It carries out item 770 (a), Bob's "As recommended." on `qdpvwq3f9`. (1) The 76 types moved word for word, and `kernel/record` passes them on, so its users change nothing. *Tradeoff:* a type is found one step further away than where it is imported from. (2) `kernel/record` alone uses `kernel/record-forms`. `edge/words` names it in its manifest too, because its own test asks that of every package. (3) The head of `kernel/record-forms` says who owns the four names its comments use that aren't the record's: `NotCitable`, `readPassage`, `frontMatterCarries` and `Sight`. *Tradeoff:* a comment that names a fifth must add it there. (4) *Reading:* a package of types alone counts as built, since nothing in it waits for code; so `edge/words` words its types as it does any other's. (5) The comments on orders of a court (`EditionsStand`) went as they were, for the unit on court orders to change. *Tradeoff:* that unit changes them in `kernel/record-forms`, not in `kernel/record`.

**Left open.** The documents that still say this cut isn't built, or waits for Bob, are listed for the records job in [`cut-record.md`](docs/engineering/slices/port/owed/cut-record.md). No question was raised for Bob.

**Known faults of this change.** None found.

**Notices that this lands past** (item 533).
- `n0bhe129h` on `kernel/record` (`changeState`), a flaw that was on `main` before: this branch moves types and touches no act. `claude/cut-reasons` meets it, by Bob's answer to `q7mcpz6dz`, and hasn't merged, so the notice stays open.
- The requirement notice that rewording `3va2xz` raised is closed already. It asked nothing but this cut.
- The others are on packages that `app/plane` or `edge/words` only use. This branch changes none of those packages: in the two edge packages it changes lists and names of tests, a manifest and a page.

<details><summary>Those notices, by package</summary>

- `kernel/store`: `nf9cbt57t`, `nt62w7ha6`, `n49dbpe5f`
- `slice/public-read`: `nkj0kn8ec`
- `intake/review`: `nnkdsm40d`
- `slice/inquiry`: `nwzbapbnm`, `nwn652cc4`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `np5jffa8d`, `nafkzvvdn`, `nwcd1neqz`
- `intake/file-safety`: `n3dq9nmbv`
- `intake/gathering`: `nrwahawp8`
- `intake/interpretation`: `n1mf0zwtj`
- `intake/source-parts`: `nwyrwq1dw`
- `intake/sources`: `nkrpg6nww`
- `kernel/provenance`: `nzc2vycb5`
- `slice/contradiction`: `n0febwv3y`, `np4yqcjs2`, `n8r6sp0a0`, `n0fcppb25`, `nc85fdcgd`, `nqn2wz9ev`, `n3qjgaqkj`, `nmvekp1jh`, `nvp06gxkf`
- `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nwmx1y059`, `nftkqxdkn`
- `slice/export`: `n0pt3bqa0`, `n2be8pv96`, `nk66nvtqq`
- `slice/following`: `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `nm7bt8c7x`, `ncayvgnvg`, `n3kk52dev`, `nexvbzeb9`
- `slice/import`: `nwyam7e8z`
- `slice/network`: `nhznt452y`
- `slice/publication`: `nh4r66rgp`, `nn0bvdwv0`
- `slice/registers`: `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`
- `slice/restore`: `n4geg7zeb`, `nq0kfnq5y`, `nbvwbmnzw`
- `slice/review-copies`: `nzp6r9we3`
- `slice/standing-acts`: `nmdg8vjsh`
- `substrate/analysis`: `n2wrjj1pq`
- `substrate/money`: `nzc6x7mf5`, `n14t40wmy`, `n1t7s6dg0`, `n30564cdd`, `nge3j8k0e`, `nk8rfxazz`
- `substrate/people`: `nqw6n8g1n`
- `slice/case-facts`: `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`
- `tool/case-checker`: `nht6agymd`
- `slice/action`: `nrc1mh7ag`, `nneeqyyyj`
- `slice/case-judging`: `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj`
- `slice/determinations`: `np71q4whx`
- `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`
- `slice/projects`: `njmekaycm`, `ndqwb1yt1`

</details>

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
