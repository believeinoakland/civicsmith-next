# Findings, group E

## E1 — A person's page says that no document names them, where four do (weight 3, of a named person; the same of every body and firm)
- `/app/person/ENT-2026-0007` (Tobias Fenn), as ann, wide; and `/app/people`, every row. Come to by Home › People › Tobias Fenn.
- Stands there: in the head, "Harbour Master, from April 1, 2024, its end not stated · **named in no document you can see**"; below, "Documents that may name them … Each has one of the names above, and nobody has matched it yet. … **No other document you can see has one of these names in what was read of it.**"
- The same page cites "contract-2026-14.pdf, page 1" for the post, and that page reads "For the Town: Tobias Fenn, Harbour Master". Find, with "Tobias Fenn", shows Ann four passages that hold the name: lease-pier-7.docx, lease-pier-7-amendment.docx, letter-scanned.pdf, contract-2026-14.pdf. On People also "City of Port Ellery", "Dray and Sons", "Port Ellery Selectboard" and "Marlow County Court" each "named in no document you can see".
- Should: what was read (all four were read, "Every word was read") is not said to lack the name; or it is said that names were not looked for in N documents yet (27322k, n8eedk "which name it"). People alone explains the count ("by a name that was matched to them"); the person's page explains nothing in the head.
- Cause: `documents_naming` (substrate/entities) answers only from references that were detected in a document; none was ever looked for (each document waits for that, see E2), and the page treats "nothing detected" as "read, and not there": `ui/subjects/src/person-says.ts:363-367`, word `screen.person.may-name-none`; the head `screen.subject.named-in-none`.
- Pictures: person.png, people.png, person-connected.png. Nothing logged.
- Seen again after "Find the people and offices it names" was pressed on the contract, the minutes and the order: the same words.

## E2 — "Find the people and offices it names" does nothing for a contract or a court's order, says so nowhere, and there is no way by hand (weight 2)
- `/app/document/<contract-2026-14.pdf>` and `<order-MC-26-0142.pdf>`, section "People and organizations it names", as ann. Pressed "Find the people and offices it names", four times on the contract over a minute.
- Stands there each time: "Recorded by ann, December 31, 2026 at 5:44 PM. **No name in it was matched to somebody or something your team follows.**" Opened again later: the same.
- In the record the part stands `not_done`, `no_reader` ("because no program here lists what is in a document of this kind", `edge/words` intake-interpretation.ts:95, which no screen shows). So "No name in it was matched" is no outcome of a look: nobody looked. The contract names Tobias Fenn, Dray and Sons and the City of Port Ellery, all followed. The minutes of 14 September stand `done` with 0 names found, though they name the same three (made as a PDF; the page kind has another reader).
- No way on: "match" and "Say from what you know that a document names them" (acts of 27322k) are drawn only on a name that a program detected, on the person's page and on the document's (`ui/subjects/src/person-says.ts:290-350`, `ui/document/src/naming.ts:182`). So on Civicsmith without AI no contract, lease, order or letter can be tied to a person, and step 1 of `cnratr` ("opens a person's page from a name in a document", dvte5j) can't be done from one.
- Should: the reason it couldn't be looked for, and a member's own way to say that a passage names somebody (3f1ekm, 27322k, dvte5j).
- Picture: doc-names-contract.png, doc-names-order-MC.png. Nothing logged.

## E3 — "No other record looks like this person", with "T. Fenn" in the same list (weight 3, of a named person)
- `/app/person/ENT-2026-0007` (Tobias Fenn) and `/app/person/<T. Fenn>`, "Same person?" › "Records that may be the same person", as ann.
- Stands there: "No other record looks like this person." People lists "T. Fenn" and "Tobias Fenn".
- What was compared is only whether a name is letter for letter the same or a number is shared (`substrate/people/src/identity.ts:512-535`); the sentence says more than that. Should say what was compared: that no other record has exactly one of these names, or a number in common (96be7r, a match is explained field by field).
- Picture: person.png. (That nothing is suggested by likeness is no finding; the words are.)

