The three packages beneath wave 11, opened once: four reads that `slice/understanding`, `slice/reevaluation` and `slice/aspirations` ask for, and one class more admitted to two reads of calendar for `slice/projects`. What is owed stands in `docs/engineering/slices/port/owed/w11-beneath.md`.

## What it does

- **`substrate/money`**: `detectorNoticedBy` pages what one version of a detector noticed in a project, exactly what `detectorResults` shows the call, the latest found first, from a new partial index.
- **`substrate/obligations`**: `overdueNow` answers the occurrences that stand overdue as of the call, each worked out at the read under the call's own sight. `obligationsChangedAfter` is a feed of each revision, withdrawal and recorded change of state (new table `changed`, with its migration).
- **`substrate/calendar`**: `progressionsHolding` answers the progressions in a stage of which a document or an event stands, under any id the event answers to. `readInstance` and `instancesFor` admit the scheduler's class.
- **Mended on the way, in obligations**: events since merged count as one use in `usesOfPower`, `linkUse`, a power's count of uses and the exploration (what `ntwnz7hm8` left). `reviseObligation` judges again when another act overtakes it while its passages are asked for, where it threw or revised one withdrawn (found by reading; no test of its own).

## How it was checked

An independent checker read the branch and probed it; its four findings are answered:

- `overdueNow` missed occurrences under a rule whose text changes on a day: mended, with a test.
- `overdueNow` went through everything where few were overdue, or where a rule counts hours: mended. A page of one, over 200, 400 and 800 triggers all met, now takes 861, 1,021 and 996 SQL statements, where it took 862, 1,662 and 3,262.
- `progressionsHolding` did not find an event by an id merged into it: mended, with a test.
- `eventsConcerning` of `substrate/time` costs by all of an entity's events: raised as `n49dy1pnm`, below.

`pnpm check` passed for each of the three packages after its last change of code; since then only comments changed. `main` was merged in without a conflict, and what it brought touches none of the three, so nothing was run again. The key lists agree with the canon.

## Contract changes

`canon merged --dry-run`: the merge would raise no contract notice.

**Must act**

- `substrate/money` * -> none: `detectorNoticedBy` is new and nobody uses it yet.
- `substrate/obligations` * -> none: `overdueNow`, `obligationsChangedAfter` and their types are new and nobody uses them yet.
- `substrate/calendar` * -> none: `progressionsHolding` is new; `readInstance` and `instancesFor` admit one class more, and what they answer their users is unchanged.

The page says the same of what 648 changed in money and obligations, as `n7wcwehw9` and `n5adq6qny` asked; both were closed before this pull request.

## Technical decisions (the text of a harvest map §6 item)

**What stands overdue is worked out as it is asked, and what was done to an obligation is a feed of its own** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). (1) `overdueNow` rests on no stored due date (`7934m1`) and no table of settled ones: evidence answers by each call's sight, so none could tell what a whole team sees. *Tradeoff:* each call reads every adopted obligation once. (2) It goes backward through each trigger and ends its page after some 200 instances. This assumes that under one text of a rule a later trigger is never due earlier, but for 14 days. *Tradeoff:* a page may be short, or empty, and still give a position; an obligation whose every due date is one moment, or can't be told of a day, is gone through whole, as `occurrencesOf` does. (3) *Reading:* "the latest to become so" goes by when the due date ended, not by when it was recorded. (4) It looks in the days `occurrencesOf` reads by default, and two years ahead where the due date is counted from the trigger; a person's obligation under a benchmark is left out, as in `overdueNoticed`. (5) The feed is its own table; what was done before it existed is numbered at the consumer's next pass or the next act told. *Tradeoff:* of those, acts of one second may not come in the order done. (6) `progressionsHolding` takes the call's context, since `substrate/time` tells an event's other ids only to one. *Tradeoff:* it departs from the signature asked, and the paper is changed to match. (7) *Reading:* `detectorNoticedBy` orders results found at one instant by their keys, since the paper fixes no order there.

## What is left open

- For the slices of wave 11, how each takes up these reads: in the unit's page.
- No question was raised for Bob.

## Known faults

None in what this branch adds or changes. By item 533 it lands past these open notices, none on an item it changes:

- `nptfga6r6` (flaw, `overdueNoticed` of `substrate/obligations`): there before this branch. The consumer records a duty due before its trigger only on the trigger's own day. The branch doesn't change which days the consumer looks in, and the mend bears on `occurrencesOf`, `arisingIn` and `everyDutyMet` too, so it is the job after this one, as `faults-now.md` has it. `overdueNow` doesn't have the flaw.
- `n49dy1pnm` (flaw, `eventsConcerning` of `substrate/time`): there before this branch, which doesn't change that package. A window of days costs by all of an entity's events. No answer is wrong; `overdueNow` pays that cost at each stretch, as `occurrencesOf` does. The mend needs an index of its own there.
- `nxztk9rnq` (requirement `vkn739`, cited by `substrate/entities`): on the streets that agendas name, which nothing here reads or keeps.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
