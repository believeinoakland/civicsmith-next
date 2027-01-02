Calculation, Person and Offices show what the packages beneath newly tell, and four flaws found beneath on the way are mended here.

## What it does

- **Samples:** drawn from a table's rows with nothing frozen first, and read back by `readDraw`: question, seed, size, who and when, and each thing with every visit, 25 to a page. The samples of one table or set are listed with it, and every sample on `/app/calculation`.
- **Tables:** listed on `/app/calculation`, and one is chosen for an input cell. A frozen list of uses of powers is told as that.
- **Spreadsheets:** worked out again, each time listed, and accepted with a reason whatever is found. The one kept with the acceptance is marked for every member.
- **Person and offices:** what was removed for good is shown, and an office says where it came from, in People, on its page and in an organization's list.
- **Beneath:** `substrate/analysis`' `Workbook` says which recompute was kept with its acceptance (`atAcceptance`), and `not_computed` stands in `Recompute`. In `substrate/datasets`, a frozen table of uses has no capture and no extent, and `drawsHeld` lists every draw the call may see.
- Mended on the way: a visit's month cut to a wrong day; a disagreement between visits not told; an empty cell drawn as empty where it couldn't be read; codes shown without words.

## How it was checked

- `pnpm check` of `ui/subjects`, `edge/words`, `substrate/datasets` and `substrate/analysis` passed after the last change to each, with main merged in. `pnpm typecheck` passed for the whole repository after the merge that had a conflict; main was merged in once more since, without one.
- A blind checker read the unit before the four mends beneath; its ten findings are fixed. The mends beneath came after, and are held by new tests: the sight and paging of `drawsHeld`, a workbook worked out before and after its acceptance, a table of uses, and the two screens.
- The pages were looked at in the browser at both widths before those mends. The list of samples and the mark on an acceptance were not.

## Contract changes, and who must act

- `substrate/analysis` `Recompute`, `Workbook`; `substrate/datasets` `Table`, `drawsHeld`: `ui/subjects` and `edge/words` are brought into step here; nobody else must act. `ui/find` and `substrate/analysis` read neither a table's capture nor its extent.
- `substrate/datasets` `Estimate`: a reworded canon title. Must act: none.
- `ui/subjects` `people`, `person`, `calculation`: comments alone. Must act: none.

## Technical decisions (text for a harvest map §6 item)

**A sample, a table and a spreadsheet's acceptance are read back from the record, and never kept by the screen.** 25 December 2026, decided by the session (technical; from the notices `nk0p4bban`, `nfw42yhya`, and four flaws met on the way). (1) `Workbook.atAcceptance` is a place in the list of recomputes, not a copy of one. Tradeoff: it means something only beside that list. (2) A frozen table of uses answers `null` for its capture and extent. Tradeoff: every reader must allow for `null`, but none can take what stood there for a document. (3) `drawsHeld` lists all draws by the sight `readDraw` has, the last first. Tradeoff: each draw's visits are asked about to judge its sight, a page at a time. (4) After a spreadsheet differs, the page says only that something beneath it changed (`2r71bh`); the difference is in its list. (5) One not worked out here shows why and no counts, since six zeros would read as findings. (6) A row shows 12 cells openly and folds the rest. (7) A visit is counted for the things on the page now shown, which the form says. (8) Removals are a list under Correction, with no marker where the thing stood, since the reads don't say where. (9) A code of the file's reader that has no words is shown as it is. Reading: the contract allows any owner's code there. Reading: "No sample that you can see", and the like, stand wherever a list is empty, so that nothing hints at what is hidden (`77a2gt`).

## Left open

Nothing is owed by others (`docs/engineering/slices/port/owed/sn-subjects.md`).

Known faults of this branch: none. Questions for Bob: none new; `qkfafhpsp` stands, and is built as item 609 (2) has it.

## Notices

- Met here: `nk0p4bban`, `nfw42yhya`, `n6g23efsd`, `n0p5n3k54`, `n3g0cjzyg`, `nznx2jrak`, `n2ra7kejd`, and `nxshjf5ht` (the estimate's comments and cited titles say it as reworded; the code already did).
- Landed past, in a package this branch changes: `n09de5ydk` (`substrate/datasets`, `supersessionsOf`). Which of two tables supersedes the other is a flaw already on main. This branch changes nothing of how it is decided, and its mend, by the dates that documents state, is a job of its own.
- Landed past, flaws and requirements of packages that these only use or word, none of whose code the branch touches: `substrate/entities`: `nxztk9rnq`; `slice/content`: `nnvqx8dy3`; `substrate/money`: `nzc6x7mf5`; `slice/following`: `n115fsra4`, `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `nm7bt8c7x`; `slice/registers`: `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`; `slice/operations`: `n5ae0wmy8`, `npecr7ev7`, `nka9vbk56`, `nhdkf31v4`, `naj2pg6qt`; `intake/acquisition`: `nr3kac6vw`, `nnht6tt7j`, `n0zwtcdgs`, `n1n934d00`, `n3cx6qkb4`, `n7zyr13hm`, `na52qc09t`, `njvvn30w9`, `nnhw9c918`, `nt0sv4cvt`, `nt7g2rpeq`, `nz97qgqbb`, `nzg5cefm2`; `kernel/provenance`: `nc81j0dzq`, `nzc2vycb5`; `slice/case-facts`: `njmxs004w`, `nce1g47p3`; `slice/public-read`: `nkj0kn8ec`; `tool/case-checker`: `nq2hqr0zk`; `intake/source-parts`: `nbewfkkmk`; `slice/action`: `nrc1mh7ag`, `nneeqyyyj`; `slice/bias`: `n3nphjad9`; `slice/case-document`: `nacsc5zn1`, `npm2gc6pc`; `slice/case-drafts`: `ny036h6wr`, `nhaf189te`, `n4wt9zenx`, `nk27zmq85`; `slice/case-judging`: `ntq7z3j2m`; `slice/contradiction`: `n0febwv3y`, `np4yqcjs2`, `nvjy63jwf`, `n8r6sp0a0`; `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`; `slice/export`: `n3f7kadte`, `ng9whkjat`, `nmdz5sztv`; `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`; `slice/import`: `nwyam7e8z`; `slice/inquiry`: `nwzbapbnm`, `nwn652cc4`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `np5jffa8d`; `slice/network`: `nhznt452y`; `slice/restore`: `n049b2t3n`, `neqnpx95g`; `slice/projects`: `njmekaycm`, `ndqwb1yt1`.

---
_Generated by [Claude Code](https://claude.ai/code)_
