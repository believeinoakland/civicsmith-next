A table can now be marked as one whose rows leave a team only locked, in a complete copy: the class `leaves_locked` of `kernel/store`. It is what the tables of a source need before the code of `intake/sources` is written anew (harvest map §6 item 556, wave 5 of `ORDER.md`). No table has the class yet, and no complete copy can be made yet, so every copy is a reduced one and carries no row of such a table.

**One class of the two planned isn't built.** A class for rows that leave open, but in a complete copy alone (`complete_copy_only` on paper), waits for Bob's answer to `qs50tj6m6`: whether words that may name a giver are locked too.

- **`kernel/store`:** the class `leaves_locked`, and the types by which the package that keeps such a table answers what is locked (`LockedRow`, `OwnerLocked`). No reader of an export answers a row, a removal's marker (withheld, and counted) or a purge of such a table, a restoration takes no row of it, and a new copy isn't taken for a used one because of its rows. A table made from a withheld one must state a class that withholds as much.
- **`slice/export`:** such a table is named in the manifest with its class, as carried `none`. A check finds a row or a marker of one that a copy carries all the same. `carriedAs` is the one place that says how a class is carried; `app/plane` and `slice/restore` ask it.
- **`slice/restore`:** such a table needs no reading and is told as one that comes back empty.
- **A file destroyed since is not left behind.** Where a team's copy was given up for another while it was being put back, a published file that the later copy doesn't hold is now removed, as a captured or an imported one already was. It stayed until now, on the ground that nothing removes a published file. Since item 606 a document may be destroyed in its edition, so the later copy may lack it for that reason. Found when its notice (`nx7776de0`) was read for this pull request.
- **`edge/words`:** words for the class; three messages no longer say that such rows "never" leave.
- **Item 606:** the comments of `deletePublishedFile`, `FilesStand` and `expunge` say when a document goes alone and when a whole edition goes. No behaviour of `kernel/store` had to change.

## How it was checked

- `pnpm check` of `kernel/store`, `slice/export`, `slice/restore`, `app/plane` and `edge/words` passed (146 tasks) before `main` was merged in. After the merge `edge/words`, which both sides changed, passed again (139 tasks), and so did `slice/restore` and `kernel/store` with the mend of the published file (84 tasks).
- New tests: no reader and no restoration takes a row of the class; a copy names such a table with no row; a check finds a row of it. The test of a copy given up now asks that the published file is gone too; it asserted the opposite.
- A separate check of the branch found that some words still said "never" of rows that leave locked, and that a comment misstated what an order reaches. All are mended.
- `main` has moved since the merge (561, 562). It merges without a conflict; the two were not tested together here.
- The key lists are up to date. The contract of `kernel/store` is 89,675 bytes, of 100,000.

## Contract changes, and who must act

- **`kernel/store`:** `LeavesLocked`, `LockedRow` and `OwnerLocked` are new and `ExportClass` is wider. **Must act: `substrate/people`** (`LeavesLocked`, `OwnerLocked`): `source_link` and `source_link_replaced` take the class, have no reading, and are offered by an `OwnerLocked`. The merge raises that one notice (`canon merged --dry-run`). Of the rest only comments changed, and nobody must act; `deleteUnnamedFile` names one more caller, `slice/restore`.
- **`slice/export`:** `carriedAs` is new and `TableStated` is wider. Nobody must act: no table has the class.
- **`slice/restore`:** comments alone, `giveFile`'s among them. Nobody must act.

## Technical decisions, for harvest map §6

**A table may leave only locked, and a copy says so of it** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). It builds the class that item 556 needs, and leaves out `complete_copy_only` until `qs50tj6m6` is answered. (1) How a copy carries a class is said once, by `carriedAs` in `slice/export`, not in `kernel/store`: how a copy states a table is the export's. *Tradeoff:* `slice/restore` and `app/plane` use one more item of it. (2) A table whose class becomes `leaves_locked` while an export runs is told of as one that became `never` is. *Tradeoff:* no word of its own for a rare case. (3) Until complete copies exist, `slice/restore` tells of both classes with one reason, `never_leaves`, worded "isn't copied out", which is true of both. *Tradeoff:* a reader sees which class it is only in the manifest. (4) *Reading of 606:* a published file given for a copy that was then given up is removed where the copy put back lacks it, with no ground asked, since no edition in the new Civicsmith was ever published. *Tradeoff:* a published file that the later copy merely fails to hold has to be given again from a copy that has it.

