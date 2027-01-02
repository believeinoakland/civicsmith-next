Every copy of a team's record now says which kind it is, a complete one or a reduced one, and what a reduced one leaves out (harvest map §6 item 556, `5871np`, `pg8wrt`; wave 5 of `ORDER.md`). Every copy made today is a reduced one, since no complete one can be made yet.

- **`slice/export`:** the kind is written in the log as an export begins, and told by `beginExport`, `exportProgress`, the manifest, `exportLog` and `exportNotices`. `kindOf` reads a manifest made before kinds were said as `reduced`. A copy that calls itself complete is refused by name (`kind_unread`), since nothing here can check one. A page or a marker of a table that the checker expects to carry none is found (`withheld_carried`), whatever the manifest says.
- **`slice/restore`:** the kind is read, told and kept in the log of what was put back. A table that comes back empty because its rows leave only locked says so (`only_locked`), apart from one whose rows never leave. A copy that states such a table open, by its rows or by what they are rebuilt from, is refused by name before any part of it is given (`table_only_locked`).
- **`tool/team-copy`:** taking, checking and putting back each say the kind and what is left out, a run that goes on with an earlier export included.
- **`ui/settings` and `edge/words`:** Your team shows the kind of each copy, and what a reduced one leaves out. Words that said a copy holds "everything" no longer do.

## How it was checked

- `pnpm check` of the five packages passed before `main` was merged in (147 tasks); `app/plane`, `dist/bundler` and `e2e/journeys`, which use them, type-checked.
- `main` was merged in without a conflict. Of the packages changed here, both sides had changed `edge/words` and `slice/restore`: each passed again (145 and 84 tasks). The rest is left to `ci`.
- New tests: a copy taken, checked and put back says its kind all the way; a manifest that calls itself complete is refused; a table that leaves only locked, stated open as rows or as a rule, stops a copy before anything is given. A copy and both logs in their earlier shape, with no kind, are read as reduced.
- A separate check of the branch found seven faults. Six are mended here; the seventh was on `main` already and is raised as notices (below).
- The key lists are up to date.

## Contract changes, and who must act

Nobody must act: every package that uses a changed item is brought into step here, but `app/plane`, which passes the ops on and reads no kind. `canon merged --dry-run` raises no notice.

- **`slice/export`:** `TeamCopyKind`, `kindOf` and `KindUnread` are new. `beginExport`, `exportProgress`, `ExportManifest`, `ExportLogEntry`, `CheckCode` and `readManifest` changed; of `WithheldCarried` and `verifyExport` the comments alone.
- **`slice/restore`:** `CopyRead`, `Misfit`, `NotCarried`, `RestorationEntry`, `readCopy` and `beginRestoration` changed; of `registerRestoredReadings` the comment alone.
- **`tool/team-copy`:** `TeamCopyWordKey` has six keys more; of `runProgram` the comment alone.

## Technical decisions, for harvest map §6

**A copy says its kind from its beginning, and a table that leaves only locked is never taken open** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). It builds what item 556 asks of the copies made today. (1) `TeamCopyKind` stands in `slice/export`. *Tradeoff:* it moves down to `kernel/store` when `intake/source-parts`, which stands below the export, needs it. (2) The kind is one field, and what it leaves out follows from it and from each table's class; `leftOut` stays what members wrote. *Tradeoff:* the manifest doesn't spell out in words what a reduced copy lacks; the program and the screen do. (3) *Reading of 556:* a manifest that states no kind is `reduced`, since no other was ever made. (4) A copy that calls itself complete is refused whole, and nothing else of it is checked. *Tradeoff:* until complete copies are built, one from a later release waits for an update. (5) An open copy of a table that has since become `leaves_locked` is refused whole and by name, before any row or marker of it gets in. *Tradeoff:* such a copy can't be put back in part; it was already certain to be refused, only later. (6) Both logs gain the kind by a migration, whose rows from before read `reduced`.

## Left open

- For Bob: no new question. `qs50tj6m6` stood already; the class it asks about (`complete_copy_only`) isn't built, and no table takes it.
- The complete copy itself: its signature, its locked parts, and opening them after it is put back. It comes after `intake/source-parts`; what each package then owes is in `docs/engineering/slices/port/owed/p16-copy-kinds.md`.
- The marks of a paid service, and the mark that a document is genuine, are to travel in every copy (`m99y27`, `5871np`). `intake/sources` still keeps its tables of them as `never`, so they don't yet; each such table is named in the manifest as staying out. That is owed by `intake/sources`, whose code is written anew after this.

## Known faults

None in what this branch brings. Three were on `main` before it, and it neither causes nor touches them: no screen shows the notice of an export (`ns9wy9tqn`), of a private lead left out (`nbh0zp46d`), or of who was let in first after a copy was put back (`n4spg3m3e`). The ops answer them, and administrators read the log of exports in Your team; a mend needs `kernel/notice` and the composition root.

