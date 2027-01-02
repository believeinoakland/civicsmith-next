# Which bodies an office is part of on a day, at any remove

Unit 8a of [what a government is held to](docs/engineering/slices/port/owed/held-to.md), item 1230. A policy holds for the whole of the body that issued it, its departments included (`nyrt0k`, item 957). For that somebody has to answer whether an office was part of a body on the day of an act, and to say so only where the record shows it (`bze10j`). This gives the answer, in one place. **Nothing that `binds` answers moves**, and no package of the main chain changes: unit 8b takes it up.

- `substrate/norm-binding`: `bodiesAbove` walks the lines `part_of` from a body upward, at any remove, and says of each body above whether the office is part of it that day, or that this isn't known, with the lines that show it. With no day it tells every line on every way, for 8b, which asks of each whether it counts. The lines come through `partsOf`, since this package never imports `substrate/organisations`.
- `substrate/time`: `ownDaysOf`, the one day on which each document was made or given out, by the dates that `statedOrder` goes by. The contract is 99,995 bytes, with what #1264 added.
- `app/plane` gives `partsOf`: the standing lines of every office that is one body with the one asked about, page by page, each with the own day of its document. `compose` hands out `bindings`, for the case below.
- `tools/world-norms`: a test's world without lines says none.

## Decided

1. **An office is part of a body on a day where a line's own days hold it, or where the record shows it on that day, or both before and after with no end or beginning between.** Anything else isn't known, but where the day lies outside every line's days: then it is no part. *Why:* another team may hold the end, or the office may have left and come back (`bze10j`). *Cost:* a line without an end needs one later document with a date of its own.
2. **A line that ended before a day and one that begins after it don't show the time between.** *Cost:* none; the office had left.
3. **A document whose day may lie outside the line's own days shows the line on neither side,** such as an ordinance that founds an office from next year.
4. **Of a day known only as a month, a year or roughly, any day it may be is taken against.** A bound marked as about or uncertain, and one that is an event without a day, may be any day. An instant without a zone may be the day before or after. *Cost:* a line "from 2015" tells nothing of a day in 2015, though an organisation's page lists it as held then.
5. **A document that gives two days of its making, or one not known to the day, has no own day.** *Cost:* another document is needed. A list "as of 1 July" that doesn't say when it was issued has none either.
6. **A document's day is known only where a member had it drawn out** (`f49wsh`).
7. **Lines recorded of an office before it was corrected count for the one read in its place,** and a line between two that are one body is none.
8. **A step that isn't known leaves the whole way so, one that doesn't hold ends it, and a body reached for certain by any way is reached.** "On every way" is what the office reaches that leads to the body, not a list of ways, which grows with each fork.
9. **Every line that shows a step is named, not the first alone,** so that 8b can leave one out that doesn't count.
10. **What went is told of the lines at a body of whatever kind,** since `substrate/organisations` tells no closer. *Cost:* a note may be of a line that is no `part_of`.

These are the sessions' readings of items 957, 961 and 991, for Bob to overturn.

## The contract

As drawn and read blind on 29 December 2026; the code found nothing in it to mend. Nobody must act: the new items have no user yet, and three comments of `substrate/time` are shorter and promise the same, set anew after #1264. The diff of 8b, brought along with the page, still applies on top.

## Tested

The table of days, 39 rows as one pure function (`test/part-on.test.ts`). In workerd: two removes with one unknown, one ended, two ways, no day; a circle and a corrected office; a line that the call may not see; what a document's own day is. Each package's type check. In the whole program (`app/plane`): a member records an office as part of a city by two dated lists, one of them of an office since corrected to it, and a statement; between the lists it is part of the city, after them that isn't known. Reading past the first thousand lines of an office is not run.

## Notices

Closes `nzqfbvj6c` (`bze10j`). Those on what `binds` answers wait for 8b.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
