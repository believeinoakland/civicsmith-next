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

## Fixes

From the blind check (`below2-find-verify.md`): 15 fixed, none rejected, 1 for the coordinator (V12). Each has a test that would have caught it, except V9 and V16, whose tests pin behaviour that was right and only wrongly described, and V14 and V15, which are citations and comments.

- **V1** fixed: operators are looked up in a map, so `constructor`, `toString` and the like are words.
- **V2** fixed: commas separate a proximity's terms, and only what follows the last one is its distance. Where that is no number it is read among the wanted terms, with `near_distance_malformed`; a term with no letter or digit is named by `word_missing`. The expectation for `text:NEAR(a b, x)` now holds `x` too, since the old one accepted its loss.
- **V3** fixed: a named part's value keeps that it was quoted. A value of several quoted runs and nothing else is also quoted, so `state:""""` is `value_missing`.
- **V4** fixed: inside what is excluded, parts side by side stay all wanted in the wider reading.
- **V5** fixed: a validity is judged with no moment asked (`src/validity.ts`): both bounds stated, each a real time, an event or `null`, in a real zone, and the end not before the start. With no zone stated it is refused as inverted only when it is so in the furthest zones either side.
- **V6** fixed: a proximity's distance must be a whole number from 0 to `NEAR_MAX`.
- **V7** fixed: a direction that is not `asc` or `desc`, or one given to relevance, is named by `sort_direction_unread`; a minus before `sort:` by `operator_unused`.
- **V8** fixed: `findIn` and `countIn` refuse words that `wordsFit` does not accept.
- **V9** fixed in the contract and comments: they now say that a dropped part narrows the answer in an `OR` or an excluded group; tests show both. Dropping the whole group instead would lose more of what was asked.
- **V10** fixed: in the wider reading an `AND` joins only the parts either side of it, and one beside a dropped part or a sort joins nothing. `a b AND c` is now widenable, as `a`, or `b` and `c`.
- **V11** fixed: the registry keeps its own frozen copy of the reads, bound to the declaration, so methods of a class work.
- **V12** not changed, for the coordinator: `t144kd` against `sortable` (question 4). The test that shows the refusal no longer cites `t144kd`.
- **V13** fixed: a number of more digits than can be held exactly is `value_unreadable`.
- **V14** fixed: `Vocabulary`, `createVocabulary` and their test cite `5besgf`.
- **V15** fixed: the comment and `name_reserved` say that the reserved names bind fields and arms, not parts.
- **V16** fixed: the instant pattern has no fraction.

Contract changes, with their users:

- `found/query`, added: `wordsFit` (V8: the registry must judge words, and their form is this package's); the fault `sort_direction_unread` (V7: no code said it). Reworded to what is now so: `name_reserved`, `near_distance_malformed`, `value_unreadable`, `QueryWarning`, `ParsedQuery.widenable`, `parseQuery`. The one contract that uses this package is `kernel/dimension`, which uses `Words`, `FieldCondition` and `QueryField`, none of them changed.
- `kernel/dimension`: no type changed. `AskMalformed` now names the words, and `FindNonconforming` says what a validity must be. No package declares `find` yet, so none is affected.

Question 4. `t144kd` (settled, 19 December) says every listed field can be sorted on; survey C §3.1 (22 December) gives each field `sortable`, and the contract follows the survey. Recommend correcting the entry to "every field listed as sortable": a field holding several values in one record has no one place in an order, and an owner must be able to say so. The other way is to remove `sortable` and `sort_unsortable`.
