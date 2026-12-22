# `slice/import`: report of the contract round

22 December 2026, branch `claude/contract-import`. Contract only: every item is declared, none is bound. The package type-checks and Biome is clean on it. No test was run or written (`RULES.md` 6).

**Done.** The package was scaffolded (it did not exist; its entry `vesff0` did, so none was made): `contract.ts` (about 1,660 lines), `package.json`, the two `tsconfig.json`, `CLAUDE.md` with its 12 keys, the root `tsconfig.json` reference and the lockfile. The notes are `import.md`: 38 points a member would meet, 11 choices of structure, what others must change, the folds.

**Canon.** Not folded. The 107 entries cited in the contract carry their titles as they stand today.

**Notices.** None open on this package. No other package was changed, so none of theirs were taken.

**Old tests, for the code's round** (listed by name and by their requirements, not read whole or run):

- *Keep, by behavior:* `import`, `accept`, `withdraw-op`, `flags`, `watch`, `reads`, `regrade`, `rerun`, `matter-stake`, `imported-list`, `calculations`, `g50-import`, `real`; of `accepted-work`: `legs` (now `slice/inquiry`'s), `moves`, `flags`.
- *Drop:* `words`, `voice`, `names`, `declared-ops`, the `fixtures-*` files, `group-fields`' shape checks, `accepted-work`'s `registration` and `promotion`.
- *New:* copies that disagree; a link brought in with an archive unwritten, broken off, or withheld; a forged docket (each `EntryFault`); a withdrawal by an unlisted key; an acceptance suspended and resumed; a hidden project's rerun answered as unknown; a stop at every step of each consumer.

**Contract changes elsewhere:** none made. Five are needed before the code, and are in `import.md`: `kernel/store`, `kernel/provenance`, `intake/fetch`, `intake/capture`, `slice/public-read`. Their users, by `grep` over contracts and `src`:

| Item | Used by |
|---|---|
| `FileKind`, `NamedBytes` | `slice/export` |
| `DirectingActKind`, `ImportedEdition` | `intake/fetch` (with code), `intake/capture` |
| `readPulledPage`, `PulledPage` | none but its own tests; this package |

**Decided.** See `import.md`, "Decided by the session" (16 to 38) and "Choices of structure". Those a second reader should weigh first: 17 (copies that disagree), 24 (a suspended acceptance), 31 (a court order on the publisher), and structure 1 (no kernel project).

**Questions.** None for Bob. Technical, each with what the contract does meanwhile:

1. `c0y74n` is open in the canon and answered by Bob's DEC-96 of 1 October 2026. *Recommend* closing it by that. *Now:* as he ruled.
2. `zp4ajy` says regrade is yet to be built; it is, in the checker. *Recommend* closing it.
3. `ds9cqz`: a hold-off before filling from another instance. *Recommend* none.

**Not read.** The old sources but for the head of `case-import`; the old tests' names alone. Behavior comes from the requirements of both modules, read whole, and Bob's decisions DEC-92, 96, 101, 112, 116, 236 and 374. Of the contracts it rests on, `tool/case-checker` to its opened seals, the slots and readers of the others and the items named. The contracts written beside this one were not seen. The blind check has not been made.
