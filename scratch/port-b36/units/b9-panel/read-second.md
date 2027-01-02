# a2116674e and 3eb263c47 read blind (after c2f6fd00f): ui/ai's panel and `DeviceKept` of ui/shell

Read in the code, by the table first and then the code by the table.

## The table

T1. "Ended, nothing waits" and "the device wasn't read yet or can't be" don't say *when* the device must have been read. A reading from before another tab kept the answer proves nothing. To be said: the device's reading must have begun after the program answered that nothing waits, and a failed reading undoes what the last one proved of absence.
T2. No row for a reading (standing question) that came to nothing and that the device doesn't keep. The row "waits, shared" says "with a result or none" and then "shown from the program", which for none is nothing: it must say that it gave none.
T3. "Ended, and whether something waits can't be told": "until then: that it hasn't been read yet" promises that `runProgress` is asked of every such work that is shown. No row says which work is looked through.
T4. The interview's row says "the run ended and brought no question", not how that is known: only by its mark.
T5. "tried again every 45 seconds": of work not over it is every 15, as it is asked about.

## The code

S1. **A second tab says that an answer is gone which this device keeps.** `#progress`, `#readKept`, `turnsOf` (T1). Tab 2 has read the device; the run ends; tab 1 keeps the answer and tells; tab 2 gets no mark, and its reading of the device fails (or, for a moment, is still to come: `progress` is set first, and the device read two asks later). `isDeviceRead` is `kept !== null`, true from the old reading, so: "What it answered isn't kept here any more. It is on the device where you read it". Contract: every tab shows what the device keeps; rule 28. Then it is read again after 45 seconds only, where the table says every turn.
S2. **Older work over a project says forever that its answer "hasn't been read yet".** `#findWork`, `answerMissing` (T3). The panel lists 20 pieces of work over the thing beside; the keeper looks through the newest 50 of all. A project's run with 50 newer ones elsewhere, whose answer was taken on another device or whose 30 days are over: `mayWait`, never followed, so never asked. And under a hold, one whose answer still waits there is never taken over.
S3. **A reading that gave nothing is passed over in silence on a shared device, or one that can't keep.** `turnShown` (T2): `came.result` is `null` and the run goes on, so nothing is said, though the mark is there. Contract: "work that gave none is said to have given none". `answeredAt` puts the same turn beneath all older answers.
S4. **An answer in the interview can be hidden, and not given back, because another device took the question.** `isAskedAgain` (T4). Device B follows R1, asked with the answer "Yes"; device A takes R1's question, and there the member answers "Yes" again (R2). On B R1 has no mark and no result, which is taken for "brought no question": R2's "Yes" is neither shown nor counted.
S5. **"The others are recorded in: a project" of a project the reader sees.** `statedOf`: two answers beside one thing, the first names determination D among its first ten, the second names more than ten with D past the tenth. D is asked for whole for the first, so its project isn't asked, and the second can't name it.
S6. **The day of an act may still be the wrong one, for an instant under another name of UTC, and a season is no day.** `dayOf`: `{ value: "2026-03-11T04:30", precision: "minute", zone: "Etc/UTC" }` (or GMT, Zulu, which `found/civil-time` takes) stands as 11 March without its time. `{ value: "2026-21", precision: "edtf" }`, spring, passes for a month and is handed to `day`, which has no month 21.

## Held against the table, and right

`filledIn` (never poorer, `at` and what was asked stay); `keep` in one transaction, telling only what was written; `#take`'s order, its second telling, and letting go; a reading of the device overtaken by a newer; `heard` in both directions, and after the page is left; `statedOf`'s count: asks are made anew and in order at each drawing, so whatever is drawn whole was asked whole.

## G1 to G9

Mended: G1, G2, G3, G4, G5, G6 (but S4), G8 (but S5), G9's four. G7 but S6.

## account.md, opened only after the above stood

All hold, but: 14 and 16 rest on "the device was read", which S1 shows wasn't enough; 5 counts the newest 50 alone (S2); 18 took an answer that isn't known for none (S4); 20 went by one name of UTC (S6); 22 lost a project's name between two answers (S5). 15's cost is right, and 21's is the price of rule 31. 4's cost is as the table says.

## Mended

T1 to T5 in the table first, then S1 to S6 in the code. Tests: S1, S2, S3 and S4 were transitions that the walk lacked. S5 and S6 have no test of their own.
