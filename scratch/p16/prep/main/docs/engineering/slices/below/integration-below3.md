# What the slices' level 0 needs, in the kernel, the foundations and the substrate: integration

Branch `claude/below3` starts from `claude/below2` and merges, in order, `claude/below3-access`, `-store` and `-found`. Each has its report (`below3-access-port.md`, `store-port.md`, `found-port.md`) and its blind verification beside this file. The merges had no conflict; no unit added a package, so the root `tsconfig.json` and `pnpm-lock.yaml` are unchanged.

## Made here so that the units fit

- **`kernel/instance`.** The team's description (access) has a table whose rows are exported, so it now has a reading among `INSTANCE_READINGS` (store). Without it the package's own test fails.
- **`slice/looks`, contract.** A purged document withholds a look from every member, whether or not it had been open to the team; only a read with no member behind it sees the look, marked (`arfayn`, as changed on 22 December). `expungeWords` gains `hold_in_place` and `hold_unknown`, and says that the hold is asked of the whole store, since the words belong to no bundle (`5qbxm3`).
- **`intake/fetch`, contract.** `AttestFailure` gains `other_request`, for a timestamp that echoes another nonce than the one sent (found).

## Checked

The whole tree type-checks and Biome is clean on what changed. Two branches changed `kernel/authority`, `kernel/credentials` and `kernel/instance`: their tests were run once and pass (106, 107 and 45, as the runner counts them). `slice/looks` and `intake/fetch` hold only a contract, with no test. The rest is left to `ci`.

## The finished substrate, and `main`

`origin/main` was merged; its one conflict, two comments of `slice/looks` on what a purge leaves, takes `main`'s fuller words. Then `claude/below2` as it stands with its last four units (`82ec0cf`): one conflict, a blank line in `kernel/dimension`'s `src/grounds.ts`. The tree type-checks. `substrate/organisations` is the one package both sides changed; its tests were run once and pass (108). `../BELOW.md` marks the hold on expunging done.

## The substrate's own changes

`claude/below3-substrate` merged with no conflict (`substrate-port.md`, `substrate-verify.md`). Then `origin/main`, with one conflict and the lockfile regenerated.

- **`slice/looks`, contract.** Both sides had changed `expungeWords`. A lead or a look is refused by the litigation hold (`5qbxm3`); by something purged, the answer stays `not_said` even where a hold kept the words, since a refusal would tell that there were some (`arfayn`; `../contracts/looks.md`).
- **`substrate/time`.** A stage's placed items listed a restricted document's id to a call that may not see it, which the substrate's report found and left. Such a document is now left out as an event is, and the stage reads as if it were not placed (`p80hn5`). *Cost:* a member who may not see the minutes reads them as overdue, as was already so for an event. One case added.

  An instance's connection grades are now read once, not once for each document placed. `ci` first failed on the case of 2,000 cases: its 2,000 placements ran in one turn, so storage could not commit within its timeout. The case now gives storage a turn after each; what it asserts is the same.

The tree type-checks and Biome is clean on what changed. The substrate's branch ran the tests of the eleven packages it changed. Only `substrate/time` changed after that; its tests were run after each of the two changes and pass (151).

## Left open

**Small**
- `kernel/store`: tombstones read by table and key (`../BELOW.md`).
- `kernel/record`: nothing needs `PurgedBundle.openToTeam` any more (Q5 in `../contracts/FOR-BOB-level0-sorted.md` says the same). Drop it, with the marks the purge triggers keep for it, before `slice/looks` is built. Not made here: it changes the record's tables.
- Notices to close with the pull request: on `kernel/authority` nc78gwx87, nqt6y0q30, n52rm1mm2, n6tb7mb4y; on `kernel/store` n0fe3qqwr, n767em0vf, njt3rhq0a, nt3r6qpta.

**For the packages to come**
- Until the package that keeps litigation holds registers its check, every confidential expunging is refused. That package also tells whoever placed a hold, and the administrators, of an expunging that went ahead under it; for another scope's tombstones it needs a reader from the composition root.
- `slice/export` reads `exportPurges` from the position held when a table's first page was taken. Every package above the kernel with a table still states its readings.
- `intake/capture` records a hand-over as `own_browser`, expunges inside `askHold` on the document, and puts every capture's bytes in the captured store.
- `slice/guides`: ten kinds of action have no guide, since no source held here states their routes.
- `AI_LIST_KEYS` is empty until the list key is made; every list is refused until then.

- The composition root registers `lateStage(time)` with bias, a suggestions reader with analysis (until then every member's suggestions are off), and the ten substrate readings with the exporter.
- What hands derivations to looks passes over one that considered no document, since `UnderDerivation` wants at least one.

**Folds** (technical; the code follows each recommendation): `y830vm` and `vkm3zt` to name who the team is; `vh1bas` to ask a guide only for a kind whose routes a source states; `5qbxm3` for rows of no bundle; `y1p6hn` with `5cnh6y`, the directing act never leaving; `jh23xx`, a meeting with no minutes held counts as undetermined.

## For the coordinator

1. **The list key** (`t1np75`, `ryhj7v`): Bob makes it before the first release that ships a list of AIs.
2. **The five procedure guides** (`vh1bas`): should Bob read them once before the first release? They are legal information in Civicsmith's name. Recommended: yes.
3. **A hold anywhere in the team** stops a confidential expunging of a line, person fact, source link, lead or look's words, since these belong to no bundle. Built so, by `6v3f9w`'s rule for what cannot be determined. Members will meet the refusal, so Bob should be told.
4. **A postponed meeting on its old date** (`0sqc31` names only a canceled one): does it owe minutes? Recommended: nothing is overdue for it, and the measure of lateness answers "cannot be told". Today both the stage reader and the measure count it on the old date.
