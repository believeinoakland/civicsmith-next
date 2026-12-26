# Second blind read of claude/sm-b3-kept2 at 6fd144586 (origin/main...HEAD)

## 1. A reading that kept no rows tells the headings (and the cut's words) of a file whose text is kept
- Where: `packages/slice/register-imports/src/told.ts`, `readingAs`, `isKept` (lines 64-72). It asks of `run.from.document` and of the documents THIS reading kept. A reading at the source that found every row held already, or was cut before a file was kept, has neither.
- Rows: reading 1 at the source adds 2 rows, kept in document D. Reading 2 is served the same bytes (same `sha256`), `held: 2`, `documents: []`. D is then a paywalled standard's text. The assistant asks `importReadings`: reading 1 has `membersOnly` and no heading; reading 2 has no `membersOnly`, `leftOut: [{heading:"Remark"}]`, `emptied: [{heading:"Contributor", cells:1}]`. "Contributor" is a heading of D. A weekly watched import comes to this each time the source gives a changed file with no new row for it, and `imports` tells it as `last`.
- The same for the cut: a reading at the source cut by `period_unconfirmed` keeps nothing; the member confirms, it is read again and kept in D, D is marked. The first reading still tells `cut.said.covers.words`, `dated.words`, `standing.words` of that file. This is "made before, told after".
- Breaks: `5cajqx`; `keptFrom`'s contract; ImportReading's own "or one that keeps its rows" (D keeps the rows that reading 2 held as they stood).
- Sure: the held reading RUN (throwaway case, removed); the cut one READ, by the same line.
- Smallest mend: for a non-member, of a reading from the source, also ask of the documents that every reading of the same register part kept (or, narrower, of the readings whose file has the same `sha256` and of those whose rows it held). Where the lookup is not wanted: any document kept of the import's readings.

## 2. `membersOnly` is said, and `files` still gives the words of the file's date and standing
- Where: `told.ts` line 66, `sourceFileOf`, against the contract's "`files` says so for itself" and "the words of its date and of its standing are `null`, with where these stand". `fileTold` (`slice/registers/src/kept.ts`) asks only of the document the file came AS, which is `null` for every file read at its source.
- Rows: a file at the source with the amount column headed "2024-12-31 final"; its rows are kept in D; D is marked. The assistant's `importReadings` answers `membersOnly: true` and, in the same reading, `files[0].dated.words: "2024-12-31"`, `files[0].standing: {words: "final", passage: {in: "headings"}}`, and no `membersOnly` on the file. The same words in a `cut` are blanked.
- Breaks: `5cajqx`; the contract of `ImportReading`; `SourceFile.membersOnly`.
- Sure: RUN.
- Smallest mend: in `readingAs`, where `isKept`, blank `dated.words` and `standing.words`/`passage` of each of `files` and mark them, as `cutWordless` does (one helper for both). The other readers of a `SourceFile` (`slice/registers`) are refused to the assistant for now (`assisted_waits`).

## After reading 950's description
- Its point (5), "judged whole, by the document it reads from and those that keep its rows", does not hold: findings 1 and 2. Neither is among its tradeoffs or open points.
- The other tradeoffs (1)-(4) and the open points hold by the contracts.
- Not new, already noticed: after `removeRow` the kept file gives way to a copy of other bytes, which `keptFrom` does not know (`nzyzy66w2`); a reading's headings are then told again by it. Read only.

## Walked and clean
- slice/looks: reference looks (made before or after the mark, words expunged, several documents of which one is kept, same bytes by `keptFrom`), the three frontier parts, tally, positions over a mark made between pages, `subjectsLooked`, a run's guess, looks naming an entity, unfilled or throwing slot. Judged at each read, nothing stored.
- slice/steps: `stepFinds` before and after the log has the look, `later`, `foundLater`, `foundSince`, the history, the item of a later find (members alone); `slice/projects`' report uses products only.
- slice/register-imports: items (session only, no file words), plans (their maker's session only), `readingRows` (refused, `assisted_waits`).
- A member, signed in or away, and the scheduler: the new branches never apply to them.
