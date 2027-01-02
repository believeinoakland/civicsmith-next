# The last reading of item 1418 (claude/sm-b32-joint): NOT SOUND yet, two mends of weight 4 open
Head 31721af2bf, pushed. Stopped at the token limit. Nothing was run but the types and biome of ui/subjects. Everything below was found by reading.

## Done
- acf35ed353 ui/subjects src/standard.ts `boundSaid`: a law whose end was lost to the member read "its end not stated", untrue. It reads "an event" now, as once the event was withdrawn, but with no link. Weight 3. Types of ui/subjects clean; no case, suite not run.
- 31721af2bf: claude/sm-b34-rests (dc9d4565f2) merged without a conflict, and its code read. **landing.md is NOT changed**: ruling 50 isn't in, and the line of "Not built" still stands, since one sentence of ruling 50 is untrue until B is mended.

## Open, not mended (no code of it is written)
**A. Weight 4. An occurrence tells Bo that the other event was withdrawn.** `deriveOccurrence` (obligations src/occurrences.ts, `evidence:` of the answer) hands on `withdrawn` of each calculation that isn't withheld, with the id of the lost event B. The door (app/plane src/event-names.ts) renames B to the id Bo knows it by, which is A's: so he, and the assistant, read that A was withdrawn. That is untrue and a sign of the joining. It is why the match was made `null` (ruling 44).
Mend: leave out of the answer each `withdrawn` event for which `isLost(state, ctx, { event })` holds (asked with no instant), and the field where none is left. `standsOn` (src/stands-on.ts) reads the answered evidence, so its new block must then also take, of calculations not withheld, the calculation and its lost events from `evidenceFor`. Say it at `MeasuredEvidence.withdrawn` in obligation-forms. Case: a third one in obligations met-lost, with `w.fakes.evidence` giving `meets: null, withdrawn: [events.one]`.

**B. Weight 4. A calculation made AFTER the joining, over a table made before it, tells Bo that the duty was met, though it is withheld from him.** Ruling 50 says "undetermined"; the code doesn't do that. `restsOnWithdrawn` (analysis src/withdrawn.ts) asks `eventLost` of a table's events as of when the CALCULATION was made. After the joining `knownBy` lists A's paper for B's id, so `eventLost` is `null`, nothing is "withdrawn", and `occurrenceEvidence` gives `meets: true, withheld: true`. Obligations counts it: "met", and no calculation is named. Where the table only rests on B and isn't withheld, the same gives "met" by a calculation that he sees (the "known edge" of mended-2.md).
Mend: `SeenThrough` of datasets gets the instant at which the table, set or draw was made (`countedThrough`, src/resting.ts; no test compares its answer), and `restsOnWithdrawn` asks by that, the latest declaration first. And a guard in `occurrenceEvidence`: one that is withheld never has `meets: true` (`isBehind` also where `isWithheld`). Case: in event-row-lost, a second calculation made by ann after the joining; told(bo) gives `[id, null, [award], true]` for both.
To the coordinator's question: "undetermined" for such a calculation tells no joining. It is what Bo would read had nothing been joined, but that the calculation isn't named. "Met" does tell of something hidden.

**C. Weight 2 to 3, not verified to the end.** `restsOnWithdrawn` goes by `inputsHeld`, while a workbook's tables are in its bindings (`refsHeld`). Ruling 50 says that it holds for a workbook. Look whether a workbook's tables are among its inputs; if not, use `refsHeld`.
**D. Weight 2.** standsOn's new block asks only where the reason is `event_withdrawn`. Of a duty still pending the lost events aren't taken, though whoever sees them reads "met".
**E. Weight 2.** `marksRead`: a withheld calculation goes by its marks as kept. One marked stale by its figures, and not lifted yet, reads "overdue" to Bo until the next pass. It passes by itself.
**F. Weight 1 to 2, left as they are.** The recorded change "met" by B goes from Bo's list of changes at the joining (`datingSeen` asks `eventWithdrawn` without `beside`); the last one told stays. Where a later version's start was lost and its stated end has passed, a duty reads "nothing is owed any more" (ended.ts `wentOn`), which is true.

## My own table (before mended.md): holds
Undetermined before and after, by reading: B withdrawn and kept; B joined into A; three in a row; parted; matched by another after the withdrawal; paid at B; a stage that held B; a law's end, repeal, override, adoption or reliance at B. Brought back: met again. Gone, not withdrawn: as before. The team's pass and overdueNow ask by each sight alike. But for A and B nothing found turns from undetermined to overdue or back.

## The prohibition: sound, but for what is raised
- Duties and powers stay on the old path in all five places. An old "overdue" row stays in the record, out of the notices; the next pass records "undetermined" after it (cause `source_changed`).
- `kept_untold` is worded in edge/words; every page found that shows a reason goes by that vocabulary.
- "Nothing is owed any more" of a prohibition comes only of an event called off, a source that ended or an exception: neither praise nor blame.
- `everyDutyMet` is never true where a prohibition arises, so a plan that waits for it waits for good. Before, only a match could make it true. A phase that waits for met or overdue: owed by ui/matter, on the owed page.
- A table frozen before keeps "overdue" in its rows. The published "Owed by ... Due ..." is raised (prohibition-published.md).

## Old cases
By search, none found untrue: no old case derives a time of a prohibition but the one changed in understanding, and none of the ten that withdraw and join in the packages concerned keeps the withdrawn event, or else it joins before it withdraws. Not searched: time's own cases, office-acts', and those of packages above.

## Not looked at
The notices and canon entries themselves; the case files of datasets and organisations; landing.md beside the code but for rulings 9, 10, 40 and 44 to 49; types above the packages that lost-rests touched; biome over the whole branch.
