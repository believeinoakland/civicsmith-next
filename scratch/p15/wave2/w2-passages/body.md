`kernel/passages` gets its code: whether a passage is held, seen and citable, what newer document holds it, and what rests on documents about to be limited. The third piece of the record's family in wave 2 of the splits (`docs/engineering/slices/splits/ORDER.md`; harvest map §6 items 525, 528, 529, 531 to 533), after #482 and #495.

## What it does

- **`packages/kernel/passages`:** the contract is the one written on paper, word for word, each function bound (18,966 bytes). `src/passages.ts`, `newer.ts`, `bounds.ts` and `outside.ts` are moved from `kernel/record`, changed only in their imports and the first word of error texts. `src/outcome.ts` makes the two result shapes.
- **`packages/kernel/record`:** the two sections, the four modules and the dependency on `found/passages` are gone. Its contract is its paper but for bindings, formatting and the order of one re-export, and is within the limit again: 89,053 bytes, from 106,662.
- **`edge/words`, `app/plane`:** tests alone. Eight types are listed under their new package, and `kernel/passages` is among the plane's libraries. No wording changes.
- **`tools/template/README.md`,** point 4, names `kernel/passages`. Both papers leave `splits/contracts/`.
- No user's code changes: each took the 25 items from `kernel/passages` already.

## How it was checked

A blind check found three points, all settled: the list of packages whose comments go stale was completed, those comments are told by notice and not edited here, and the case of `documentOutside` no longer proves `seenOutside` again. The cases about passages moved with the code; the record's tests now ask `openVersionReader`, `seenOutside` and `citedOutside` themselves. `pnpm check` of the four packages passed; after the check's corrections, which touched `kernel/passages` alone, that package's passed again. `tools/template` wasn't run, since only its README changed. `ci` runs the rest.

## Contract changes, and who must act

None beyond the paper, and no code of a user must change. The merge raises ten notices, all for words that still say `kernel/record`: `substrate/entities`, `substrate/ties` (two), `substrate/analysis`, `intake/capture`, `slice/content`, `found/passages`, `kernel/ops`, `substrate/norms`, `substrate/time`. Each is stated in `docs/engineering/slices/port/owed/w2-passages.md`, "Must act".

## Technical decisions, as the text of a harvest map §6 item

> **`kernel/passages` stands on two packages of the record's family, and has test support of its own** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). It carries out items 528 and 529. (1) It takes the hold, the places and the kinds of row from `kernel/record-declared`, as its paper does, and from `kernel/record` only `openVersionReader`, `seenOutside` and `citedOutside`. *Tradeoff:* two dependencies, where `kernel/record` passes most of those items on and one would do. (2) Its tests have a `support.ts` of their own, cut down from the record's, since `tools/world` stands on slices above the kernel. *Tradeoff:* some 300 lines are alike in two packages. (3) What the record promises of being seen or cited from outside is proved in the record's tests alone; `documentOutside` is proved only in what it adds: an asked document goes, even one already limited, and any other is `hidden` or `apart` as the record says it is seen. *Tradeoff:* a break in how the two fit shows only as far as the cases that go through both.

## Notices

Met, to be closed by this pull request:

- `kernel/passages`, all 30, the division of the entries: `n0918rf33`, `n0rjp036x`, `n2bmghq73`, `n2pbpnxwv`, `n50v0gywk`, `n806ajqzt`, `na0dc09nf`, `nb3g5ag35`, `nbq7j1aw9`, `ncmpxhsa3`, `nd2a1rpwz`, `ndbkg63tk`, `nfv0hthh3`, `ng8smqs54`, `ngwqdf1dn`, `nmda6hfq2`, `nmrfpr29m`, `nn9qcgxgm`, `nncztad9j`, `nqqj9n08v`, `nrw5z4w6q`, `nsbwx01bw`, `nsd25nv1b`, `ntzt39q1d`, `nvqq3cac3`, `nw30h8829`, `nwyqmmtrw`, `nx7zyczqh`, `nxtbfnbd8`, `nyx2xr6p6`. The keys in both `CLAUDE.md` files are the canon's (`canon package-keys --check`).
- `kernel/record` `n56ggyk8a` (item 556, a source's tables): asks nothing of the record, which keeps no source's table.
- `kernel/grammar` `ncpfvrevj` (`writeDocument` and numbers in digits): already mended on `main` by #495 (commit 1e27b21e).

Left open, on packages whose code this branch doesn't touch, or on a rule its change doesn't reach:

- `app/plane` `n2ajsad55`, `npkpqvx27`: item 556 needs an export class for a source's tables, which `OWED.md` has with `kernel/store` and `kernel/provenance`. Here only a list in one test of the plane changes.
- The two kinds of a team's copy (item 556), in packages not touched: `nth26ce81`, `n4hm1vaqs`, `nc81j0dzq`, `nzc2vycb5`, `n3vnae3ns`, `ng9whkjat`, `nmdz5sztv`, `neqnpx95g`, `nzk02016z`.
- An AI that isn't listed (item 534), the AI accounts' packages: `njc92xw4h`, `nrqxn8dxj`, `ne2r2j8zp`.
- A member's sight of their own cover (item 543), `kernel/authority`: `n44x1xgev`, `nqpdcgc5e`.
- `intake/capture`, how a capture is told (wave 4): `nee07ts06`, `n9n5sk9q0`, `njh20b4hs`.
- `intake/fetch`, sign-ins of a member who left (wave 3): `n5maxxv4s`.
- `kernel/provenance`, two arrivals in one instant (wave 3): `nt24c0r7d`.
- `slice/action`, not built: `nrc1mh7ag`.
- `slice/contradiction`, a first act on a hidden project's find (wave 9): `n0febwv3y`.
- `slice/docket`, placing an entry (wave 10): `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`.
- `slice/filings`, not built: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`.
- `slice/following`, its own acts (wave 8): `n115fsra4`, `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`.
- `slice/inquiry`, questions and their legs (wave 8): `nwzbapbnm`, `nwn652cc4`, `nmrthqe10`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae` (it rests on the record's `purgedBundle`, which is as it was; the mend is inquiry's).
- `slice/looks`, a name in the log of looks (#403, wave 4): `njkw330j4`.
- `slice/publication`, court orders by fingerprint (#401, wave 5): `nsge677kq`, `n66wnxbqy`, `n8a83rg7f`.
- `slice/registers`, imports and rows (wave 9): `n5xgxk5p4`, `neef2n7at`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`.
- `substrate/analysis`, `substrate/norms` (#396, waves 4 and 5): `ndr821k2t`, `n6a7ev269`, `nq7rqpe67`.
- `substrate/time`, events and dated facts (wave 3): `n7tfaedzg`, `namzcrbh7`, `n6kdt9e6v`, `n800w5111`, `nyxxf5yaz`, `nj4eqstbz`.

## Left open

Known faults: none. Questions for Bob: none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emDHMLoJeBT5yxNYfq