## Left open

- For Bob: `qs50tj6m6`, which stood already. No new question. The tables that wait for it, in `kernel/provenance`, `intake/capture`, `intake/review`, `intake/sources` and `intake/source-parts`, are named in `docs/engineering/slices/port/owed/p16-store-copies.md`; those that exist keep `never`, so nothing of them leaves meanwhile.
- The complete copy itself: its signature, its locked parts, its kind in the manifest, the log and the notice, and opening it after it is put back. It is the next unit's, after `intake/source-parts`.

## Known faults

None in what this branch brings. The flaws it lands past are listed below.

## Notices

**To be closed with this pull request:**

- `nth26ce81`, `n7amrn1aa`, `nmzqnvn2k`, `nr81awws3` on `kernel/store`, and `npkpqvx27` on `app/plane`: met here.
- `n3vnae3ns` on `slice/export` and `nyrt5zb4p` on `slice/restore` (`xvmk0h`): the link from a source may leave only locked, and the class keeps its rows and markers out of every copy made today.
- `nx7776de0` on `slice/restore`: met by the mend of the published file.
- `ny1p0m2f8` on `slice/export`: item 596 asks nothing of it, since no rendering tells of those lists.
- `n2ajsad55` on `app/plane`: asks nothing of the root until a complete copy exists; reduced ones are put back as before.

**Lands past, on packages it changes:**

- `slice/export`: `n3f7kadte`, `nabnj6w2t`, `nap4j8g1v`, `ng9whkjat`, `njswq6e80`, `nmdz5sztv`, `ntq0d6rf9`, `nxv0wrp77`. They ask for the complete copy, which can't be built before `intake/source-parts`.
- `slice/restore`: `n049b2t3n`, `neqnpx95g`, `nrm72yf4t`, `nzk02016z`, `n6c5b8h02`, for the same reason; and `n23gykytp`, a test that a loaded machine breaks, whose cause isn't known.

**Lands past the rest,** flaws and changed requirements of packages that these five only use. The branch opens none of their code:

- `kernel/ops`: nhn74j751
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
- `substrate/judgments`: ne9r878gq
- `substrate/norms`: nq7rqpe67 nh928y9xq nz7s7ft7h njvk2213z
- `substrate/obligations`: nsara9n7a
- `substrate/ties`: nbkrbrtgg
- `tool/case-checker`: nq2hqr0zk
- `slice/inquiry`: nwzbapbnm nwn652cc4 nmrthqe10 n0x4kyta4 nsebscrpg nh6bnf90p nc31fb0qs nb2csc3hn nv84d3xgn nhcsqv9qm n67v3w6ae ne355a6s9 nnc7r9c5w
- `intake/acquisition`: nr3kac6vw nnht6tt7j n0zwtcdgs n1n934d00 n3cx6qkb4 n3rkpvz5n n7zyr13hm na52qc09t njvvn30w9 nnhw9c918 nt0sv4cvt nt7g2rpeq nz97qgqbb nzg5cefm2
- `intake/sources`: n4hm1vaqs
- `slice/case-drafts`: ny036h6wr nhaf189te
- `slice/content`: nc9mbjwqb
- `slice/contradiction`: n0febwv3y
- `slice/docket`: nc2c5ew9c nw64wzkr0 ng4vytzhb ne7b6y98g nmkxs8sep nc11kfe82 nk6kedcxf n6qvcnjc7
- `slice/following`: n115fsra4 n78qx3m7p nakhwgshs nvxazjeqv npsqh258p
- `slice/import`: nwyam7e8z
- `slice/registers`: n5xgxk5p4 neef2n7at new10q472 nrn5g6s3d n2363re3q nz270fskv n1h7danhm nxtynbw0y nnzb0y2g2 ndq3mkvfv
- `slice/case-facts`: njmxs004w
- `slice/case-document`: nacsc5zn1 npm2gc6pc
- `found/reading`: nc94tqyb9 n98w20rpg
- `slice/action`: nrc1mh7ag nneeqyyyj
- `slice/case-judging`: ntq7z3j2m
- `slice/filings`: nycr84pmv nn26qb5gn nd769mwqm npkrne1nr n4n4mt5xs nb42zqkk4 nhhkz177h

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