## E4 — "Records that may be the same person" shows a post as a bare id (weight 3)
- `/app/person/ENT-2026-0013` (a second "Tobias Fenn"), as ann. Stands there: "Tobias Fenn / Identifiers: / Names: Tobias Fenn, Tobias Fenn / **Posts: / ENT-2026-0008** / Dates: / The best grade a claim on this would earn: Connection C". ENT-2026-0008 is the office "Harbour Master"; a member can't tell whose post it is, nor that the empty side is this record's. The one field by which two people of one name are told apart isn't readable.
- Should: the office's name (96be7r, explained field by field). Cause: `substrate/people/src/identity.ts:529` gives ids; `ui/subjects/src/person-same.ts` names none of them.
- Picture: person-dup.png

## E5 — A second record of the same name is made without a word (weight 3, of a named person)
- `/app/people` › Add someone the record follows › Their name "Tobias Fenn", A person › Follow them, as ann. A second "Tobias Fenn" is there at once; neither the form nor the head of the new page says that the record follows somebody of that very name already. Only far down, under "Same person?", does the new page list the first.
- Should: b2hfhj "A person is never created again per source or per role": say beforehand that the name is followed already, and offer that record (it may be another person, so the choice stays).
- Picture: person-dup.png

## E6 — "A street address is never recorded", and one is (weight 3, of a named person)
- `/app/person/ENT-2026-0014` (Nell Achterberg) › Add a fact from a document › Town or area, as ann. Help under the field: "A town, a postal code or a neighborhood, as the document writes it. **A street address is never recorded.**"
- "14 Capstan Street" is refused ("This holds what looks like a street address, which your team's record doesn't keep here"). "14 Ropewalk" (a street of the town, by its own pothole reports) is taken: "Town or area: 14 Ropewalk … Capture C", seen by the whole team.
- Should: the promise is kept (n9s455 "never a street address", vkn739), or worded as what is tried: "one that Civicsmith recognizes is refused". Cause: `substrate/people/src/contacts.ts` finds by street words alone; a house number before a name with none passes.
- Picture: achterberg3.png

## E7 — A fact that the cited page doesn't hold is taken, and shown as the document's (weight 3, of a named person; to judge)
- The same page › Death, "2026-09-20", passage minutes-2026-03-09.pdf page 1 (a page that says nothing of a death, and is six months older). Taken at once. Stands there: "Death: 2026-09-20 / Undetermined, because no dates are stated / minutes-2026-03-09.pdf, page 1 / Capture C". The same with "14 Ropewalk", which isn't on that page either.
- The form says "The fact, as the document states it. Copy it as it is written there." Nobody is told that the words aren't in the passage, neither who enters it nor who reads it afterward, and the row names no member who entered it. A slip in choosing the passage makes a cited death of a living person.
- Should: say that the passage doesn't hold these words (the words are held: the passage's text is shown in the form), and who recorded it.
- Picture: achterberg3.png

## E8 — "Claimed not the same person" is recorded, then shown nowhere under "Same person?" and can't be withdrawn (weight 2, of whether two people are one)
- `/app/person/ENT-2026-0013` (the second Tobias Fenn), as ben: "Say whether they are the same" at the first Tobias Fenn › Claimed not the same person › Their names, in two passages (lease-pier-7.docx ¶6; contract-2026-14.pdf page 1) › grade C › why › Record what I say. It is held (`identity_claim`, `not_same_as`), and the picture of connections says "Claimed not the same person C".
- Under "Same person?" stands, opened anew: "**No member has said that another record is this person. / Records that may be the same person / Tobias Fenn** … Say whether they are the same". Ben's word, his passages and his reason are nowhere on the page, on neither of the two records; the pair is still offered as if nobody had looked; and there is no "Withdraw this claim", so a wrong "not the same" stands for good. The same by the code for "Unsure".
- Should: every claim on the record with its grade, why and a way to withdraw it (dk21v7 "same as", "not the same as", "unsure"; 27322k "Withdraw a same-person claim"; j4vmk8; c8rw4e).
- Cause: the page lists only `identityOf`, whose cluster keeps a "not the same as" only where both records are already joined by "same as" (`substrate/people/src/identity.ts:441-462`), and never an "unsure"; `ui/subjects/src/person-same.ts` reads no other list of claims, and `samePersonCandidates` leaves none out.
- Picture: dup-graph.png
- Unsure tried too: the same, shown nowhere. Once somebody adds "same as" through a third record both are shown well ("Undetermined, because members said both …"), and can be withdrawn; with that claim withdrawn, they are gone from the page again.

