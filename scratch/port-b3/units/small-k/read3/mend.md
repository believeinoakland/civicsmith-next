# The mends of the third blind reading of flb2-k, written before the code

## 1 and 4. A copy brought in again: digest kept in attestations; a member's receipt goes with the copy - TRUE, both
One cause: `recordArrival` records the team's own copy, brought in again, as evidence of how the letter came. It is none.
Mend: such an arrival (`captureCame(document) !== file.capture`) is recorded as a second sighting (who, when, how, note, purpose), with no receipt, and nothing is owed over it. So no receipt or giver stands by a copy's digest, and none goes with it; the letter isn't graded by it; and it never counts as "the one that stated the same before" for bytes as they were sent, or the reverse (found as the like: `said` didn't tell the two files apart).
Not chosen: clearing the arrival's receipt as the copy goes. It loses the same receipt, later, and leaves the mix-up of the two files.
Tradeoff: what was said of how the copy was had, the giver among it, isn't kept in the chain, since every hop states the digest. The arrival stays, and `recordGiver` states who gave it. No promise broken: contracts of `fileDocument`/`replaceFile` say it.
Like: a member may ask for a timestamp over the copy by its digest (`requestTimestamp`, `oweDayEndTimestamp`, `retryAttestations`): the same digest kept, the same service told. `intake/attestations` asks none there: provenance says which is such a copy (`isTeamsCopy`). `requestArchiveSave` refuses it already (no address).
| Who may bring the copy's digest into attestations | After |
|---|---|
| a filing (`oweAttestations`) | not called: no receipt |
| a member's asking | refused, `teams_own_copy` |
| a day's end asked for a case | none due, `null` |
| the retry | asks nothing for it |
The letter's own digest stays there (`wanted`, `attestation`, `team_receipt`): the fingerprint of a letter that was sent (905), only since `removePassage` takes nothing from anything else. Goes into (9) as the fourth place.

## 2. Told of a document the fact was not read in - TRUE
`ReadThen.readIn` beside `seenBy`; `goneFirst` looks at `readIn` alone; the mark keeps both.

## 3. Told to who was kept from it for another reason - TRUE
`seenBy` becomes what else it takes to see the thing, by ids (project, other side of a join, another document), all needed. The package hands every row, unseen ones too, and leaves nothing out; one judge in `passages` for row and mark alike. `KeepsNotes.sees`: the package's own reader, the one it judges the entry by; without it, the record's (`heldAndVisible`), which doesn't see an id it doesn't know. So what can't be known any more tells nothing.
Holder of who is told: `removedNotes` alone. Nothing new in a package but the ids.

## 5. bundle.md, large files, deleted bundles - TRUE, all three
`goesWith`: of a deleted bundle every one goes; a file of another digest than the live one's at that path goes, unless both are inline and it says nothing more; `bundle.md` is compared too, without the fields the record computes.

## 6. An archive's digest beside a removal - TRUE
Nothing reads it but `waitingYet`, wrongly. Not kept any more: two lines less.
