# w6-pieces, for the description of `claude/w6-family`

## What it does

The papers of `intake/text`, `intake/interpretation` and `intake/acquisition` are their contracts. Each item is bound: the declarations, the readings, the id kinds and the constants truly (`src/declare.ts`, `src/readings.ts`, over an empty `src/tables.ts`), every other to `later` of `src/later.ts`, which throws once it is called. The earlier package went whole. `CLAUDE.md`, `package.json` and `tsconfig.json` of the three are new.

## How it was checked

- `tsc -b` in the three folders passes, so every item of another package that they import is there; Biome passes. No test was written or run.
- By a script, the contracts are the papers word for word but for the binding and the one change below.
- By a script, every name that a user imports from the three is there, but for `NothingReads` in `slice/find` (`contract.ts`, `src/tally.ts`), which comes from `intake/text` with the landing.
- The key lists match the canon. `canon merged --dry-run` raises only what "Must act" names.
- `app/plane`, `tools/world-acquisition`, `edge/words` and the users were not type-checked: they are the family's.

## Contract changes

Against the papers, one, comments alone: `PlaceMalformed` of `intake/text` tells the field at fault and why as the facts `field` and `reason`, and `PlaceFinding` no longer says that an op tells nothing of it. The paper rested on `found/passages` saying no more of such a place than that it can't be read; `readExtent` gives both. Who must act on the three contracts is in `docs/engineering/slices/port/owed/w6-pieces.md`.

Bytes: `intake/text` 88,814 (about 89,920 once bound to its code), `intake/interpretation` 79,424, `intake/acquisition` 67,564.

## Technical decisions (text for harvest map §6)

**The contracts of `intake/text`, `intake/interpretation` and `intake/acquisition` stand before their code** (a session, under Bob's delegation, items 208 and 243; none of it Bob's words). (1) An item without code throws `isn't written yet` when it is called and not when it is loaded, so the three type-check and load from the start. *Tradeoff:* an op or a kind of work not yet declared is a function meanwhile, so whoever reads its description at load fails until it is written. (2) A place that can't be read is refused with its field and the reason, by the names that `slice/content` uses, against the paper, for `ktanx7`. *Tradeoff:* `intake/text` comes within about 80 bytes of the 90,000 past which a contract is cut again. (3) How many lines a roster's or a chart's reader left unread stands among the document's facts, with no word more in the contract.

## Left open

- **For the coordinator:** `linksOf` of `intake/review` admits a member's session and the assistant alone. `intake/interpretation` needs it in the scheduler's calls, to leave a web page's own menus out of an agenda's files, as `InterpretStands` promises. Recommended: it admits the scheduler too, one word in its declaration and one in its comment. The other way, `scanPage` of `found/html-capture`, knows a menu by its place alone, and would be a second holder of the fact. Until it is settled that promise can't be kept, so it is settled before the landing.

Questions for Bob: none.

## Notices

Each was read. Raised by the folds that divided the packages, and met by the new contracts and key lists; close with a glance:

- `intake/text`: `nkjmwtz1a` `n29rdg0dz` `n3jc3t3vb` `nbs09pxrx` `nm5sxraqa` `nmtf0g3gw` `nn21brz42` `nnx6csvfh` `npfnty8qa` `ns1zftr11` `nwjv0pbqz`
- `intake/interpretation`: `nf9yehsb4` `n286kmfyc` `n2dsxymen` `n3ec45zjm` `n3y8gyrc7` `n7ew9xpbm` `n7j5zk36k` `n9xgr4svz` `n9z39cw1c` `na3v7dy9v` `ncg7yh7c5` `ncrrwb9n9` `nj190f7e7` `nmqdxgxfq` `np3hc0qhv` `npjxhbwzj` `nt8deptd8` `nx6bshbqg`
- `intake/acquisition`: `n0zwtcdgs` `n16wwxr31` `n1n934d00` `n1vx0023r` `n3cx6qkb4` `n3fb9sseh` `n5k92fahz` `n736zarn5` `n7zyr13hm` `n9k6705yy` `na52qc09t` `ngg835nez` `nh24jx2ad` `nh6w8rn87` `njvvn30w9` `nkcfmkmbt` `nnhw9c918` `nqekvn6rt` `nt0sv4cvt` `nt7g2rpeq` `nvye54je8` `nw7cv1jk9` `nyt1p95n2` `nz97qgqbb` `nzg5cefm2`

Left, since only the code can meet them; the contracts say what each asks:

- `ndm92jdry` (what leaves in either kind of copy): the tables' export classes, in all three.
- `nr3kac6vw` (telephone numbers in what a document names): `intake/interpretation`.
- `nnht6tt7j` (what a refusal tells): all three.
- `n3k6yxaec` (lines unread of a roster or a chart): `intake/interpretation`.
- `nhr1jhs38`, `nyk9znq5d` (`r90enf`, no floor until one is measured): `intake/text` and `intake/interpretation` drop nothing by a floor.
