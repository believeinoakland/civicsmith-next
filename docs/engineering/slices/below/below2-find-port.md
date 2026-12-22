# Find below: `found/query`, a dimension's find read, and hunches in their inquiry

BELOW.md, wave 2 (`kernel/dimension` with `found/query`) and survey D's addition (an inquiry on the walk); survey C §1.1, §2.2, §3.1; survey D B6.

## Done

1. **`found/query`** (new): the grammar of the old `query.mjs`, lifted. `parseQuery` reads a text against a `Vocabulary` the caller makes from its registries, into a tree, an order, whether a wider reading exists, and a coded warning for each part it could not read. `conditionFits` judges a condition against a field. `wordsMatch` matches parsed words against the texts a record shows.
2. **`kernel/dimension`**: a declaration may carry `find` (fields, read, count, `recordedAt` or `null`). `findIn`, `countIn` and `recordedAtIn` check the ask against it and judge the answer. An undeclared one refuses `find_undeclared`, and `dimensions` lists it as `find: null`; tests show both.
3. **Inquiry**: `NeighboursAsk.inquiry`, `Relationship.inquiry`, `WalkAsk.inquiry` and `explore`'s argument. Outside an inquiry no hunch passes the registry. In one, a hunch must name that inquiry, or the page is refused.

## Tests

- Run at the end, once: `found/query` 16, `kernel/dimension` 56, `substrate/traverse` 39 (workerd cases included); all pass. The three were type-checked with every dependent; biome is clean.
- Old `query-language` tests (2,124 lines): kept, as reworked tables, what shows the grammar: R1, R2, R5, R13 (both), R24 and R27's dropped dates. Dropped: everything on compiled SQL, facets, snippets, the gate, the projection and saved forms, which is `slice/find`'s. They still hold evidence for find's port.
- Added: 9 for find's read, 1 for hunches in `neighbours`, 2 in traverse. Existing hunch fixtures now name an inquiry; no assertion was weakened.
- No workerd case was added: nothing new touches storage or a Workers API.

## Contract changes and their users

- `kernel/dimension`, added: the find items above, `FindFieldMalformed`, `FindUndeclared`, `FIND_PAGE_MAX` (200), `FIND_IDS_MAX` (1,000), and optional `find` and `inquiry` fields. `registerDimension` may also refuse `find_field_malformed`. New dependencies: `found/query`, `found/passages`.
- `kernel/dimension`, changed: `DimensionEntry.find` is always present (read by traverse and by tests of entities, money, norms, organisations and time; none compares a whole entry). `neighbours` refuses a hunch kind asked by name outside an inquiry, and a hunch in an answer that does not name the one asked.
- `substrate/traverse`: `inquiry` is optional, so its callers (money, ties, time) need no change. An end not found is now `null`, not `false`, when a hunch kind asked by name was left out for want of an inquiry.

## What other packages must change

- **`substrate/ties`, before anything walks in an inquiry.** Its `theme_hunch` placements belong to no inquiry and it answers them whatever is asked. A walk in an inquiry that meets one is refused whole (`answer_nonconforming`). Ties should answer none of them for traversal, and correct its `ConnectionKind` comment ("walked only in an inquiry"). Walks without an inquiry are unaffected.
- **Every dimension** declares `find`: money, time, organisations, obligations, contracts, ties, analysis, and the norms core for its four layers. The registry cannot see an owner's sight, its match of words, fields and days, or its order, so each needs its own tests and blind check of these; the count is the likelier leak.
- `slice/understanding` answers its hunches with `inquiry`, and none where the caller may not see that inquiry.

## Notices taken

`nda2592pz` (`v2aghh`, on `kernel/dimension`): done here; to be closed with the pull request. `found/query` and `substrate/traverse` had none.

## Decisions (technical), each with its tradeoff

- **Fields and arms come from the caller**, not a list in the package (`5besgf`). *Against:* find must build the vocabulary and settle names two dimensions share; a point in a name (`money.kind`) is allowed for that, but not in a dimension's own declaration.
- **`fm:path` is dropped**: a path into front matter is in no registry. It now reads as an unknown field, with a warning.
- **A day stays a day** in the parsed query. The holder turns it into instants in the team's zone; the grammar needs no zone.
- **More is dropped with a warning than before**, where the old code compared to a value no row holds: unlisted words, unreadable dates, numbers and grades, comparisons on ids and closed words. The canon asks a warning for each unread part, so stray punctuation and unused operators are now named too.
- **`arm:*` asks that the arm selects anything.** The old one asked for the bare part, so `leg:*` missed hunches, which have no grade.
- **A stray `)` is ignored**; the old parser silently dropped all after it. Parentheses nest 32 deep at most, so no text can exhaust the stack.
- **`wordsMatch` is here**, though the package's entry does not mention it: eight owners would otherwise each decide what a word is. *Against:* it follows the full-text index's rules (case, accents, distance) but is not proved against it; find's port should compare the two in workerd.
- **`terms` is a tree with or and not**, not the survey's positive words alone, so an owner's lane answers what was typed.
- **`FindItem.undetermined`** names the fields that are undetermined, beside the survey's one flag, which covers the days; **`FindCount.undetermined`** counts them apart (`zxxqde`).
- **An empty list of ids is refused**: an owner could read it as nothing asked and answer everything.
- **A cited passage's extent is plain data**, as in `kernel/record`'s `PassageRef`, read by the registry with `readExtent`.
- **`Relationship.inquiry`** lets the registry judge that a hunch is in the inquiry asked. *Against:* one more field an owner fills.

## Questions

1. `9tr6f2` (product; for the coordinator to weigh whether it is Bob's). **Which way does `>=B` run on a grade?** As in the old code, on purpose: letters in order, so `<=B` is "B or better" and `>=B` is "B or weaker". Many members will read `>=B` as "B or better". Recommend keeping it for now, with find's screen offering "B or better" as a choice. No canon entry says.
2. `6n16ma` (technical). Add to its entry that it also holds the one match of words against a text. Recommend yes.
3. `em9qzk`, `y0f0b8` (technical). A walk lists only shortest paths, so in an inquiry a direct hunch hides a longer evidenced path to the same node; a declared hop does the same already. Recommend leaving it: the walk without the inquiry shows the evidenced path.
