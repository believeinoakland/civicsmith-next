# claude/sm-b27-unpaid, head 99b3cea9f1, on claude/sm-b26-joint 0e45a8bb59
Ran:
- types of substrate/obligations, substrate/obligation-forms, edge/words, ui/subjects and what they rest on: pass. A first run failed on a missing import (`ObligationFields` in stands-on.ts), from an edit script of mine that had stopped half way.
- `pnpm once packages/substrate/obligations/test/unpaid.test.ts`: 4 of 4 pass, the first run.
- Biome, package-keys, `canon merged --dry-run`: clean.

To run, once, by the reader, after all mends: substrate/obligations, substrate/obligation-forms, edge/words, ui/subjects.

Old cases: searched, none found that this makes untrue. event-withdrawn.cases.ts has the same rule of "late by a calculation" for a withdrawn event, and that stays as it was.

To look at: the change in O/src/rests.ts:373 (a reader in more than four projects) has no case of its own, as the reading asked one case for the two places in occurrences.ts alone.
For Arch or the coordinator: the exception for a duty that states no amount is reached only after a revision (see pr.md).
