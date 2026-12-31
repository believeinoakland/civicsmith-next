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
