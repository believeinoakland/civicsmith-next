# fl22-f, design

1. How time learns: the record's corpus feed (`cascadesSetOff`, `gated_deletion`), from a place time keeps. The record says all that is needed: `bundleHistory(...).expunged` gives ground and member of the whole expunging. No slot; app/plane and tools/world don't change.
2. Who wakes it: `documentsGone` promises that each removal leaves the alarm at hand, so a firing follows at once. The reader is a consumer of its own, `when-expunged`, due every firing (one bounded read where nothing is new), before `when-rebuild`: that one is due only while something is stale, and tests hold it to that. The feed can't be asked in a wake (no context there).
3. Two steps, since telling must not wait on a hold and removal needs `askHold` (async):
   a. `gone_document` (new, exported): a document known expunged, whose rows stand yet. `datedInOrder` and `takenByPurge` count its facts and passages as a purge's. Marking and `settlePurged` in one transaction: told once.
   b. Removal, a document at a time in `askHold`: blank what lies outside the bundle-column tables, `expunge` the five tables, take the mark away. Confidential under a hold or an untold one: again a day later.
4. An act before the consumer: `settleFirst` asks the record of the documents of that event's attestations alone; one not held and not purged is marked, and all its events are settled.
5. Outside the bundle columns: attestation's passage keeps the document id only (without it the attestation would be seen again by its fact in another document); a stated place in words and a vote are blanked; proposals citing it: undecided removed, decided keep who/when/form.
6. Copy put back: the place in the feed doesn't travel (`never`), so a copy reads from the start; a copy taken before time had told lacks `attested_passage` rows, which are put back first so the move is told there. Marks travel, so nothing told is told twice.
7. The like: `seenOrGone` must still ask the record whom an expunged document was limited to once its fact row is gone: by `fact_from`.