## Notices

**To be closed with this pull request:** `nzk02016z` on `slice/restore` (`j69h1r`): a source's tables come back from a reduced copy with no rows, and are told so.

**Lands past, on packages it changes:**

- `slice/export`: `n3f7kadte`, `nabnj6w2t`, `nap4j8g1v`, `ng9whkjat`, `njswq6e80`, `nmdz5sztv`, `ntq0d6rf9`, `nxv0wrp77`. What they ask of a reduced copy is met; the rest is the complete copy, which can't be built before `intake/source-parts`.
- `slice/restore`: `n049b2t3n`, `neqnpx95g`, `nrm72yf4t`, `n6c5b8h02`; `tool/team-copy`: `n5qwgj44g`, `nbjhtb5sp`; `ui/settings`: `nrmq5g5hj`. For the same reason.
- `slice/export`: `ns9wy9tqn`, `nbh0zp46d`; `slice/restore`: `n4spg3m3e`. The three flaws named above.
- `slice/restore`: `n23gykytp`, a test that a loaded machine breaks. Its cause isn't known, and its case isn't named.

**Lands past the rest,** flaws and changed requirements of packages that these five only use. The branch opens none of their code:

- `substrate/entities`: nxztk9rnq
- `substrate/money`: nppthsxwd
- `substrate/organisations`: n210vpge2 n6tqctckp n3vszsy56 nwdcwq305 nv3n4x2k5
- `substrate/time`: n43kgk34e
- `found/calc`: nyx6sqxfa
- `kernel/provenance`: nc81j0dzq nzc2vycb5
- `slice/looks`: njkw330j4
- `intake/capture`: nee07ts06 n9n5sk9q0 njh20b4hs n37hemscx n16sk35x1
- `slice/network`: nhznt452y
- `slice/public-read`: njxj772mg nacj7yq2f
- `slice/publication`: nsge677kq n66wnxbqy n8a83rg7f n2vk7fsz0 n4v0831jb njm2e91yz n7h0qgxn4
- `substrate/analysis`: ndr821k2t n6a7ev269 n72b7t8zg n89fb96g0 na2d546sp nknvvhfdr nzw153r66 n1wwcd62w
- `substrate/interest-checks`: n2hg4t53r
- `substrate/judgments`: ne9r878gq
- `substrate/norms`: nq7rqpe67 nh928y9xq nz7s7ft7h njvk2213z
- `substrate/obligations`: nsara9n7a
- `substrate/ties`: nbkrbrtgg
- `tool/case-checker`: nq2hqr0zk
- `found/reading`: nc94tqyb9 n98w20rpg
- `intake/acquisition`: nr3kac6vw nnht6tt7j n0zwtcdgs n1n934d00 n3cx6qkb4 n3rkpvz5n n7zyr13hm na52qc09t njvvn30w9 nnhw9c918 nt0sv4cvt nt7g2rpeq nz97qgqbb nzg5cefm2
- `intake/sources`: n4hm1vaqs
- `slice/action`: nrc1mh7ag nneeqyyyj
- `slice/case-document`: nacsc5zn1 npm2gc6pc
- `slice/case-drafts`: ny036h6wr nhaf189te
- `slice/case-facts`: njmxs004w
- `slice/case-judging`: ntq7z3j2m
- `slice/content`: nc9mbjwqb nnvqx8dy3 n1jxr3j7h n6hvpf8t4 nd6nyqjsr
- `slice/contradiction`: n0febwv3y np4yqcjs2
- `slice/docket`: nc2c5ew9c nw64wzkr0 ng4vytzhb ne7b6y98g nmkxs8sep nc11kfe82 nk6kedcxf n6qvcnjc7
- `slice/filings`: nycr84pmv nn26qb5gn nd769mwqm npkrne1nr n4n4mt5xs nb42zqkk4 nhhkz177h
- `slice/following`: n115fsra4 n78qx3m7p nakhwgshs nvxazjeqv npsqh258p
- `slice/import`: nwyam7e8z
- `slice/inquiry`: nwzbapbnm nwn652cc4 nmrthqe10 n0x4kyta4 nsebscrpg nh6bnf90p nc31fb0qs nb2csc3hn nv84d3xgn nhcsqv9qm n67v3w6ae ne355a6s9 nnc7r9c5w
- `slice/operations`: n5ae0wmy8 npecr7ev7 nka9vbk56 nhdkf31v4 naj2pg6qt
- `slice/registers`: n5xgxk5p4 neef2n7at new10q472 nrn5g6s3d n2363re3q nz270fskv n1h7danhm nxtynbw0y nnzb0y2g2 ndq3mkvfv
- `slice/understanding`: nx6xfn98f ntz2fwgdq nzqzsrf99 nsht4gy8k ndbpzm81t nczwdz661

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
