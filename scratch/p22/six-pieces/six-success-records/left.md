# six-success-records: left (26 December 2026, 17:15 UTC)

**Landed for merge as pull request 912 (18:25 UTC), main merged in at 888; nothing below is still to do for this branch, but the notes for claude/w14-litigation-holds.**

Nothing is left to write. Merged in: claude/sm-22-b (7dba5165a), claude/w13-case-checks (37101bb12), origin/main (400f99df0). Not pushed.

1. **Lands after claude/w13-case-checks**, which it holds; `git merge origin/main` then.
2. A blind reader for what is new and unread: `packages/slice/success-records/src/rests.ts`, `sees` and `restsOn` in `src/for-cases.ts`, `expunged` in `src/moved.ts`, and `mayShowCited`/`standsStill` in `packages/slice/case-checks/src/copied.ts`. design.md beside this says how it was meant. Unread before that: the mends of sm-22-b's second check (2c6a943b5), and af911e019.
3. pr.md beside this is the description; its [LANDER: ...] marks are to be filled.
4. Notices to close with the pull request's number: nhycx3q0h, and those pr.md names. The five open on slice/case-checks are claude/w13-case-checks' own.

**When claude/w14-litigation-holds merges this in,** `git merge-tree` shows conflicts in five files. In `src/for-cases.ts` and `tools/world-stances/src/reevaluating.ts` take this branch's whole (add `jurisdiction: w.jurisdiction` to `startDocket` in the second, if its docket asks for it). In `app/plane/src/compose.ts` take `registerDeterminations(checking, determinationsForCases(successes))`: the line `movedAfter: () => null` goes, since `nscep1k0p` is met. `own.ts` and `edge/words` `items.ts`: both sides' lines.
**Left out, since it needs slice/action* or slice/litigation-holds:** `registerOwnActs(successes, ownActsReader(...))`, `registerRemovedUnderHold` from `successesExpungedUnderHold`, and `src/holds.ts` of app/plane. All three stand on claude/w14-litigation-holds.
**When claude/w13-case-preparation merges this in:** the slot in its tests' world gives `restsOn`, and the root gives `slice/determinations` the held cases in place of the stand-in `heldCases`.

**After the blind check (V1 to V6, A1), 26 December:** mended on this branch and pushed; `contract.ts` of slice/case-checks has `words` in `movedAfter` and `removed` in `restsOn`, `CasePins` holds `causes`, and slice/determinations tells `cause_expunged`. claude/w13-case-checks has moved on (8dc70e220) since it was merged in here: merge it or main again before landing.
origin/main (2fa026889) now holds claude/w13-case-checks and claude/w13-case-preparation. `git merge-tree` with it conflicts in six files: app/plane/src/compose.ts, slice/determinations (CLAUDE.md, contract.ts, src/norms.ts, src/reading.ts, test/workers/support.ts) and tools/world-stances/src/reevaluating.ts. In that merge the slot in the tests' world of slice/case-preparation needs `restsOn`, and the unit's page must say so in place of "On branches". Until the merge, `canon merged --dry-run` says of slice/case-checks "who must act is not stated": that was so before the mends too.
