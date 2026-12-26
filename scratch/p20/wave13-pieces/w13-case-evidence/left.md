# w13-case-evidence, after part 1

Written against contracts; type-checked, biome clean. Only test/stamps.test.ts (4, pass) has been run: nothing that touches storage has run yet.
Reason: `stanceOf` and `stancesTaken` of slice/project-stances are still declared only, so whatever imports src/reach.ts (contract.ts too) can't be linked or bundled.

## Built
- src/tables.ts: every table of both parts; its head says which one place answers each fact. src/standing.ts: the three tables as data (CREDIT_, CONFIRM_, LOOK_TABLE), stampShown, statedOn.
- src/state.ts: State, sealed() (a digest under the project's secret), moved() (writes the feed row, returns the act's number, which follows the clock), page places (placeOf, positionAt, placeAfter). src/door.ts: doorFor, ownerOn, contributorOn, askedOf.
- src/credit.ts: standingOf and heldCredit (the credit as one table), namedIn, wordId, remember/whose. creditOf isn't bound: it is heldCredit for each, plus credit pins by pins.ts creditMark (CreditPin).
- src/reach.ts (reachIn), gone.ts, said.ts (left out, how a source knows, sourceHere, daysOf, lookOf), confirmed.ts, material.ts (materialIn), pins.ts, files.ts (bytesIn), ready.ts, look.ts, consumer.ts, start.ts.
- Bound: CASE_EVIDENCE_PACKAGE, startCaseEvidence, the three limits, reachOf, materialOf, momentOf, bytesOf, readyEvidence, leaveOutOfCase, sayHowTheyKnow, homeDetails, checkHomeDetails.

## For part 2
- Merge origin/claude/w12-project-stances first. start.ts: add registerItemProducer to `registrations`, the ops to `provided` (declare.ts has act() with forGood.asksPassword, and look()); dependsOn may need more packages.
- Rows part 2 writes: credit (stood = stoodOf(stands); gone = 1 with level null after an expunging), credit_words (name, reason), credit_shown (thing = the document for a word), credit_ask, credit_sight (source ids, never told), expunged (place is free text; the consumer writes 'material').
- evidenceStill: compare actMark, sourceMark, creditMark; carriageLapsed takes `since` = madeAt(pins.made). sourceMark covers `unsaid`, so give sourceHere the same vouching members materialIn does. withdrawalsWaiting also over behindOf(…, "any").
- creditOf throws for a contribution id no reach in that project has remembered.
- CASE_EVIDENCE_READINGS: none of the tables names a file. Rebuild: only `secret` has to be drawn, which happens at first use; tables of class never come back empty.
- package.json devDependencies, turbo.json and test/workers don't exist yet. The task says that tools/world can't be used here, giving as reason that it rests on this package. I found nothing in it that does (it rests on slice/inquiry); check before starting everything by hand.

## Cases that wait for a world (none is written as code)
1. An observation: sha256 of its words is ObservationShown.capture? files.ts assumes so and its contract doesn't say. If not, bytesOf says file_absent: then a notice on slice/content, or mend files.ts.
2. ownDigest: placeInDocument with { kind: "document", ref: "document" } for a photo and a register's kept file; is `ref` right?
3. The same `ref` in the one unit of an observation's text (textOfCase).
4. One document in every form (whole, cleaned, covered, photo, extract, unchecked): `own` is not in `stated` or `files` where sealed.
5. Unseen, gone (open, and limited to another project), and no session: all `unseen` but the one the call could have seen.
6. reachOf: a calculation's, a standard's, an occurrence's and a connection's documents; a finding concluded no longer has version null; a hidden leg only sets `withheld`.
7. readyEvidence: from an unnamed source today waits, sealed and own; after the day the sealed token is shown; an archive nobody asked for isn't asked; paging past 10.
8. leaveOutOfCase: tells_no_hour; left out, then put back. sayHowTheyKnow: source_not_withheld.
9. homeDetails and checkHomeDetails: shown_moved after another look; detail_unknown; detail_unplaced; a document inside an archive; a new reading counts as nobody.
10. The consumer: an expunged document's rows go, credit_shown stays, the feed says expunged.

## Contract changes
- Prose of "what a draft's case reaches": gradeFactsOf in place of calculationForCase. No item changed: users, none. New dependencies: intake/review, slice/case-judging.

## Weak points to look at
- ofStandard: a norm that isn't a standard makes `materials` unread. A leg of kind `standard` on a law would then block its case; substrate/norms' normDocuments would answer it, but its handle isn't in the start.
- coversOf: a find with no place needs an area marked on the same page, or on any page where the extent names none.
- fingerprintPublic goes by editions alone, not docket entries.

## Notices
None is open on slice/case-evidence. nhg82s7ke and nqety7pt7 (on slice/case-preparation) are met: the lander closes them with the pull request's number. Its share of n87qzr6va: the declaration is in, the readings are part 2's.

## Decisions with their tradeoffs
docs/engineering/slices/port/owed/w13-case-evidence.md, "Decided" and "Owed by others".

## For Bob
None.
