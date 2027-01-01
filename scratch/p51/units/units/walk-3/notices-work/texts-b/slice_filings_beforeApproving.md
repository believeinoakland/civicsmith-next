On slice/filings `beforeApproving`, kind flaw.

**Third walk, B-5. Weight 3.** Seen by Ann, a letter of eleven sentences: 15.6 seconds until its sentences stand there, 23.5 until "Approve it" does, with "Still loading" meanwhile; 34 to keep a version. The machine bore two copies and other work; once, with nothing else asked, the letter stood after 5.8. So part of it is the one store.
Cause, by reading, not measured: opening the page checks every sentence against all that it cites twice over. `readOutgoing` asks `sentencesShown` (src/outgoing.ts:393), and `beforeApproving` asks it again whole (`checkedNow`, src/approving.ts:46), only to learn which are contradicted and which can't be checked; the approval does so a third time. Each time the texts of the documents cited are read anew (`holdsOf`, slice/filing-facts src/evidence.ts).
Should: what was checked for a version by the same basis and the same call is used once more, as `judge` compares it already (`basis`, `version`). The like: nm2620ms1, a case's draft composed twice at each save. How much it gains isn't known; a measurement is Bob's to allow.

Found by walking on 1 January 2027, third walk, Walker B, on b6804f9ba9; the cause was read on claude/br-joint-1396-c 383b49c7c4, where it stands, and in no test.
