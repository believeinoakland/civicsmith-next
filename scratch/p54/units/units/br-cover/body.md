# A covered copy keeps nothing of what was covered (br-cover)

Run, each alone, before the last mends: all new and changed test files of found/redaction, intake/withholding, app/plane and ui/document passed; after them those named at the end. `edge/words` bound.test.ts was not run: the gate wants main taken in first. No whole suite ran.

## What changes for a member
- **Nothing that a file says of itself is in a covered copy, whatever it says** (walk 2, 4-1). PDF: every property, the second record of them (XMP), bookmarks, alternative texts and other descriptions, the words before page numbers, what form fields are described by, who wrote a comment, the names of layers and of places. Word, Excel, PowerPoint, OpenDocument: every property (author, last saved by, title, subject, company, a team's own), the names beside comments and tracked changes, the list of people, the folder a workbook lay in, the template's address. Pictures in any of them: all camera details and small previews. Web page: its title. The copy says "What the file says about itself".
- **Nothing covered is left readable elsewhere without the member's word, names included** (4-2, 4-3; Arch #41's ruling of 1 January, a session's word, which overturned the two decisions that only told of some names). After "9 Lantern Steps, Port Ellery" is covered, "I live at 9 Lantern Steps." refuses the copy. The refusal lists the places by page, each with "Cover this too", and **the words that stand there, each once with its places**, each with "It stays readable". That one press answers for all places of the word and every way it is written ("Nils Hart", "Hart, Nils"). A last name alone ("Mr Hart") is a word of its own, and is asked for by itself.
- **Many names on one page:** beneath the list stands one press, "All the words listed here stay readable". It answers for the words shown above it by name, and for no others; each can be taken back. At most 200 are listed at once, and the next try asks for the rest. The box that said it beforehand for everything, whatever there was, is gone.
- **The refusal says the true reason.** Until now the member read "could not prove that they are gone" and was told to make the copy themselves.
- **In a document that wasn't public a home address or a way to reach somebody can't stay** (vkn739), by the class that the member gave the place; the list says so and offers only to cover it. In one that was public the member may let it stay (item 1218). Public is only what Civicsmith itself fetched from an open address: for a register's kept file too, an address that somebody typed doesn't count here.
- **A house number and its street in two cells** count as one address, where they are covered and where they still stand.
- **Only told of, in the made copy's list:** a last name that is also an ordinary word ("Rose", "Brown"), or that has fewer than four letters.
- A font called by a covered name loses that name.
- Removing a document for good says that an approved covered copy stays until it is removed too, and so does the sentence before approving a copy (4-16).

## How parts of a covered line are told, and why
By how they are written (`found/redaction` `src/parts-told.ts`), not by the class the member chose, which may be wrong:
- **Address:** house number with the street's name and kind, in full or short ("4 Mast Lane" finds "4 Mast Ln."). Where the name has no usual kind, the number and first word ("9 Lantern"). Not the town, nor the street without its number.
- **A way to reach somebody:** telephone number, with its area's number or without, and a mail address.
- **Number:** six digits or more, but no day, pair of years, sum of money or postal code.
- **Name:** two or three capitalized words side by side, in either order, with initials and without, leaving out titles, offices, months and the like (so "the Town Clerk" stops nothing); and its last word alone. "April", "May", "Ward", "West" and the like count within a name ("April Jones", "Nils Ward"). Of a name of three words the middle one is told of too, as is either last name of a longer one that is all its line says. After a street and a comma a name counts as a town only where a state or a postal code follows it; before a state and a postal code the town is the last word of three, or the last two of four, and what stands before it is somebody's name ("Nils Hart" above "Oakland, CA 94607" too).
Everything else in the line stands beside too much else, and would refuse nearly every copy.

## Decisions, for Bob to overturn
1. **Properties, bookmarks and descriptions go always, not only where they repeat a covered word.** On a scan nobody can compare. *Tradeoff:* a long PDF loses its bookmarks, and people who use a screen reader lose the descriptions of pictures in the copy; headings and reading order stay.
2. **Every covered name stops the copy until the member has answered for it**, on a page covered whole and in a long passage too (Arch #41). *Tradeoff:* covering a page of many names asks for many words, or for the one press that lets all those listed stay.
3. **A last name alone stops it too, unless it is an ordinary word or under four letters.** The list of such words is the session's (`ALSO_WORDS`). *Tradeoff:* another person of that last name stops the copy once. A first name alone isn't looked for, unless it was covered by itself.
4. **No press lets an address or telephone number stay in a document that wasn't public;** in one that was public it does (item 1218). Public is what Civicsmith itself finds so (`wasPublic`). *Tradeoff:* of a paper that anybody could get, but that somebody gave, the member must cover each place or choose another class. On a page covered whole nobody said which address was meant, so there the member may let one stay.
5. **A name is guessed by its capitals.** *Tradeoff:* a place's or a heading's name can stop a copy, and the member then says that it may stay. Names that are also titles or months ("May", "Page"), and names in other scripts, are looked for only as part of the whole line.
6. **Copies for cases are made anew,** since those kept from before hold properties (`slice/renditions`, `MADE_AS`). In a case nobody is asked about words, so a refusal there would have no way on: a name beside a covered place never stops the copy, and a page covered whole doesn't for what stands on other pages, unless the same page stands there once more: each address and number there is found and asked for by itself.

7. **The refusal holds the words that still stand,** so that the member knows what they answer for. They are kept for that member alone, leave with no copy of the team's record, and go with the document, with a passage removed from it, and with the next copy made, by Civicsmith or by the member's own hand.
8. **An answer "It stays readable" lasts for one copy.** It goes once the copy is made, and once nothing is left to cover. One for a picture, which no words tell, goes as soon as another place is added, and is asked again.

## What has to be made anew
**Covered copies approved or waiting before this still hold what they held:** properties, and words that stood elsewhere. If the trial installation has any, they must be made again and the old ones removed. Nobody here looked whether there are any. Copies for cases are made anew by themselves.

## Texts for the canon (suggested, not raised)
- **ebkgzt**, to add: "Nothing that a file says of itself stays in a redacted copy, whatever it says: its properties, its bookmarks, its descriptions for those who can't see it, its writers' names, and the details of its pictures."
- **3m9ae9**, to add: "An address, a telephone number, another long number or a name within the passage counts by itself. No copy is made until the member has covered each place where one still stands, or has said of that word that it stays; one press may answer for all its places. A last name that is also an ordinary word, or very short, is only told of. In a document that wasn't public a home address or a telephone number may never stay."

## Notice closed in part
`nf0p5q7fz`: both parts "Weight 1". Its first part (rare fonts, weight 3) is not touched and stays open.

## Known and not closed
- A first and a last name in two cells of a delimited file (CSV) refuse the copy as "still in the file, out of sight", with no place named; covering the cells answers it. So was it before.
- A town of two words in Idaho, or of three whose first word isn't one that towns' names begin with ("Half Moon Bay"), is asked for once as a name would be.
- A long name within a longer line: its last names alone are not looked for; its words two by two are.
- A house number and its street marked as two whole columns, one after the other, are looked for as one address only where they were marked next to each other.

## Runs of the last reader
what-tells, may-stand, text, office (found/redaction), withholding (intake/withholding), stays (ui/document): each once after the last mends, all pass. `edge/words` bound.test.ts still waits for main.
