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

## 2-10. An order's duty says "These words weren't found in its text as it was read" of the paragraph number that the form asked for. Weight 3, of a court's order
- Orrin v. City of Port Ellery > Hold an order as an obligation > order of 14 December > City of Port Ellery > "The paragraph that says so" (help: "Such as paragraph 4 of the order.") "paragraph 2" > passage of second-order-MC-26-0142.pdf, January 15, 2027 > Hold; then "How was this worked out?".
- Stands there: "The part that says so, as it was entered: paragraph 2 / **These words weren't found in its text as it was read**". The order prints "2. The defendant, the City of Port Ellery, shall file …". So whoever follows the help puts a doubt on a true duty. Made twice; with "1" typed instead of "paragraph 1" no doubt is told (a "1" stands anywhere).
- Should: a paragraph's number isn't held against the text as if it were quoted words (w3rmsn; jv1xs8 "naming the clause"), or the form asks for the words.
- Code: ui/subjects due-working.ts:353 `clauseSaid` on `adoption.inText`; help `screen.proceeding.order-clause-help` (edge/words screens.ts:8521); the test is made in substrate/obligations at adoption. Notices of ui/subjects, substrate/obligations: none has it. Picture 04-paragraph-not-found.png

## 2-11. A case's orders read "Undetermined, because not all later decisions could be read", and not of what. Weight 3, of a court's orders
- Proceeding > Decisions and orders, both orders: "Order · Order of 14 December 2026, MC-26-0142 / Undetermined, because not all later decisions could be read · on December 31, 2026 / Citation not verified". Meant is whether it still stands; a reader takes the order itself for in doubt.
- The same without a subject: "Obligations" on the City's page ("File with the court a list … / Undetermined, because its source states no end …"); "Party to Orrin v. … / Undetermined, because no dates are stated".
- Should: say of what ("Whether it still stands: undetermined, because …"), as an office's holder now does (8ghvb1; E17). Code: ui/subjects proceeding.ts/proceeding-page.ts (`standing` of substrate/judgments, standing.ts:117), person-duties.ts, person-lines.ts. Picture 05-orders-undetermined.png

## 2-12. Forms send a member to another page and have forgotten everything when they come back. Weight 3
- Hold an order as an obligation, all filled in > "Refused … it isn't recorded … whether it is part of government" > the form's own link "Look at what kind of organization it is" > record "Government" > Back: the form is shut and empty (seven fields). The same by design at "Link a decision to what it interprets" > "No part of it is held yet" > "Enter the part on the rule's own page"; and at "Add a party by role" for somebody nobody follows yet: there not even a link to People or a word that they must be added there (Registering has one: "One that isn't there yet is added on People first"), and "Orrin" finds only the case itself, offered as a party to itself.
- Should: what was filled in waits, or the step is done in the form. Code: ui/subjects proceeding-forms.ts. Made once each, the first twice.

## 2-13. Guide "Follow a proceeding": "Show me where" points at nothing in steps 1 and 2. Weight 3
- Step 1 on Add, with "A file or photo" chosen: "The button isn't on this page now. Something may have to be opened or chosen first, or this act isn't one you can do", while "Add this file" is there. The step names `capture_address` alone (ui/wizards/src/library.ts, "Follow a proceeding" and, by the code, "Follow the money" and the others that begin so). With "From an address" it rings "Capture", well.
- Step 2 on the list of proceedings: the same words; "Enter a proceeding" has to be pressed first, which neither the step nor the message says. Steps 3, 4, 5 ring the right button; "Build a timeline" rings all of 1 to 3.
- Notices of ui/wizards: none open.

## 2-14. Who a handed-over paper came from, and who has held it, is asked for, promised to be shown, and shown nowhere. Weight 3
- Add > A file or photo > "I was handed it" > "Who or where it came from: The court's registry, over the counter, on 16 December 2026." and "Who has held it since: Only me." (both required). Add says: "Who made or obtained it, when and how are kept with it, so anyone can see where it came from."
- The document's page says "Nobody has said yet whether a person gave it. / You brought it in."; neither text stands there, with "Say more about this" open, nor on its file page. ui/document/src has nothing that reads the custody (only ui/intake/src/bring.ts writes it).
- Should: y8kt8x (custody is the paper's chain). Weight 1 in kind if the paper's origin is questioned, since what a member said is hidden from the rest; told here as 3. Walked once, confirmed by a search of the code. Not seen by me: a case's own pages (ui/case, ui/published), which do speak of custody.

## 2-15. A suit's kind has to be one of the place's list, so a suit over the closing of a pier is told as a "suit on a budget commitment". Weight 3, of a court case
- Proceeding > Register the proceeding > What kind of proceeding it is: "suit on a budget commitment", "harbour commission inquiry"; without a choice "Choose what kind of proceeding it is." The case's head then reads "Marlow County Court · suit on a budget commitment", above "A suit over the closing of Pier 7".
- The short list is the made-up town's, so weigh it lightly; but there is no "another kind" for a case that a place's list doesn't name, and the choice is required. Code: ui/subjects/src/proceeding-kinds.ts.

## 2-16. A project's objective: "What it is about" offers the same-named without telling them apart. Weight 3
- Objective > State the objective > "Fenn" > Look for it: "T. Fenn / Person, body or thing", "Tobias Fenn / Person, body or thing" three times. The same flaw as 2-1 in another package (ui/projects/src/objective*.ts). Good there: naming somebody with no public role has to be ticked ("This names people who hold no public role").

## 2-17. Small, weight 4
- Held captures: every row, a court's order, a photo and a ZIP too, says "Undetermined, Whether your team holds its figures in a later state can't be told: nobody has said yet what they count and when, or the document is out of use."
- Timeline > Show something else / a signing recorded on the contract's timeline though the same signing, by the same date of the same paper, stands on Tobias Fenn's and the City's: taken without a word, and there are three. (nrsnf3mcc says why joining isn't offered.)
- The page of a due date names the order in bold without a link to it or to its case.
- The case's page shows a link of an order to a bylaw without its grade; both rules' pages show "Connection B".
- A case or person entered by mistake ("Orrin v. …: Its court and number aren't entered yet"; a third Tobias Fenn) can't be taken off. Near nk57g0z00 (a case registered twice).

## Known, met again
nzdvr4ere (the false day on the case's page reads "December 10, 2026 · Undetermined" without why; its own page says why); njtpakgw0 part 5 (2-6).

## No flaw after all
"No office in it is recorded yet" on the City's page beside "Harbour Master · Part of this": the seed ties them by "Part of", which the screen offers an office nowhere (its own is "Position in"). "Not the same person" by names in two passages earns D though the sign maker writes it himself: by ff5qgg.
