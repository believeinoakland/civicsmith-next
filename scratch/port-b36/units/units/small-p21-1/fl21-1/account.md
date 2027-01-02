# fl21-1: `n6bmcr5dn` mended in `substrate/organisations`

Branch claude/sm-21-1, worktree /home/user/sm-21-1, commit 221ae893f. Not pushed, no pull request.

**Done.** New item `officeActsMark(organisations, office) => string`, beside `officeReadAs`: a digest of the latest act on the office and on each office its corrections lead to. It applies no sight. `officeReadAs` keeps its words and shape. Both go by one following of corrections (`followed` in src/office-acts.ts; `lastOf` is its end). No table, no migration. The contract is 97,186 bytes. The package's CLAUDE.md names the item. The design is in design.md in the scratch folder.

**Never the same mark twice:** acts are only added, with a growing `seq`, and where two marks first differ the later one's act is the greater. `seq` is a declared column of an exported table, so a team's copy put back answers the same mark (`restoreRows` of `kernel/store`). That is read from its contract, not tested.

**The like (rule 10):** none found. Lines and sectors have `linesMark` and `linesAboveMark`, disclosed ties `tiesMark`. `officesAsHeld` and an attestation answer the time of the act. A seeded row doesn't change once filled.

**Contract changes, with users:** `officeActsMark` alone, new, with no user on main. "Must act" says none. `canon merged --dry-run`: "The merge would raise no contract notice."

**Test:** one case in test/workers/lines.cases.ts. Corrected and confirmed again, the mark is another; asked twice with no act between, it is the same. It shows the first also for an office that corrections lead to. `pnpm check packages/substrate/organisations`: 28 tasks passed, 0 failed (128 tests when the file was run). Biome is clean.

**Notices taken:**
- `n6bmcr5dn`: mended.
- `nbva9whz5` (7jqj2r) and `nf2vkkk3n` (4v8k5m): court orders went out of both entries. I read the places in this package that cite them against the new words. None rests on the words taken out, so nothing changes in the code.

**For whoever lands it:**
- One stale citation title is left, in contract.ts above `ContactInText` (vkn739). The canon's 2807jn asks that a change to the package rewrite it; this task said to change no other contract item, so I left it and mended the same title in src/contacts.ts and two test files. To mend it: replace "and none is published, but for a home address in two cases" by "and none of a person's is ever published", and add to "Must act" `ContactInText` -> none.
- claude/dt-1 isn't on GitHub, so I haven't seen its `DeterminationMark`. The page docs/engineering/slices/port/owed/fl21-1.md gives the line, written against src/spelling.ts of claude/six-determinations: `officeActsMark(state.given.organisations, office as EntityId),`, with the office as the determination names it, not `officeNow` of it. The names around it may differ there.

**Technical decisions:**
1. The mark moves with every act kept, as the notice and the task ask, so also when an office never corrected is confirmed for the first time, though `officeReadAs` answers the same. *Tradeoff:* a held check that rests on that office is then void and must be run again, though nothing it states changed. Confirming an office already confirmed, or correcting one to the same office again, keeps no act and moves nothing.
2. The mark is worked out at each asking, not kept in a row. *Tradeoff:* one indexed read for each office on the way, as `officeReadAs` makes, and nothing to keep in step.

**Questions for Bob:** none.
