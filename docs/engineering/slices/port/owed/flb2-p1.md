# `flb2-p1`: judgments, calendar and contracts follow a letter whose file gave way

Stands on [`flb2-k.md`](flb2-k.md) and lands with it.

## Met

- `substrate/judgments`, `substrate/calendar`, `substrate/contracts`: what each read out of a letter's old file is hidden from the moment the file gives way, and removed by the act it followed; what is read in the copy stays (`files: true`); but for an event's day in `substrate/calendar`, which waits for `substrate/time` (below). `gaveWay` is told by `judgmentsExpungedUnderHold`, `calendarExpungedUnderHold` and `contractsExpungedUnderHold`.
- All three: whoever may see the letter is told that something read there was removed, and the day, by `removedNotes` of `kernel/passages` alone, beside what may lack it; to anybody else nothing is said (`tnxf4b`, `xr88q9`; decided by the discussion session, 26 December 2026).
- `substrate/contracts`, `substrate/calendar`: a contract, or a progression, that a search found by what went is found by what is left, by whoever may see the letter; the search tells nothing.
- `ui/subjects`, `edge/words`: Proceeding, its list, and a flow of steps on the Timeline say so, in one sentence for every screen (`screen.subject.removed-from-letter`), which leads to the letter.
- All three: an act that waits for a passage to be judged compares the version it was judged by with the live one as it writes, and judges again where that moved.
- `substrate/calendar`: `nyqcncy6a` (`9nx9n3`). The package did so already: `dueDateRun` (`src/due.ts`) gives the answer of `found/civil-time`'s `due` whole, with both days, the earlier first, and the office's practice beside them; and a stage is overdue only past the last day (`latestOf` in `src/progressions.ts`, and `overdueOn` for the body's side there and in `src/observed.ts`). `dueDate`'s comment, which told it of an office of no known level alone, is mended, and the entry is cited.

## Owed by others

- `substrate/time`: `eventListed`, `eventOf`, `eventOffs`, `datedFactOf`, `teamTime` and `attestationSeen` give nothing that was read in a file its document has no more, from that moment; and `seenOrGone` answers of such an attestation as of one whose document was purged, that is, whether the call's sight could have seen it. `substrate/calendar` needs no new item: by the first, a day that a scan reads after the instant is the copy's, and by the second a position in `overdueRaised` given before stays good. Until then a day read in the old file stays in `overdue_raised` where the event still holds it by the old attestation.
- `kernel/dimension`: a walk of joins has no room for a note, so a subcontract's join that went is told where the contract at either end is read (`joinsRemoved`), and nowhere where neither end has a record.
- `substrate/organisations`: that a contract's party went, its line or a signing event read in a letter's old file. `readContract` says only whether a party is recorded, by the `PartyReader` that `substrate/organisations` fills with a yes or no, so it may say `none_recorded` of one that went. The note stands on an organisation or a person (`about: "party"`), and is told where the lines are read.
- A page for a contract, which no package draws yet: it says `removed` and `joinsRemoved` by the sentence that `edge/words` holds.

## Decided

- `substrate/judgments`, `substrate/calendar`: a facet's caption and a definition's basis are noted on their own version, and the next version, being a later reading, says nothing of it. So whether a hold kept the row can't be told from the note.
- `substrate/judgments`: one note stands for a caption, a number and a description, which are read as one.
- `substrate/calendar`: where the caller is told that a basis went, stating one anew is a change and is written, though name and stages are the same (*reading* of `eqp3bt`); else it could never be read again from the copy. Whoever isn't told is answered as before.
- `substrate/calendar`: that a body's recurrence went is told on an organisation, so of what went as confidential only to whoever could see the document removed (`about: "party"`; `3d7khy`, by item 931 (b)). It is the one such place in the three packages: a proceeding, a progression, and a contract with its clauses, its period and its joins to other contracts are none.
- `substrate/calendar`: in the whole team's sight nothing is told of it (`ExpectedMeetings.removed` is empty), since the ground isn't given and the caller may know what others may not. *Tradeoff:* who shows a member what was read there asks in that member's own sight for the note. And a recurrence that is hidden can't be withdrawn, as one removed can't.
- `substrate/contracts`: no mark is kept, since each passage keeps its document and each row its instant once the words are out. One note stands on a version for its text, clauses and requirements.
- `substrate/contracts`: whoever may not see every document a contract rests on doesn't find it in a search still, that of what went among them, so nothing they read changes.
- `substrate/contracts`: a bundle is noted again while a later file of the document waits with more of it.
- `substrate/calendar`: when a scan first read an event's day is kept with that day (`Anchor.read`), and not on the row, since a later row may repeat an earlier one's day. *Tradeoff:* one more instant for each event in each row; one held before says none and counts as read in the old file.
- `substrate/calendar`: `progressionOf` withholds a basis read in the old file too, though it applies no sight, since nobody may read it any more. It carries no note, for the same reason; `readProgression` does.
- `substrate/contracts`: a clause goes by when its version was held, since it lies within that version's text; and no clause can be held any more in a version whose text was the old file's. *Tradeoff:* what the copy says is held as a next version, which must name the document that amended the text, and there is none but the letter itself.
- `substrate/contracts`: a join says when it was made; one that doesn't was made before any file could give way.
- `substrate/judgments`: the hold on the record is the one that `judgmentsFollowExpunged` is given, so its start asks nothing new. *Tradeoff:* no facet can be read before that is called, which throws; `app/plane` calls it at its start.
- All three: no version or digest of a document is kept (item 925): the version is compared while the act runs, and forgotten.

## Must act

- `substrate/contracts` `clauseAt`, `TermsVersion`, `PeriodBound`, `ContractRead` -> `substrate/obligations`: where a clause, or the bound of a contract's period, that an obligation rests on reads unknown or withheld, hand its `removed` on beside it, so that whoever may see the letter reads that it went, and the day. Until it does, such an obligation is hidden with nothing told.
- `substrate/contracts` * -> none: comments.
- `substrate/calendar` `ExpectedMeetings`, `expectedMeetings` -> `slice/watches`: it keeps a body's coming meetings from the whole team's sight, where `removed` is always empty; where it shows them to a member, ask `expectedMeetings` in that member's own sight, and say its `removed` beside them, by the sentence of `edge/words`. Until it does, those that a removed schedule gave are missing there with nothing told.
- `substrate/calendar` * -> none: `DefinitionRead` is a `Definition` with one field more, which `ui/subjects` shows, here; the rest is comments.
- `substrate/judgments` * -> none: `ProceedingFacet` has one field more, which `ui/subjects` shows, here; its other user asks only whether there is a facet.
