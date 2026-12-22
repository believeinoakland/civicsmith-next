# What content, inquiry, following, find and operations ask of the substrate: report

22 December 2026, branch `claude/s-b8-sub`. Changed: `substrate/ties`, `obligations`, `time`, `entities`. The table is `../contracts/integration-contracts-l45.md`. `substrate/time` now depends on `kernel/notice`; no third-party dependency. No table changed. The other substrate packages are asked for nothing: `TeamText` is asked of slices alone.

## What was done

1. **Ties: one connection from one end** (`connectionFrom`; content, inquiry). It tells the mention that counts, whether a member chose it, its place (`null` where the reading names the document as a whole), the machine's own beside it, a choice that lapsed, and the other mentions the readings give now.
2. **Ties: a choice lapses** (`jxdmhc`), which nothing did before. While no reading gives the chosen mention at its place, the machine's counts again in every read. The chosen mention's grade is the one it holds now (`r5ex3z`), where the grade on the day of choosing had been kept.
3. **Obligations: one occurrence by its key** (`occurrenceAt`; inquiry), in any window and for any class of call, with what its day and its source's text rest on: a grade and the passages.
4. **Time: `expectedMeetings`** takes `sight`, `own` or `team`, and admits the scheduler, which may ask for `team` alone (following).
5. **Time: the item of `qq843j`**, a required successor overdue (`TIME_ITEMS`, `registerTimeItems`): one Noticed item for each stage of a progression, with every instance the caller reads overdue.
6. **Entities:** `Entity.registered` (find, 27). `mentionsOf` and `mentionAt`, which 1 and 2 need.
7. **Comments:** time's follow reader is filled by `slice/following`; the followed body may be a proceeding.

**Found on the way.** Fixed: a recurrence observed in a document the caller may not see was counted in `expectedMeetings`, though a search left it out; and a match of a recurrence's occurrence of this month was refused `occurrence_unknown`, since the look began two years back and an expansion stops at 24 months (`e8d7zz`). `matchOccurrence` now finds the occurrence as `occurrenceAt` does.

**Left, for the coordinator (a defect that stands on `main`, from reading, not run):** for the same reason, a recurrence's default window, which begins a year before the obligation's adoption, ends 24 months later. A duty adopted over a year ago derives no new occurrence by default, `obligation-transitions` records none, and nobody is told that one is overdue. *Recommend:* begin the default window at the later of that day and 24 months before its end.

## Tests

Final run: entities 67, ties 95, time 172, obligations 111, all passing. Type check of the four and all their dependents, 65 of 65. Biome clean. The 38 entries newly cited carry the canon's present titles.

- **Added, 16 cases:** entities 1, ties 3, time 6 (`items` 4, `reads` 1, `recurrences` 1), obligations 6 (`occurrence-at`). Changed on purpose: the answer of `readEntity`, and the `sight` argument.
- **Old tests:** those on choices, overdue findings and occurrences were read by name and in part. Kept, as behavior: a lapsed choice answers nothing and the same words elsewhere are not taken for it (two), a choice and the machine's pair both kept (one), the overdue finding with its count (one), an occurrence's derivation and when it cannot be told (two). Dropped: a choice made before places were recorded (no such data), and the words of a sentence.

## Contract changes

| Item | Change | Users to tell |
|---|---|---|
| ties `connectionFrom`, `ConnectionFrom`, `EndMentions`, `Mention` | new | `slice/content` (`portionEarns`), `slice/inquiry` |
| ties `chooseMention`, `MentionUnknown`, `ConnectionUnknown` | wording: a choice lapses; a stale mention can't be chosen | none in code |
| obligations `occurrenceAt`, `OccurrenceRead`, `OccurrenceGround`, `OccurrenceUnread` | new | `slice/inquiry` |
| obligations `TriggerItem` | `grade`, optional: how the item's date was established | `slice/action`, which fills it |
| obligations `matchOccurrence` | wording, as above | none |
| time `expectedMeetings`, `MeetingSight` | the argument `sight`, required, since following asks for the team's view in a member's call too | `slice/following` |
| time `TIME_ITEMS`, `registerTimeItems`, `SuccessorOverdueCode`; `datedFactOf` | new | the composition root; obligations |
| time `registerFollowReader`, `FollowReader`, `importSourceRows` | comments | `slice/following` |
| entities `Entity` | `registered` | find; every reader of `Entity` type-checks |
| entities `mentionsOf`, `mentionAt` | new | ties |

**For the composition root:** bind `TIME_ITEMS` to the catalog and call `registerTimeItems`. **For other packages:** `slice/find` takes a subject's date from `Entity.registered`; `slice/content` reads "several mentions" from `others` and `more`.

## Notices, ready to close

