A court's order no longer removes anything from what is published. In the published scope, the one ground left is that a document is unlawful to hold: that document is destroyed, with any table or figure made from it, and the edition stays (items 727, 731, 734 and 772; canon `693q64`, `7jqj2r`).

## What it does

- **`kernel/store`:** in the published scope `expunge` is admitted for `unlawful_to_hold` alone; any other ground, a court's order too, is refused with `table_unreachable`. `deletePublishedFile` takes `UnlawfulToHold` alone.
- **`kernel/record`:** the same rule where the record expunges a bundle; any other ground is refused with `editions_stand`.
- **`kernel/record-forms`:** the comment of `EditionsStand` says so.
- Every citation of the retired `mtb4xp` in `packages/` and `tools/` is out, and no comment speaks of an edition deleted whole.
- **Kept:** a member may still remove something from the team's own record on a court's order (`9vk4q9`), so `CourtOrder` and `ExpungeGround` stand. How tombstones are written and read is unchanged, so one written earlier on an order should still read; this was seen by reading the code, and no test shows it.

## How it was checked

- `pnpm check` passed on the three packages at 40be7376b. Only comments, a CLAUDE.md and the unit's page changed after it, so it wasn't run again. Biome is clean at d52fc68cd.
- Three tests changed and were renamed; none is new. They now ask for a court's order in the published scope and expect a refusal. Two assertions about `ground_incomplete` went, because an order there is refused before that check; other tests still cover the code.
- A second agent checked the build and found three wordings to mend and no fault in the code. All three are mended.
- `canon merged --dry-run`: "The merge would raise no contract notice." `canon package-keys --check --since origin/main` finds nothing out of date.
- origin/main at 0f8cf2e6e was merged in without a conflict, and the two sides share no package, so no package was checked again; `ci` runs the rest. After it, no caller gives `deletePublishedFile` an order, none expunges in the published scope, and `mtb4xp` is cited nowhere. The dry run, the key lists and the notices were asked again, with the same answers.

## Contract changes, and who must act

| Item | Change | Must act |
|---|---|---|
| `kernel/store` `deletePublishedFile` | its ground is `UnlawfulToHold` alone, and its comment | nobody: `slice/publication`, its one caller, gives that ground alone |
| `kernel/store` `expunge`, `FilesStand`, `deleteUnnamedFile`, `GroundIncomplete` | comments. `expunge` also behaves differently in the published scope, as above | nobody: no package expunges there |
| `kernel/record-forms` `EditionsStand` | comment | nobody: no package keeps a bundle of the record in the published scope |

## Notices

This closes `n2qfkhbnv`, `ne7nsrbde`, `ntzaj0qr3`, `ndmq0sjcq`, `nm7pws44q`, `ne47fm3ct` and `nfgc61zfm`, each met whole. No other notice stands on the three packages.

## Technical decisions (text for a harvest map §6 item)

> **Only a document that is unlawful to hold is destroyed in what is published** (26 December 2026, decided by the session; it carries out items 727, 731, 734 and 772 in `kernel/store`, `kernel/record` and `kernel/record-forms`). (a) *The kernel refuses, not only its callers.* In the published scope the store and the record admit `unlawful_to_hold` alone. Tradeoff: if a second ground is ever ruled, the kernel's contract has to change, which raises notices for its users. (b) *`deletePublishedFile` still answers `ground_incomplete`.* Its type now admits one ground, but a ground read back from a row and cast could be another, and then the file stays. Tradeoff: the code's name fits this meaning less well than its first one, so its comment says both; a new name would have meant a change in `slice/publication`, which compares it. (c) *Removal from the team's own record on a court's order stays,* with `CourtOrder` in `ExpungeGround`. Reading: the three rulings are about what is published, and `9vk4q9` still names the ground. (d) *The kernel doesn't judge that one document alone goes, and never a whole edition.* It sees keys and digests, not editions, so the package that owns the type judges it before it asks, and the comment of `EditionsStand` says so. Tradeoff: that half of `693q64` rests on `slice/publication`.

## Left open

- `OWED.md`'s row on court orders for these three packages is met, and comes out when the records are next brought up to date.
- `OWED.md` asks for a stated type on `FILE_PART_MIN` with `kernel/store`'s next change. It isn't taken here, since this unit changes only what the rulings touch.

Known faults: none. Questions for Bob: none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