## E9 — In the picture of connections a power is called "something owed" (weight 3, of an office)
- `/app/person/ENT-2026-0008` (Harbour Master) and `/app/person/ENT-2026-0007` (Tobias Fenn), as ann. The power "lease a pier" (Bylaw No. 1241, clause 5: "The Harbour Master **may** lease a pier") stands in the picture as "Holds the power to → **something owed** / something in the record".
- The gap that powers and duties go without their own name is known (explore, plan §5); what it says instead isn't so: what an office may do is nothing it owes. Should: "a power", or the plain "something in the record".
- Picture: office.png, person.png

## E10 — An obligation is entered with "the words that ask it" that the rule doesn't hold, and nobody is shown them (weight 3, of an office)
- `/app/person/ENT-2026-0008` › Enter an obligation: rule Bylaw No. 1241; "The words that ask it" ("Copy them from the rule, as they stand there"): "The Harbour Master shall burn every lease."; what has to be done: "publish every lease of a pier"; Signing; 30 days; passage bylaw-1241.docx, clause 6. Taken at once, with no word; the duty then stood among the office's obligations.
- Neither on the office's page, on the duty's (`/app/due-date/…`) nor on the bylaw's does "the words that ask it" appear, so another member can't see that they are wrong. Withdrawn afterward by "Withdraw this duty", which works.
- Should: say that the rule's text, which is held, doesn't have these words; or show them beside the obligation ("what is asked of them and by which rule", 27322k).

## E11 — Where somebody is chosen, two people of one name can't be told apart (weight 3, of whether two people are taken for one)
- `/app/timeline/ENT-2026-0005` › Add who took part › Who took part, "Fenn", as ann. Stands there: "Tobias Fenn · Person / T. Fenn · Person / **Tobias Fenn · Person**", nothing else, no link. One holds the post of Harbour Master, the other has none; members have even said that they aren't the same. Whoever chooses must guess, and what he "signed" goes to one of them. The same in every such list (`ui/subjects/src/choosing.ts`): "The other record", "With", "Whom or what it is with"; and once chosen, "Tobias Fenn / Choose another" doesn't tell which either.
- Should: what People's own row says ("Harbour Master, from April 1, 2024"), or, with nothing known, when it was added and by whom.
- Picture: part-look.png
- Beside it (weight 4): "What says so" in the same form offers "from a date that a document states", without naming the document.

## E12 — A hearing still to come stands under "What they did" with nothing to say so (weight 3, of a court)
- `/app/timeline/ENT-2026-0011` (Orrin v. City of Port Ellery), as ann, 31 December 2026. A Hearing recorded from order-MC-26-0142.pdf ("is set for a hearing on 21 January 2027") with "It took place, or is still to come as planned".
- Stands there: "WHAT THEY DID / … / **January 21, 2027 / Hearing** / Capture B · order-MC-26-0142.pdf". The same look as the filing and the order, which took place; no line for today, no "still to come". The one choice that a member has for a thing planned is worded so that it leaves open whether it took place, and what they chose isn't shown.
- Should: what is planned isn't told as done (hr9qj5 "What happened, in order"; z972r0): a mark on what lies ahead.
- Picture: tl-suit.png

