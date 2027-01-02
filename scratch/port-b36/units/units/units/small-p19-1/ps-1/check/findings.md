# Findings, verify ps-1 (probes in check/time/p.cases.ts)

V1 (defect) packages/substrate/time/src/import.ts:365-370 and :410-417, src/marks.ts keepUnder.
What an import does for a row held is kept under the mark only where the event moved or a participant was corrected. A participant added (bringParticipant answers [] at its end), a status brought (bringStatus) and a place brought (bringPlace) leave no row in source_row_done, so the same row given again under the mark is brought in again, over what another import did since.
Probe "participant added": event held; M gives a vote "aye" for a person not held yet (first answer: corrected []); N states "nay"; M given again puts "aye" back, answers corrected:[event], which the first answer hadn't, and sets off a cascade. Probe "status and place": M brings canceled and Hall 1; N scheduled and Hall 2; M given again leaves the event canceled at Hall 1, with "source_changed" logged again.
Breaks: contract importSourceRows ("What is written ... under a mark is kept with it"; "A row for which something was done under the mark, and that states the same, moves and corrects nothing again, whatever another import did since"); the task ("Nothing is written, moved, corrected or set off a second time").

V2 (gap) packages/substrate/time/src/import.ts:419-444.
A row whose larger event was refused for a loop is done, yet has no `within` row, so each giving again logs "within_refused" in the event's history again. Probe "loop logged": E within F, F within E, given twice under one mark: two within_refused rows instead of one.
Breaks: the task ("Nothing is written ... a second time").

V3 (gap) packages/substrate/time/src/import.ts:264-270 (saidOf).
The digest keeps the participants in the order given, so a row that states the same participants in another order isn't recognised as stating the same and is brought in again. Probe "participants in another order": M writes two votes; N corrects one; M again with the two in the other order undoes N's correction, answers the event as corrected too, and sets off a cascade.
Breaks: contract importSourceRows ("states the same, moves and corrects nothing again").
