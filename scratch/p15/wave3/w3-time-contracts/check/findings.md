# Findings, blind (papers of substrate/time and substrate/calendar, ea4da6e4)

T = docs/engineering/slices/splits/contracts/substrate-time.ts; K = .../substrate-calendar.ts

V1 defect T:1067-1077 (with K:661-676). TeamEvent leaves out of `concerns` and `answers` an event the team does not see, and nothing says one was left out. The kept promise of LateStageMeasure rests on "names no event at all": today (src/lateness.ts laterOf, casesOf `alone`) a late item that concerns a hidden meeting still names an event, so belongs to no case. From TeamEvent calendar sees it naming none and gives it to the one meeting its instance holds: another meeting's minutes make that one late, or on time. Breaks the LateStageMeasure promise, jh23xx, 8ghvb1.
V2 gap T:127-137 (TimeStart.traverse, import at T:60). Only src/due.ts walks traverse, and it goes to calendar; the drawing gives traverse to calendar alone and the new head of time dropped the sentence. Time still demands a handle and a dependency nothing of it uses. Breaks the drawing (time.md, "No cycle").
V3 gap K:989-1003 with K:12-24. overdueRaised leaves out what was raised for an item taken out. Placed again with the same day, the stage has the same key (src/scan.ts `counted`: from, fromWhen, due), so no scan raises it anew, and a reader whose position went on meanwhile never hears of it. The paper promises raising anew only for another day; head rule says that placed again it counts for overdue.
V4 gap T:415-427 with T:398-413, 386-396. askForDate holds an ungraded fact; recordDatedFacts later answers one held and does not hold it again, so the letter a reading earns is lost for good, by the order of two acts, and every event attested by it is ungraded. Not said.
V5 gap T:429-435. markDatedFactsStale: the mark stands "until recordDatedFacts is given the same date" again. askForDate and holdEventFound now hold facts too (holdFacts clears the mark), and neither says whether the mark goes.
V6 gap T:674-712. holdEventFound takes "the rest as holdEvent takes it" but has no `directness`, nor says which is held. Minutes that only report a happening would be held `direct`, uncorrectable.
V7 standard K:487-507, 380-417. placeInStage and StageReading depend on the head's rule "an item in a stage" (placed again is answered; an event stands once by the id it stands under) without naming it. xh1y8s.

Checked, no finding: 178 items each once (RegistrationRefused, SlotClosed written in both); comments, canon lines and code equal but for the changes listed by my script; order kept; both type-check against the real contracts with no unused import; formatted; no import upward or circular; 71,706 and 58,676 bytes.

After reading the account: no A findings. TimeStart.traverse is known there ("26 callers"); V2 stands. The undetermined grade of a member's date is named there as a tradeoff, without the loss in V4. V1, V3, V5, V6 aren't mentioned.