- Changed for: ties `neytx1ka7` (the title), `n4hefwtdv`, `nknrfd6dx`; time `n19ya4f52`.
- Read, needing no change: ties `n0majawgt`, `n7h6x5eaz`, `npvjcjnea`, `ntpkjzg0e`, `nyk9mm8yv`; obligations `n4x1d0ahy`, `n9fj522gd`, `ndng1jbn0`, `nf3p5hc9n`, `ng8agzwqm`, `np4xp6kdj`; time `n2g00x7ra`, `nawn3szkb`, `njgcz4f2w`, `nsxg2pbs1`, `nxcd7mrnf`; entities `nhg0wgsb9`, `nmwa34ssb`, `nzps13xvb`, `n4jye4v1r`, `n5wrx7km9`, `nac50wefh`, `npzt8sba8`.

## Decisions, with the tradeoff

1. **A lapse is worked out at each read and never stored,** so a choice answers again if a later reading gives the mention at its place again, as in the old code. *Against:* it can come and go.
2. **Who chose a mention is not told** (`2x4bv8`), only that a member did. The old code named them. *Against:* a member can't ask whoever chose.
3. **Other mentions leave out those no reading gives now;** at most 100 are named, with whether there are more. *Against:* what an older reading gave is not listed.
4. **The letter of a source's text is `null` for a norm, a report and practice,** with the passages: how a document was captured is graded above the substrate, as norms' search says already. A clause is C, as contracts grades it. *Against:* inquiry asks content for the passages' letters.
5. **A date or a recurrence the obligation states has no ground of its own.** *Against:* a member's own misreading of it lowers nothing.
6. **An occurrence not found while something went unread is `occurrence_unread`,** never "none". One of a recurrence is looked for back to its start, some fifty years at most, and two years ahead.
7. **One item gathers a stage's instances** (`yhdy2t`, `drcy2j`), judged afresh for each caller. A project that set it aside is not told of a later instance until the progression has a new version. *Against:* that, and a walk of every instance ever raised at each reading of the queue; the first place to measure.
8. **Required means `always`, `usually` or `unless_exception`,** as in the old code.
9. **The item says it came about when the latest instance came overdue,** counted from what the caller sees, and not when the scan ran.

## Questions

- **`sm6c0p`, technical.** Does a dismissed question leave the queue? The entry says that a decision never hides a finding, so the item stays, showing the decision; a project may set it aside and a member mute it. *Recommend, and built:* so. The old queue dropped it.
- None for Bob.

## Fixes

After the blind verification (`b8-sub-verify.md`), 22 December 2026. All ten found real and fixed; none rejected.

| Id | | What was done |
|---|---|---|
| V1 | fixed | The item's instances come from the placements and are judged under the caller's sight alone; `overdue_raised` is no longer read for it |
| V2 | fixed | A stage with its exception document recorded reads `skipped_with_exception` whether or not a later stage is present, so the instance, the scan and the item agree |
| V3 | fixed | `matchOccurrence` refuses `occurrence_unread` where something went unread; the withdrawal is applied in `triggerNamed`, for both |
| V4 | fixed | An event's occurrence is looked for among the ids of all the entity's events of the kind (`eventIdsConcerning`), with no page, window or class of call to bound it |
| V5 | fixed | The scan keeps the stages settled for the whole team (`settled_stage`), and a reading of the queue passes over them |
| V6 | fixed | Only an id beginning `links_to:` is looked for as a link, in the one document that makes it |
| V7 | fixed | The stale are left out as the mentions are read, so `others` and `more` count only those the readings give now |
| V8 | fixed | Tests added for each promise named. Events can no longer be cut short in the search; the one way left for them to go unread, a day being worked out again, is tested in its place |
| V9 | fixed | The citation is back on its test |
| V10 | fixed | The lines named are wrapped |

**Contract changes.** No package outside the four uses a changed item in its contract; all dependents type-check.

| Item | Change | Why |
|---|---|---|
| time `eventIdsConcerning` | new | V4 |
| time `StageReading`, `TIME_ITEMS` | wording | V1, V2, V5 |
| obligations `matchOccurrence` | the code `occurrence_unread` | V3; an op's refusal carries no `unread`, so `occurrenceAt` says what went unread |
| entities `mentionsOf` | an optional last argument, `"now"` | V7 |

This replaces decision 7's "walk of every instance ever raised". One table is new, time's `settled_stage`, made again whole at each scan.

**Tradeoffs.**

1. A stage settled for the whole team at a scan is not looked at again before the next, a day at most: if its document is purged or restricted meanwhile, the item comes back after that scan. The contract says so.
2. A reading still derives each instance not settled: those overdue, those not yet due, and those whose meeting was canceled. The settled ones cost it an index probe each.
3. An instance placed after the day's scan with a due date already past joins the item at once, where it had waited a day.
4. A hidden exception document still makes the stage read as skipped to everyone, as a test of `citing.cases.ts` already held; only what is said of its passage is withheld.

**Tests.** Entities 67, ties 98, time 178, obligations 114, all passing: 12 cases added, 2 extended. Type check of the four and all their dependents, and Biome, clean.
