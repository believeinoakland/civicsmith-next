# n8qqnrppr step A, and nvm8dm6fc: both built, 31 December 2026
Branch claude/sm-b21-places, head 708d529e06, pushed.

## Built
found/passages (src/ref.ts, src/a1.ts, extent.ts), substrate/{ties,entities,time,calendar} (src/shapes.ts `passage`), slice/registers (settling.ts `placed`), slice/action-dates (basis.ts `citesRead`, proposals.ts `placed`), slice/citing (suggestions.ts `placed`), slice/plan-replies (proposals.ts `placed`; also what an adopted option keeps as proposed), intake/interpretation (kept.ts `placesRead`, proposals.ts, filing.ts), intake/withholding (redacting.ts `flagsRead`). Must act: docs/engineering/slices/port/owed/places-borne-out.md.

## New test files, each run once and green
found/passages/test/ref.test.ts; test/places.test.ts of ties, entities, time, calendar, withholding. The four of substrate prove `passage()` of shapes.ts, which every act goes through (searched by grep), not a row in the store.

## The second writer, same day
All five cases of section 6 are written, one file each (test/places.test.ts): slice/registers, action-dates, citing, plan-replies (with `cites: null`), intake/interpretation (`placesRead` for each kind; an old open proposal sent back unchanged). New keeper found and mended: slice/register-imports (`placed` in src/settled.ts, at planRun and againRun). Unit 2 (nvm8dm6fc) is built: slice/looks src/shapes.ts, slice/steps src/finds.ts, a places.test.ts in each. All eight files passed on their first run (`pnpm once`). Types pass in withholding, interpretation, registers, action-dates, citing, plan-replies, register-imports, looks, steps.
tsconfig.json of withholding and plan-replies now names found/passages, which the first commits left out.

## Old cases
Searched and changed: pr.md, last section. Searched and found to hold: slice/find ("whole", "paragraph 1" asserted nowhere), intake/text, intake/acquisition, registers evidence:123 (a removal, not a flag), citing, plan-replies. interest-checks' `onPage` has the old off-by-one, but none of its cases asserts it. Read since: slice/reevaluation (a true `¶1`), slice/standing (compares the place's kind alone), slice/following (`whole` is asserted nowhere), slice/register-imports (`The page` is asserted only as taken): all hold.

## To run (none has run), after the reader's findings
found/passages, substrate/ties, entities, time, calendar, money, money-sums, organisations, people, contracts, intake/interpretation, intake/withholding, slice/registers, register-imports, citing, plan-replies, action-dates, looks, steps, export.
By hand, their own files unchanged but the behavior behind readExtent moved: intake/text, slice/find, intake/acquisition.
Types of the packages above these weren't checked beyond the ones named; no contract's type changed.

## For the reader
- looks: an old look at a passage keeps its old key and isn't found by a new one; a look that a step kept with a place that is none, not yet taken by the log, would be refused there (nothing is installed).
- LOOK_DEPTH_MAX still bounds what is sent, though no true place nests past three.
- ref.ts: the closed list NAMES/SAYS has more readers' words than paper-read lists, taken from found/formats: `text box N`, `drawn text N`, `shape N`, `section N (even|first) header|footer`, `headers`, `document`, `WordDocument`, note separators, `(comment)`, `(description)`. And a comment's slide number, or a tracked change's paragraph, doesn't stand in the fields: a number of up to 10 digits passes there.
- withholding: judged in the act, since test/shapes.test.ts sends `{}` as an extent through the parser.
- filing.ts: the agenda item's number is no longer in the place at all. Weigh whether a member still sees of which item a file is.
- Old rows found by whole JSON (pr.md ruling 7): three places that the papers didn't name.
- A like hole beside this, not mended and no notice raised: a flag's `{at: "metadata", field}` takes any text (withholding src/values.ts `removalPlace`), kept and told to all, and FLAG_FREE_WORDS names only `reason`. It needs a flaw notice on intake/withholding `flagForRedaction`, or a mend; the coordinator's to say.
- `canon merged --dry-run` raises one notice that isn't this unit's: slice/case-checks, from the base.
Needless runs: 0.