## E13 — An event can be recorded from a document only by a detour that nobody is led through (weight 2)
- `/app/timeline/ENT-2026-0005` › Record an event › A document › passage from minutes-2026-09-14.pdf, as ann. Stands there: "No date is recorded from this document yet. Record the one it states, then choose it here. / Record a date this document states". That link opens Find in this, an empty form ("Pick what to look for"); what was filled in on the timeline is gone, and nothing leads back.
- There, for "Record a dated fact": (1) "For which question" says "**You may leave this as it is**", and the act then refuses: "Choose a question above first. A date is taken from a document only for a question that cites it." (2) With a question: "Refused. No member has cited or asked for this document, so no dates are taken from it. Cite it first." (3) So the minutes must first be cited, as "Supports" or "Cuts against", in a question that they may have nothing to do with (a court's order had to be cited in "Did the Selectboard vote on the lower rent of Pier 7?" to date a hearing). (4) Then the date can be recorded, and one goes back to the timeline by oneself and fills the form in again. Ten presses over three forms for one event of the minutes; a member of a team with no question can't do it at all.
- Among the kinds of date there is no "Filed": the complaint's "filed on 5 October 2026" had to be entered as "Received".
- Should: dmcqcw "The member records an event from a cited passage", in one place; the date read there. (Beside `nn913fa1k`, which is another button; that one's mend may cover the first part.)
- Pictures: ev-passage.png, ev-date.png, date-noq.png

## E14 — What was recorded of an event can't be put right: who signed, a link, its status (weight 2, of a named person)
- `/app/timeline/ENT-2026-0005`, `/app/timeline/EVT-…` (the event's own page, every fold open), `/app/person/ENT-2026-0007`, as ann. After "Signed it: Tobias Fenn" was added to the signing (of two people of that name, chosen by guess, E11), there is no act on any of these pages to take it back or correct it; likewise for "Authorizes" between the vote and the signing, and for what became of an event (a hearing that is postponed later, a meeting entered twice).
- Should: a way to correct each, with a reason, as every statement on the person's page has "Withdraw this statement" (c8rw4e "corrects a wrong match going forward"; the ops are there: `correctParticipant`, `withdrawEventRelation`, `setStatus`, `mergeEvents` in `substrate/time/contract.ts:930-1020`; no interface package asks for them).

## E15 — A link between two events is recorded and then not shown on the timeline (weight 3)
- `/app/timeline/ENT-2026-0005` › Link events: "Vote · September 14, 2026" Authorizes "Signing · September 1, 2026", my own word. "Recorded by ann". The timeline, opened anew, shows nothing of it at either event; nor does the page of the event ("What belongs to this event"). Only "Connections to…" shows it: "Vote → Authorizes → Signing, D".
- And nothing remarks that the vote said to authorize came thirteen days after what it authorizes, where the dates of both stand on the same page.
- Should: wmnd97 "The member links events: this payment was made under that resolution", on the timeline itself (hr9qj5).
- Pictures: tl-linked.png, ev-signing.png, explore-vote.png

## E16 — "Is given as the cause of", on one's own word, is refused without the reason (weight 3)
- Same form: Signing "Is given as the cause of" Vote, "My own word, from what I know". Stands there: "Refused. Something needed for this is missing or not in a form that can be read. Check what you entered. If everything looks right, reload the page and try again. Nothing was changed." Everything was filled in; reloading helps nothing. A cause may rest only on a document, which nothing on the form says. (That a hunch of a cause can't be kept is named already, ztzkjx.)
- Should: not offer "My own word" there, or say that a cause needs a source that states it.

## E17 — An office is "Undetermined", without saying what is (weight 3, of an office)
- `/app/people` with Show "Offices" or "Everything", and each office's own page, as ann. Stands there: "Town Clerk, City of Port Ellery · Office · **Undetermined, because no record covers that day**"; "Harbour Master / Office · **Undetermined, because the record of it has no certain dates** · named in no document you can see". Neither says what is undetermined nor which day; a reader takes the office itself, or its clerk, for in doubt. Below, the same page has the office "Part of City of Port Ellery, from May 1, 2019".
- Should: name it, such as "Whether the office exists today: undetermined, because …" (the rule of "undetermined, because" says of what).
- Picture: office.png, people-holders.png

## E18 — A project's page has no "Timeline" until its objective names a subject, and says nothing of it (weight 3)
- `/app/project/PROJ-…` (Pier 7), as ann, owner. "This project's work" lists Money trail, Public registers, Leads, Calculations, Proceedings, Standards; no Timeline; the same on "This project at a glance". hr9qj5's front door is '"Timeline" on any project, person, proceeding or contract', its first step ncvm6t "opens the timeline for a project".
- Cause: `ui/projects/src/project-ground.ts:236` leaves the way out where `objective.scope.about` is empty, without a word on what would bring it.
- Picture: tl-project.png is of an address typed by hand; the page itself: proj-choose.png

## E19 — One court case is registered twice, by the same court and number, without a word (weight 3, of a court case)
- `/app/proceeding`, as ann: "Enter a proceeding" › "Orrin v. City of Port Ellery" (in the list above already) › its page: forum Marlow County Court, number MC-26-0142, caption complaint-MC-26-0142.pdf page 1 › Register. Taken. The list then holds two of the case; parties, orders and dates of the one are not on the other, and there is no way to withdraw or join either.
- The page says only "Look at the list above first, so that no proceeding is entered twice." The court and the number, by which a case is one (9f155y "court, number"), are compared with nothing.
- Picture: proc-dup.png
- Beside it (weight 4): a party entered wrongly can't be taken back on the case's page, and nothing says that it is done on the party's page ("Withdraw this statement" there works); in the picture of connections the case is "Orrin v. City of Port Ell… / **an event**".

## E20 — A court order's page says that it binds the court that made it, and nobody else (weight 1, of a court and a government)
- `/app/standard/STD-2026-i4q3zn8sqe0zp9m9`, "Order of 16 November 2026, MC-26-0142", entered as "Decision of a court", "Order", made by Marlow County Court, in the case Orrin v. City of Port Ellery (from the case's page › Enter a decision or an order), as ann.
- Stands there, under "Whom it binds, and until when": "An office has to follow a rule only while it is in force and binds that office. … **Made by Marlow County Court / A rule binds the body that made it, while it is in force. / Nobody else is recorded here as having adopted it**, and no law as imposing it or taking it in." And at the top: "in force: its start not stated".
- The paper: "Nell Orrin, plaintiff, against the City of Port Ellery, defendant / ORDER, entered on 16 November 2026 / 1. **The defendant shall** file its answer to the complaint by 7 December 2026." The order binds the City, which is entered as defendant in the same case; it doesn't bind the court as a rule binds the body that adopted it. Nothing on the page says so or lets one say so: "Record that a body adopted it", "Record a law that makes it binding", "Hold it only as a benchmark for a body".
- Should: of a decision, whom it binds by its case (its parties), or nothing where that isn't known.
- Picture: order-held.png

## E21 — The City, and a court, are refused as "outside government" (weight 1, of a government)
- `/app/proceeding/ENT-2026-0011` › Hold an order as an obligation › the order; Who has to do it "City of Port Ellery"; "File its answer to the complaint"; paragraph 1; 2026-12-07; passage order-MC-26-0142.pdf page 1, as ann. Stands there: "Refused. This duty can't be owed by the one named. / Reason: **it is outside government**, and the public body it acts for isn't named / Check who has to do it. For somebody outside government, choose the public body they act for …". The same with "Marlow County Court" (three times made to happen).
- The City of Port Ellery is the defendant and a government; a court is government. Cause: both are of the kind "Institution", which is how the seed entered the City, and the only kind that the form itself offers for a court: "Another organization, such as a company, a nonprofit **or a court**". Nothing on the City's page says that it is held as something outside government, nothing tells the member that this is the cause, and the kind of an entry can't be changed: I had to enter the City a second time, as "Town of Port Ellery", "A public body", so that the defendant and the one who owes are now two entries.
- Should: say what is so ("It is entered as an organization, not as a public body"), with a way to put it right; and a court entered as what it is.
- Picture: obl-outside.png

## E22 — A day that the order doesn't give is taken as "Stated in" it, and an office reads "Overdue" by it (weight 3 by a slip of the member's; to judge as 1, since it is said of a government)
- Same form: paragraph 2, day 2026-12-28, passage order-MC-26-0142.pdf page 1. The paper: "2. The defendant shall give the plaintiff its notices of closing for 2026 by **18 December 2026**." Taken without a word. The case then says "December 28, 2026 · Overdue", and `/app/due-date/DUT-2026-mn0sw2txii4umwii/OCC-…`: "What started it: A date, December 28, 2026 / **Stated in order-MC-26-0142.pdf, page 1** / **A law or an order says when this is due. Due December 28, 2026**".
- Neither at entering nor afterward is the reader told that the passage, which is held, doesn't have that day (it has 7 December, 18 December, 21 January), and the row shows no words of the passage beside the day. The same cause as E7 and E10: what a member types is told as the document's.
- Picture: due-order.png
- Withdrawn afterward by "Withdraw this duty". Its page then reads "This duty was withdrawn … Withdrawn" and right beneath still "**Overdue**", under the heading "Due December 28, 2026" (due-withdrawn.png).

## E23 — A decision linked to a provision is shown nowhere, and the bylaw's page says there is no link (weight 2, of a court and a bylaw)
- `/app/proceeding/ENT-2026-0011` › Link a decision to what it interprets: the order, "Applies it", Bylaw No. 1241, part 5(a), passage of the order, a reason, as ann. "Recorded by ann". It is held (`court_applies`, set `court_link`).
- The case's page shows nothing of it at the order; the order's page (`/app/standard/STD-2026-i4q3zn8sqe0zp9m9`) and the bylaw's (`/app/standard/STD-2026-v47a0loyujiyj0bo`) both say "**No link to another rule is recorded.**" So no way either to withdraw it, and a member who sees nothing enters it again: the second was taken too, beside the first.
- Should: zkmsah "The member links a decision to the provision it interprets", seen from both ends.
- Cause: `ui/subjects/src/standard.ts:203` asks `norm_relations_of` for the sets `temporal` and `referential` alone, never `court_link`, though line 1013 has words for the family "court"; `proceeding.ts` asks for no links at all.
- Before a provision is entered on the bylaw the form says only "No part of it is held yet, and a decision is linked to a part.", with no way to where it is entered.
- Pictures: linked-decision.png, bylaw-linked.png

## E24 — The team's own action can't be linked to the case from either side (weight 2)
- `/app/proceeding/ENT-2026-0011`, every form open: no act that links an action. "Dates" there has a lane "What we did", always empty. `/app/start-action/PROJ-…` › What it rests on: "A question or a document your team holds"; `/app/action/ACTN-…` › Change what it says: the same. As ann, owner of the actions. No screen or package cites t2x4cy.
- Should: t2x4cy "The member links the team's own action to the proceeding" (last step of f0xh6d). Not among what the plan's section 5 names for E, which has only the team's own deadlines there.

## E25 — The wizards "Build a timeline" and "Follow a proceeding" say that a button isn't there which is (weight 3)
- As ann. "Build a timeline", steps 1 to 3, on `/app/timeline/ENT-2026-0005`: "Show me where" answers each time "**The button isn't on this page now.** Something may have to be opened or chosen first, or this act isn't one you can do." On that page stand the buttons "Record an event", "Add who took part" and "Link events", by the very words of the steps. "Follow a proceeding", steps 2 to 5, the same: on the list `/app/proceeding`, where step 1 leaves one, nothing says to open the case; on the case's page "Add a party by role", "Follow its register" and "Hold an order as an obligation" stand there, and the guide still says that they don't. Only with the form open does it find the button within it.
- Step 5 of "Follow a proceeding" never says that the order has first to be entered among the rules ("Enter a decision or an order"), without which "Which decision or order" is an empty list.
- Should: point at the button that opens the form. (One cause with F2 of group F.)
- Pictures: wiz-Bui0.png to wiz-Fol4.png, wiz-party.png

## E26 — A progression that was defined can't be begun for anything (weight 2)
- `/app/timeline/ENT-2026-0011` (the suit) › Define a progression, "A suit in the county court", for Proceeding, two steps › declared, as ann. One lands on `/app/timeline/a-suit-in-the-county-court`, whose only control is "Revise the steps". Back on the suit's timeline: "Nothing here is followed through a progression yet. / Define a progression". Nothing there or on the progression's page offers to follow the suit through it, or lists the progressions there are, so the next member defines it again.
- The page where it is done exists: by typing `/app/timeline/ENT-2026-0011/a-suit-in-the-county-court` one gets "Place something in a step", and after that the suit's timeline links it ("steps with something in them: 2 of 2"). Nobody could know that address.
- Should: e9kx2j "Read a matter's steps; Thread a document to a step". (OWED.md:106 has the list of progressions as owed, and says that nothing is lost by it.)
- Pictures: prog-done.png, matter.png

(E27 was withdrawn by the walker: "Follow from here" on that page does lead to the case.)

## E28 — Two people of different names are "claimed the same person, because both have the same name", grade C (weight 1, of two named persons)
- `/app/person/ENT-2026-0016` (Nell Orrin) › Say whether another record is this person › Nell Achterberg; "Claimed the same person"; "Their names, in two passages": told-in-confidence.csv, csv!A1:C3 (which names nobody) and minutes-2026-03-09.pdf page 1; grade C, as ann. Taken at once. Both pages then say: "Subject match **C** / Nell Achterberg · Claimed the same person, **because both have the same name**".
- They don't: Nell Orrin sells fish and sues the City; Nell Achterberg is a Selectwoman. Neither record nor passage has a name in common. The sentence is Civicsmith's own, not the member's, and the letter C is what "a name alone" earns (ff5qgg), so it stands above a member's word (D).
- Should: a claim on names refused, or held at D, where the two names aren't alike and the passages don't hold them; and words that say only what was compared, as "not the same" has them ("by their names, which were compared").
- Cause of the words: `ui/subjects/src/person-same.ts:59-65` (`BECAUSE.name`).
- Seen in the output of scripts/71.ts, both pages; no picture of ann's page.

## E29 — A member's claim that is withdrawn by another leaves no trace and nobody is told (weight 3)
- `/app/person/ENT-2026-0007`, as ben: "Withdraw this claim" at ann's "T. Fenn · Claimed the same person", with a reason. The page then: "No member has said that another record is this person." Ann had said so. No "Withdrawn: 1", as withdrawn facts and positions on the same page have, no reason, no name. Ann's queue has nothing of it.
- Should: c8rw4e "corrects a wrong match going forward, **with notice**".
- Picture: ben-withdrew.png

## E30 — A row on People doesn't say what the canon's entry asks (weight 3)
- `/app/people`, as ann. 3j471j: "each row with who they are today, how many documents, questions and projects name them and when the newest was added, those in the member's projects first", and a filter by project. There are the count of documents and the day it was added; nothing of questions or projects, no filter by project, and no order by the member's projects. (OWED.md:102 speaks of the count of documents alone.)

## Small ones (weight 4)
- E31: `/app/timeline/ENT-2026-0005` with "Add who took part" open has two fields of the same id (`field-whom-words`), that form's and that of "Show something else beside it": the second's label points at the first.
- E32: `/app/timeline/…` › Show certain days only, from 2026-09-10 until 2026-09-01: "This could not be read. That is not a date that can be read." Both can be; they are in the wrong order.
- E33: a passage of a table is named "csv!A1:C3" on a person's page (told-in-confidence.csv).
- E34: on a person's page an event's source reads "from a date that a document states", with no link to the document (`/app/person/ENT-2026-0007`, "Signing · Signed it").

## Seen as good, so that nobody looks again
- Gil: 26 addresses of people, timelines and cases beside Ann's own view. The action of Pier 7 on the Town Clerk's timeline, a position, a name and a same-person claim that rest on told-in-confidence.csv, with their reasons, are not shown to him nor hinted at; Explore counts fewer chains for him. Somebody with no account gets the front page at every address, one that doesn't exist included.
