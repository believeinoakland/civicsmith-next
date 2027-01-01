# places: n8qqnrppr step A (stays open), nvm8dm6fc, nnyvf4vgz, nm3f4yw4a. 31 December 2026
Branch claude/sm-b21-places. In it: claude/sm-b21-standard, and claude/sm-b20-kept at f5a8de9595 (lands first). Page: docs/engineering/slices/port/owed/places-borne-out.md. `canon merged --dry-run`: nothing "not stated"; its one notice (slice/case-checks, isRuleToldOtherwise) is b20-kept's.

## To run (no whole suite has run)
pnpm check packages/found/passages packages/substrate/entities packages/substrate/ties packages/substrate/time packages/substrate/calendar packages/substrate/money packages/substrate/money-sums packages/substrate/organisations packages/substrate/people packages/substrate/contracts packages/intake/withholding packages/intake/interpretation packages/slice/looks packages/slice/steps packages/slice/registers packages/slice/register-imports packages/slice/citing packages/slice/plan-replies packages/slice/action-dates packages/slice/export packages/ui/subjects packages/ui/matter

`ci` alone: intake/text, intake/acquisition, slice/find and every other package that stands on `readExtent` (their code isn't changed, and their old cases were read), app/plane (no line of this unit any more), edge/words (its changes are sm-b20-kept's, which lands first, as are those of kernel/work, guides, litigation-holds, question-keeping, standing-acts and sweeps), and worker.md's list.

## The third writer: read-1.md's mends
F1, F2 as the reader has them. F3 likewise, `flagsRead` now `removalsRead`. F4 otherwise: the reader's `isOnePlace` misses envelopes and names two pictures share, so ui/subjects uses `canonicalExtent`; ui/matter has the expression alone, since an import needs its package.json, to which Port's yes doesn't reach. nnyvf4vgz as it was built then (`registerHiddenFields`) is taken out again by the second reader: read-2.md.
Run once and green: ref.test.ts, withholding places.test.ts and held-places.test.ts, ui/subjects one-place.test.ts. Types pass: found/passages, edge/words, intake/text, withholding, app/plane, slice/case-checks, ui/subjects, ui/matter. Needless runs: 0.

## Built
found/passages (src/ref.ts, src/a1.ts, extent.ts), substrate/{ties,entities,time,calendar} (src/shapes.ts `passage`), slice/registers (settling.ts `placed`), slice/action-dates (basis.ts `citesRead`, proposals.ts `placed`), slice/citing (suggestions.ts `placed`), slice/plan-replies (proposals.ts `placed`; also what an adopted option keeps as proposed), intake/interpretation (kept.ts `placesRead`, proposals.ts, filing.ts), intake/withholding (redacting.ts `removalsRead`). Must act: docs/engineering/slices/port/owed/places-borne-out.md.

## New test files, each run once and green
found/passages/test/ref.test.ts; test/places.test.ts of ties, entities, time, calendar, withholding. The four of substrate prove `passage()` of shapes.ts, which every act goes through (searched by grep), not a row in the store.

## The second writer, same day
All five cases of section 6 are written, one file each (test/places.test.ts): slice/registers, action-dates, citing, plan-replies (with `cites: null`), intake/interpretation (`placesRead` for each kind; an old open proposal sent back unchanged). New keeper found and mended: slice/register-imports (`placed` in src/settled.ts, at planRun and againRun). Unit 2 (nvm8dm6fc) is built: slice/looks src/shapes.ts, slice/steps src/finds.ts, a places.test.ts in each. All eight files passed on their first run (`pnpm once`). Types pass in withholding, interpretation, registers, action-dates, citing, plan-replies, register-imports, looks, steps.
tsconfig.json of withholding and plan-replies now names found/passages, which the first commits left out.

## Old cases
Searched and changed: pr.md, last section. Searched and found to hold: slice/find ("whole", "paragraph 1" asserted nowhere), intake/text, intake/acquisition, registers evidence:123 (a removal, not a flag), citing, plan-replies. interest-checks' `onPage` has the old off-by-one, but none of its cases asserts it. Read since: slice/reevaluation (a true `¶1`), slice/standing (compares the place's kind alone), slice/following (`whole` is asserted nowhere), slice/register-imports (`The page` is asserted only as taken): all hold.

## For the reader
- looks: an old look at a passage keeps its old key and isn't found by a new one; a look that a step kept with a place that is none, not yet taken by the log, would be refused there (nothing is installed).
- LOOK_DEPTH_MAX still bounds what is sent, though no true place nests past three.
- withholding: judged in the act, since test/shapes.test.ts sends `{}` as an extent through the parser.
- Old rows found by whole JSON (pr.md ruling 7): three places that the papers didn't name.

