# Blind read of the last mends of claude/sm-b4-s2 (0630b3b1d, after 403367cbe)

Slip: I once asked for docs/engineering/slices/port/owed/flb2-s2.md before this file was written. The call was refused and nothing of it was read.

## Must be mended before it lands

1. **A conflict that a published case disclosed is owed again once the letter's passage went** (kind 3, live store).
   packages/slice/docket-signing/src/conflicts.ts, `Standings.#spells` (`known`) with `disclosedByEdition` (`certain`).
   Who: a finding cites a paragraph of a letter the team sent; the conflict of that passage with another claim was
   concluded irreconcilable, and the edition discloses it with the words of both sides. A document is expunged and its
   passage removed from the letter. At once: nothing owed, right. After the next firing: `undisclosedOf` answers the
   conflict with `mayBeDisclosed: true`, `docketOwes` owes it to the owner, the To-do is `contradiction_unsure`, and
   `slice/reevaluation`, which goes by `undisclosedOf`, takes it for undisclosed too.
   Why: the side's words are gone, so `whole` no longer proves it, and the proof left is that it stood at the signing. The
   consumer tells one change more (the side held no longer), and an earlier change `resolved` that has a later one reads
   as `null`, "can't be told". The new names (`passagesNow`) do match: it is the standing that is lost. meant.test.ts
   tests `certainlyMeant` alone and so doesn't see it.
   Promise: 1a89rd, jg1cyx; "a case published before still matches it".
   How sure: run, over the real packages (docket-signing's world: flag, take up, conclude irreconcilable, publish, expunge,
   removePassage). Before: []; at once: []; after settle: [candidate, mayBeDisclosed true].
   Smallest mend, tried and taken out: a `resolved` change that only `resolved` ones follow stood as the last does, where
   that one is owed:
       const isStill = next === undefined || (isOwed === true && changes.slice(i).every((l) => l.stood === "resolved"));
       const stood = one.stood === "resolved" ? (isStill ? isOwed : null) : one.stood === "stands";
   With it the run answers [] after settle too, and all 14 cases of owed.test.ts pass. It wants the case above in the suite.
   Its limit: a question reopened and concluded otherwise between two firings isn't seen by it.

## Smaller

- An owed conflict on a passage that only overlaps the one cited, or on an amount read there, is told after by the note
  alone: `docketOwes` and `conflictsToDisclose` have it no more (disclosing.ts `heldBy`, marks.ts `lostOn`). The contract
  states it; nothing left can tell which stood where. By reading, and by the suite's own case. The description must say it.
- marks.ts `sidedBy`: `namedAs` asks the record twice more for each passage of the document held, also where no file gave
  way. Asking once whether there is more than one name is one line.
- marks.ts `lostOn` reads every candidate of the letter anew for each dead passage asked about. See the figures below.
- given-way.ts `standsFor` with no key makes a digest under `null`, a plain one. Only rows raised before the key's table was
  there could meet it: drawing the key in `takeOut` would close it.
- docket-signing's `conflicts` table goes on holding the plain digest of the old address (`a`, `b`). It never leaves.
- A rule's side keeps the portion's number read in the letter, as whoever raised it named it.
- expunge.ts `forget` reads all evidence once for each document expunged (`leftOf`).
- consumer.ts `tidy` leaves the `read_beside` rows of a recommendation that went with its hidden project.
- contradiction-acts `madeFrom` makes every amount of a table anew for each file that gives way.

Cost, run with 250, 1000 and 2000 cloned conflicts on one letter: it grows in line, never with the square. The consumers'
turn after the file went 2.0, 9.2, 19 s; one passage's marks before 0.4, 1.3, 2.7 s, after 0.9, 3.1, 6.0 s; ten dead passages
2.8, 11, 21 s (`lostOn`); a page of the list 0.5 s at most. Asking the names once in `sidedBy` spares about a tenth.

## Looked at and right

Several names of one passage, a name of a name, and a hold that keeps the raw address (by reading); an address is taken
over the file's digest, so one in the copy is never the old one. An expunged document's passage keeps its one name.
Late acts: raising, judging, saying how two differ and concluding are asked again in their transaction.

## pr.md and the page (read after the above)

- pr.md, "so a case published before still counts as disclosing the conflict", isn't true until item 1 is mended: it counts
  only until the next firing. The same of the page's "a published disclosure which [has] the old address still meet[s] the
  conflict": it meets it, and is then not taken to disclose it.
- pr.md states the tradeoff of an overlapping passage and of an amount. It should say outright that a published case no
  longer owes such a conflict either. The page's "Decided here" leaves this tradeoff out.
- The rest agrees with the code read.
