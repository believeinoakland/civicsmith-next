# Explore connections shows a declared step and the passage attached to it as one step

A member could attach a passage to a step that somebody only declared, and Explore connections then drew two: the old one, still "declared, not evidenced", and beside it "Stated in a source", which didn't say what was stated. Now it is one step, "Member of, by a passage that a member says states it", graded C and no lead.

## What changed

- **`substrate/ties`:** a new look, `stepSources`. It takes the ids of declared relations or of attached sources and answers each relation once: its kind (`null` where it no longer stands), the sources the caller may see, and whether there are more.
- **`ui/find`:** every walk, and the chain a member built, asks for the sources of its declared steps. `src/explore-joined.ts` joins each step to its sources wherever it stands, makes one of chains that are then the same, and grades and orders them again. The picture draws one line.
- **"Show each step's source"** lists each passage with its document, its place and the member who attached it, and says where the place couldn't be checked. On a passage of one's own stands "Take back this source", which no screen offered before.
- **Cells of a CSV file** are told as "Cells A1:C3", no longer as "csv!A1:C3".
- **`edge/words`:** six new sentences; four now say what is so (`declared-means`, `attach-means`, `graph-source-means`, and what follows from taking a source back: "The connection no longer rests on it", since another source may stand).

## Decided

1. **The joining happens where chains are drawn, not in the walk.** A walk gives a step of its own for the relation and for the source, and ties alone knows which belongs to which. *Tradeoff:* each screen that draws chains joins for itself, and the assistant still reads two steps. In return the walk stays as it is for everybody, and the source stays a connection graded in its own right (`tehk02`).
2. **The look tells the relation's kind.** Between two ends, a walk often carries the source alone past a thing in the middle, since C beats D. Without the kind such a step couldn't be named. *Tradeoff:* one read of the registry for each different thing at which such a relation begins.
3. **A joined step is C, by the relation's kind and with no date in doubt,** and its line always says that a member reads the passage so. It rests on the attached passages alone, since a passage cited when the relation was declared is no evidence (`pmmj9c`).
4. **A chain that becomes stronger moves up by its steps and its strength, and by nothing else.** Among equals the walk's own order stays, in which a chain with an undated source comes last.
5. **A source that the reader may not see is told like none,** in every word and count. So two members may see one step at D and at C, as they did before with the second chain. The id of a hidden source doesn't open its relation either.
6. **Where the sources couldn't be read, the step is neither called a lead nor "not evidenced".** It says what couldn't be read. While they are awaited it says "Still loading", and the picture draws it as an ordinary line, not as a lead.
7. **A source whose relation was taken back** keeps the name "Stated in a source" and says "A source here states something that no longer stands in the record." In a chain a member built, where the step was already known, it keeps its declared name and says the same. No passage can be attached there.
8. **A source is no kind of tie to tick.** It comes with its step whatever kinds are followed, so a membership with a source is evidence under "Positions and memberships" too.
9. **Taking back is offered to the author alone,** as `e59nnh` has it, with a reason. In a chain a member built, the step then falls back to "declared, not evidenced", or rests on the sources that are left.
10. **A sheet named "csv" is taken for the readers' own name of a CSV file's one table.** *Tradeoff:* a workbook whose sheet is truly called "csv" shows its cells without that name.

## For the canon

Nothing has to change: `tehk02`, `77x9wk`, `pgsq3s` and `cn5er6` ask for what is now so.

## Notices it closes

- `ngr6pbg2n`: the two steps are one, in the lines, in the picture and in the chain a member built.
- `n5nfnn1eh`: its second report (the cells of a CSV file) here, for `ui/find`. It also names `ui/subjects`, which still says "csv!": that is a notice of its own, to be raised before this one is closed. Its first is met on `main` since 1421: kinds and questions in the list, what the list lacks, "all searched" only where the tally says so, names for what has none, records said in words, each part by its own name, counts in words, and a word for an empty search. Each was looked up in the code.

Of the others open on `ui/find`, `n8rh445th` and `n6xsf3nf9` were met on `main` with 1421, but for the picture that doesn't reach a distant end, which `owed/walk-find.md` gives to `ui/shell`.

## Who must act

Nobody by the contract (`docs/engineering/slices/port/owed/b23-find.md`). A person's page (`ui/subjects`) has the same flaw in its picture and in its list of declared ties; a notice for it is written, and another for the cells of a CSV file there.

## Screens that change

Explore connections: the chains, the picture, the chain a member built, each step's sources, and a check of a chain. Find, Ask, Find in this and what a member holds: cells of a CSV file. A person's page: the sentence on a declared tie ("nothing that you can see in the record shows it yet"). Every picture's legend: a source is graded C.

## Tests

- `substrate/ties` `test/step-sources.test.ts`, three cases: two relations between the same two; sight and counts; what was taken back, and too many ids.
- `ui/find` `test/joined.test.ts`, seven cases: one source and several, a source alone in the middle of a chain, a relation taken back, sources that couldn't be read, a step that becomes evidence, the built chain, cells. Since the first reading, the case of the built chain also covers a source taken back and a relation taken back.
- Old cases changed: none. Those of both packages were searched, and none rested on what changed.
- The suites of `substrate/ties` and `ui/find` ran whole once after the reading and passed. `edge/words` is still to run.
- No migration, and no stored row changes.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekyGjxgZcNDsUfBhyc
