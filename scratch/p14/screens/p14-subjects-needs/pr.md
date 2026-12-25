The registry of entities answers a directory: a page of the persons, institutions, bodies, movements, offices and other entities the record holds, of the kinds asked, the newest registered first or by name. The People screen and the settings of places and offices list from it.

## What it does

- **`substrate/entities`** has a new look, `entityDirectory` (`entity_directory`): kinds (or null for all), an order (`newest` or `name`), a position and a limit of 1 to 200. It answers `Page<Entity>`, each entity as `readEntity` gives it to that caller. Members and the assistant may call it.
- The table of entities has a migration, step 2, with an index for each order, so a page doesn't read the whole registry.
- Three citations of vkn739 carry its present title.

## How it was checked

`pnpm check packages/substrate/entities` passed after the last change of behavior; one line was re-wrapped by biome afterward and the tests weren't run again for it. Three cases were added: both orders read page by page with sight applied; the refusals; and a table made before the migration. `canon notices --below substrate/entities` finds no open notice in the way.

## Contract changes

- `entityDirectory` is new. Must act: none.
- `ContactInText`: only a citation's title changed. Must act: none.

`canon merged --dry-run` would raise no notice.

## Technical decisions (text for a harvest map §6 item)

**The directory of entities.** 24 December 2026, decided by the session, under Bob's items 200 to 202 and 493. `entity_directory` reads one page of each kind asked from that kind's index, then puts what it found in order: up to 12 small statements a page, so that a page's cost doesn't grow with the registry. "Newest" is the instant of registration, then the id as text, last first; entities registered in one millisecond can stand in another order than they were registered in, and the contract states the rule. "By name" is the label folded, by code point: "Ángel" comes after "Zoe", and a person stands under the first word of the label. An alphabet's own order would need a sort key held for each entity, which SQL can't fill for the rows already held (reading: 3j471j says people may be sorted and doesn't say how; asked as qsxxe19zt). A position names its order, its kinds and its last entity, and is refused with any other, for it would pass over entities no page had given; the cost is that a caller who changes the kinds starts again. An unknown order is refused `arguments_malformed`, with no code of its own. No total is answered, since nobody asked for one.

## What is left open

- **qsxxe19zt**, on 3j471j, is with Bob: how names with accents, and people's names, are put in order. Built meanwhile as described above; the order is made in `entityDirectoryRun` alone.
- Who holds an office, and which offices were seeded, are `substrate/organisations`' to answer; the second already stands in `OWED.md`. The documents, questions and projects that name each entity aren't in this read. `docs/engineering/slices/port/owed/p14-subjects-needs.md` says what the screens do with it.

Known faults: none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhceeaP173JYcjbhbhiCz
