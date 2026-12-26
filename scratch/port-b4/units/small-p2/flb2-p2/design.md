# flb2-p2, design (norms first; time's part by the second writer)

## norms: rows that rest on a passage, when made, and what becomes of them
| Row | made at | read by | hidden | removed |
|---|---|---|---|---|
| NORM held/copy/period/basis | declared_at | normFrom, inforce, find, file-references, kept, resting, normHeld | at once, by `seesPassage` | cut to `{document}`, dates out |
| PORTION | at (null = before every giving way) | portionSeen, portionRow | the same | cut |
| FORCE, RELATION, OVERRIDE, KNOWN | at | forceSeen, relationSeen, factSeen, knownSeen | the same | cut |
| DETAIL_NAMES, PLACE_UNDETERMINED | the norm's or fact's of `subject` | *DetailSeen, undeterminedOf | the same | cut; part `null` |
| REWRITING (norm.json) | declared_at | normFileReferences | given to nobody till rewritten | promote + expungeHistory, `until` |
| TEXT_MARK | - | normsByDocument | stays: keyed digests alone (925) | stays |
| CHANGE | - | normsChangedAfter | - | told once, by what the feed says already |

Every norm row has one time for all its passages, so one giving way takes all or nothing of one document in it: REWRITING
needs no second note (`elsewhere` passes over a norm declared after `until`).

## states of a letter: stands -> gave way, unmarked (hidden) -> marked (told) -> waits under a hold (hidden) -> removed ->
read again in the copy (new rows stand) -> a second time (rows up to the later `until`) -> expunged (as today).

## notes, all `about: "other"`
| Where | place | holds | rests |
|---|---|---|---|
| `Norm.removed` | norm, `norm` | several | its text, cite, search, copy, basis, detail; portions, forces, known-through, relations and overrides at either end |
| `PeriodBound` not stated | norm, `start` / `end` | one | that bound |
| `InForceAnswer.removed` | first norm read, `in_force` | several | bounds, basis, current-through, known-through, temporal relations, overrides of the portion |
No mark is kept (`keepRemovedNote`): every row stays with its document and its time.

## readers of the in-force answer: listed in left.md.
