# Mending the fifth reading (written before the code)

**One function: `Eyes.keptOver(a, b)`, `slice/contradiction/src/sight.ts`.** It answers `null` (nothing kept), `"seen"` (kept by a
document or leg this caller sees, so that `membersOnly` may say so) or `"unseen"` (kept in truth, by what this caller doesn't
see, so that nothing says why). `isMembersOnly` is `keptOver !== null`. The truth is read by eyes of the whole record that keep
what is kept from anyone; it is asked for the judgment alone.

| kind of side | where its documents come from | goes through `keptOver` |
|---|---|---|
| passage | the document it names | yes, by `documentsOf` |
| rule of a norm, one portion | the passage of `portionOf`, asked with the whole record's sight | yes, by `documentsOf` |
| rule of a norm, the whole of it | no side of a pair: each portion in conflict is one, and is judged as the row above | yes, portion by portion |
| amount, from a passage | the passage at the end of its `source` chain, whole record | yes, by `documentsOf` |
| amount, from a table's row | the binding's passage, and every passage the table was declared from, whole record | yes, by `documentsOf` |
| claim | none of its own; of two claims, the document of each passage both versions rest on (not as a hunch), every leg | yes, by `shareKept` |
| conclusion | none; the contract keeps a pair for the claims' sake of two claims alone | yes, and is never kept by itself |

What asks: `seesWhole` (every read, list, count, mark, item, relationship), `pairsStanding`, `raiseCandidate`,
`conflictsToDisclose`, `recommendationsOpen`. `isInKept` of one side is what `membersOnly` tells of (marks, what is asked
about), so it counts a seen side alone, by the caller's own sight.

| finding | mend |
|---|---|
| 1 disclosure of a kept rule | the truth of the rule's document |
| 2 requests with a kept rule | `pairsStanding` gives `null` where a rule's own place is kept from the call, `forAnyone` or not, so both say one thing |
| 3 `membersOnly` over a limited document | `"unseen"`: `pairsStanding` gives `null`, `raiseCandidate` refuses `side_unknown`, stood or never |
| 4 going on from a recommendation | as 1 |
| like of 3: an amount in a table one declaration of which is in a limited document | `"unseen"` as well |
| like of 3: `tensionsOn` of a passage the caller may not see | `isInKept` asks `sees` first |
