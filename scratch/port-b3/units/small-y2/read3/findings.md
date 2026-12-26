# Third blind reading of 941: the mends (a6f0f7e7e)

Shown by throwaway cases, run alone and removed: 1, 2, 3. The worktree is clean.

## 1. A flag on another team's edition under a finding is told to nobody (run; heaviest)
packages/slice/determinations/src/questions.ts:42-50 (`standingOn`).
`told` is what the whole record reads, narrowed to what the call reads. The whole record is read in the scheduler's context, and there `flagged` of slice/reevaluation/src/reading.ts:467 returns nothing by design ("The scheduler reads none"). So the cause `flagged` is never in `all`, and is filtered out of `told`.
Row: a finding has a leg on another team's accepted edition; a determination rests on it; ann flags the edition (`flagImported`), everything settles. `causesOn` for ann gives ["flagged"]; `stirred` is [] for ann and for bo. Before the mends `questionMoved` asked `causesOn` in the reader's call alone (6e90000dc, stirred.ts:83), and the feed does tell `finding_moved` of it (reevaluation/src/consumer.ts, `flagsMet`), so by reading it was told then.
Broken: whoever something moved for is left untold (z5zsfd, cyhzyr); a look can't keep it as left either.
Mend: keep the call's own causes that match none of the whole's, by their own name, in `told`; settle them by that name too; and count as left a cause the scheduler can't read (that the feed told and nothing in `all` accounts for).

## 2. A success on an event since merged: another in its place loses what others were still to be told (run)
packages/slice/success-records/src/successes.ts:86-97 (`flagsLeft`).
The test is `cites.has(one.source)`, or `cites.has(held.about.id)` for a cause of time. A new success is about the id the event has now (`aboutJudged` gives `held.value.id`), and the old one holds the id it had then.
Row: success on event E, whose day moved by a paper limited to DUES: ann ["flagged"], bo []. E is absorbed by F: still ann ["flagged"]. Bo puts another in its place, naming E: the new one is about F, and ann reads [].
Broken: an act settles only what its member was told (a7tmjt; the sentence on `SuccessShown`). `leftUnderFlag` of determinations has no such hole.
Mend: compare both by `eventIdOf`: keep a cause of time where the new matter is an event and is the same event now.

## 3. Two papers that go together count as one change, and as two if they go one after the other (run)
packages/slice/determinations/src/standing.ts:150-170 (`eachChange`), with `goneOf` of packages/substrate/time/src/moved.ts:331.
A place whose documents are [D1, D2] counts once, though the comment there says "no fewer changes are counted than documents", and 941's decision (4) "where two documents went, each counts". The same for two events that both name [D1, D2]: the second is dropped.
Row: a norm begins at an event dated by D1 (governs) and by D2 (another day); outcome compliant. D1 expunged, settled, D2 expunged, settled: `norm_moved`. Both expunged before the consumer runs: `live`. Whether it falls turns on when the alarm ran.
Broken: two changes never counted as one where the store can't tell (e2accy, decision (4)).
Mend: count documents and not places: the size of the set of documents gone, plus each place with none. (`normMovedSince` uses only the length.)

## 4. A finding that rests on a weaker one is untold to whoever reads that one weaker still (read, not run)
questions.ts:32-38 (`isSame`), with reevaluation/src/reading.ts (`#restsOnWeaker`) and strengths.ts `fallNow`.
The id of `rests_on_weaker` holds which fall it is, by the letter that THIS call reads: `kept.falls + 1` where it is weaker than the letter the consumer saw. Bo, who doesn't see one paper beneath, may read a lower letter than the whole record, so his cause has another id than the whole's; `isSame` joins other ids only for `_unseen` codes.
Row: Q rests on Q2; Q2 falls from A to B for all; bo, without the hidden paper, reads C. Ann is told `finding_reopened`, bo nothing, though `causesOn` gives him the cause.
Broken: whoever something moved for is left untold.
Mend: in `isSame`, two causes of one `why` over the same leg and target are one for `rests_on_weaker` (with the same axis). The mend of 1 covers the telling too.

## Older than the mends, not counted
figures.ts:69: a standing moved s1 to s2 openly is told to bo until a hidden s3 is recorded; then `now.standing === standingOf(read.fact)` fails and he is told nothing. What he is told changes by a hidden thing (8vc2p7). The line stands so on main. Read only.

## The two that the mender showed by reading alone
- A newer edition of a finding the member doesn't see: holds (`pinAnew` with `isSeen`; `newest` stays, also when a held one became published).
- A cause under another code to whoever sees one side: holds. Only `found_wrong` can come here (`causesOn` with version null leaves out what is about an edition), its side is always a claim, and every one-sided conflict on one claim is told to the same members, so `isSame` by the leg joins nothing that bo isn't told.

## Walked and sound (read)
`left_flag`: read wherever the flag is (`flaggedOn` alone reads either), exported, cleared with its success in a purge, no text in it, its presence told to nobody. `flagged` pins and `settled` in determinations; figure pins by `settled`; copies taken over; part in a part's place; retry (`already_revised`, `determination_superseded`, the stamp). `eventMovesGone`: read by `eachChange` alone, tells no call anything, holds ids. An expunged bound, copy statement or basis with an open, a limited and a later released paper: by all documents of that one bound, judged at the asking. Pins hold no day.

## 941's description
- Decision (4), "where two documents went, each counts": not so (3).
- "An act settles by name what its member was told ... and a success in another's place": not so after a merge (2). "What moved under a finding": not so (1, 4).
- "No known fault" falls with these. The other tradeoffs ((2), (3), (5), (6)) stand by the contracts; that a look too many may be asked is in the safe direction.
