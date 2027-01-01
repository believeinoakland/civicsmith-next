# Findings, story 2 (copy s2, main at c8aa3b89c5; wide as ann unless said). Ids: ENT-2027-0007 Tobias Fenn the Harbour Master, 0015 Tobias Fenn of Kettle Lane Signs, 0017 T. Fenn

## 2-1. A document: whom a passage names is chosen from two "Tobias Fenn" that can't be told apart. Weight 3, of a named person (a wrong guess ties the contract to the wrong man)
- Get there: contract-2026-14.pdf > choose the line "For the Town: Tobias Fenn, Harbour Master" > Say whom a passage names > Who or what it is: "Fenn" > Look for it > "Choose one of these".
- Stands there: "Tobias Fenn / Tobias Fenn / T. Fenn", nothing beside them, no link; once chosen "You chose: Tobias Fenn" doesn't tell which either.
- Should: as the same choice on a person's page and on Timeline says it: "Tobias Fenn · Person · Kettle Lane Signs, from May 1, 2021, its end not stated · added …" (rtc5ed, 96be7r; E11 of the first walk, mended in ui/subjects `choosing.ts` alone).
- Code: ui/document/src/naming.ts (the field "named") and the document's own chooser. Made three times. Nothing logged. Notices of ui/document: none has it.
- Picture 01-two-fenn.png

## 2-2. A person's facts read "Undetermined, because no dates are stated", first of all, a dated death too. Weight 3, of a named person
- Get there: Tobias Fenn > Add a fact from a document > Name "Tobias Fenn", or Death "2026-09-20" > a passage > Add it.
- Stands there: "Death: 2026-09-20 / Undetermined, because no dates are stated"; "Name: Tobias Fenn / Undetermined, because no dates are stated". What is undetermined isn't said; beside a day it contradicts itself, and it is the most prominent thing in each row.
- Should: of a birth and a death nothing of when it held; of the rest, that it isn't stated since when (8ghvb1 says of what; E17 was mended so for an office).
- Code: ui/subjects/src/person-facts.ts `factRow`, `period(fact.valid)`; parts.ts:866. The form too asks a death "Since" and "Until".
- Picture 02-facts.png

## 2-3. Once chosen, and everywhere an act names them, the two "Tobias Fenn" read alike again. Weight 3, of a named person
- Timeline of Tobias Fenn (Harbour Master) > Signing > Add who took part > "Tobias Fenn · Person · Kettle Lane Signs, …" > Signed it > Add who took part. The list to choose from tells them apart; then the page reads "Signed it: Tobias Fenn" and "Signing · September 1, 2026 · concerning Tobias Fenn · Tobias Fenn" (one is the Harbour Master, the other the sign maker), and after the correction to the right man exactly the same words. On T. Fenn's page: "Tobias Fenn · Claimed the same person": which, isn't said. Only following the link tells.
- Should: where the record follows more than one of the name, what tells them apart stands beside it (96be7r, b2hfhj). Code: ui/subjects timeline-own.ts, timeline-page.ts (the event's title), person-same.ts. Made twice. A mistake of identity can't be seen by who reads the page.

## 2-4. Every event that a member records from a document reads "Undetermined, because it can't be told yet how this was established", for good. Weight 3
- Timeline > Record an event > Signing > A document > contract-2026-14.pdf > "September 1, 2026 · Signed · page 1" (or a day read by the member in the form itself) > Record an event. Opened again later, the same; the seed's two events so too; and each link, each part taken and each row of "What they decided, signed, wrote and said".
- Nothing is pending and it is known how: a member read it on a page that is named. The same event on the member's bare word shows "Testimony D", so a paper looks worse than hearsay. On a phone it is the biggest thing of each entry.
- Should: the grade that a member's reading of a passage earns (as a fact of a person by the same way: "Capture C"), or a sentence that is true and says what is open. 84kats ("graded"), 8ghvb1.
- Code: substrate/time/src/dated-facts.ts `askForDateRun` holds `letter: null` until a program gives the same date (contract.ts:522); ui/subjects/src/parts.ts:664 `gradeOf`, word `screen.subject.grade-untold`. Notices of substrate/time and ui/subjects: none has it. Made five times.
- Picture 03-events-undetermined-phone.png

## 2-5. A link between two events that a document states can't be recorded without a day read in that document. Weight 3 (2 where the paper gives no day)
- Timeline > Link events > Communication "Is given as the cause of" Vote > A document > a passage of minutes-2026-09-14.pdf > Say how these events are related.
- Stands there: "Choose the date that was read in the document first." A link has no date; a letter that says "we closed it because of your vote" and bears no day can't be given, and for a cause no other ground is offered. I had to choose "September 14, 2026 · Meeting", which has nothing to do with the cause.
- Should: wmnd97, 4gc66g: the passage that states it is enough. Code: ui/subjects/src/timeline-forms.ts:250 (one form of "what says so" for events and links); substrate/time's attestation by a passage is there (`passage`). Made twice.
- Beside it (weight 4): where "Is given as the cause of" is chosen, "My own word" is gone without a word of why (njtpakgw0 part 6 asked "say why"), and pressing then says "Say whether a document says so, or you do."

## 2-6. A vote of 14 September "Authorizes" a signing of 1 September, and nothing remarks on it. Weight 3
- As wmnd97; both days stand on the page. **Open notice njtpakgw0, part 5, has it** ("a mark where what authorizes is later than what it authorizes"): the link is shown now at both events and can be withdrawn, the mark isn't there.

## 2-7. An event recorded by mistake can't be taken back; it can only be told as something else. Weight 3
- Event's page > Say what became of it: "It took place, or is still to come as planned / Canceled / Postponed / Rescheduled / Moved online". A statement that never was had to be marked "Canceled": it stays on Tobias Fenn's timeline and on his page under "What they decided, signed, wrote and said" as a canceled statement.
- Should: c8rw4e, a withdrawal with a reason, as a fact, a link and a claim have. Near it, not the same: njtpakgw0 part 2 and nrsnf3mcc (entered twice), ntzdaa84m (who took part).
- Code: substrate/time `setStatus` closed list; no op withdraws an event.

## 2-8. After each correction: "What was changed is recorded, but not all that may rest on it could be marked to be looked at." Weight 4
- Say who it was instead; Say what became of it: both times, though nothing in the record rested on the event. substrate/time/src/cascade.ts:72 answers `other_scope` for every event always, so the warning says nothing and teaches to be ignored. The code's own word is truer: "Something in a project you can't see from here may rest on this too."

## 2-9. Small, weight 4
- Document, "People and organizations it names": "Undetermined, Names could not be looked for in it because …": a capital after the comma.
- Person > a fact > Withdraw this fact: as the reason opens, "recorded by ann on …" floats half way down the row at its left.
- Right after a claim by two passages is recorded: "a name that is still being read, page 1" in place of both papers, until the page is opened again.
- Timeline: "·" alone on a line between two "Undetermined" boxes.
