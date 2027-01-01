# A covered copy keeps nothing of what was covered (br-cover)

No test was run: only the type check of the five packages changed, which passes. All below is from reading.

## What changes for a member
- **Nothing that a file says of itself is in a covered copy, whatever it says** (walk 2, 4-1). PDF: every property, the second record of them (XMP), bookmarks, alternative texts and other descriptions, the words before page numbers, what form fields are described by, who wrote a comment, the names of layers and of places. Word, Excel, PowerPoint, OpenDocument: every property (author, last saved by, title, subject, company, a team's own), the names beside comments and tracked changes, the list of people, the folder a workbook lay in, the template's address. Pictures in any of them: all camera details and small previews. Web page: its title. The copy says "What the file says about itself".
- **Part of a covered line that still stands elsewhere stops the copy** (4-2, 4-3). After "9 Lantern Steps, Port Ellery" is covered, "I live at 9 Lantern Steps." refuses the copy. The screen lists each place by its page, each with "Cover this too".
- **The refusal says the true reason.** Until now the member read "could not prove that they are gone" and was told to make the copy themselves. Now: the words also stand elsewhere; cover each place, or say that they may stay.
- **In a document that wasn't public a home address or a way to reach somebody is never left readable by the box "Leave them readable there"** (vkn739), by the class that the member gave the place. In one that was public the member may let it stay (item 1218). A name beside it may stay.
- **A name's last word alone** ("Mr Hart"), and the names and long numbers of a page covered whole, don't stop the copy. The made copy lists where they stand.
- A font called by a covered name loses that name.
- Removing a document for good says that an approved covered copy stays until it is removed too, and so does the sentence before approving a copy (4-16).

## How parts of a covered line are told, and why
By how they are written (`found/redaction` `src/parts-told.ts`), not by the class the member chose, which may be wrong:
- **Address:** house number with the street's name and kind, in full or short ("4 Mast Lane" finds "4 Mast Ln."). Where the name has no usual kind, the number and first word ("9 Lantern"). Not the town, nor the street without its number.
- **A way to reach somebody:** telephone number, with its area's number or without, and a mail address.
- **Number:** six digits or more, but no day, pair of years, sum of money or postal code.
- **Name:** two or three capitalized words side by side, in either order, leaving out titles, offices, months and the like (so "the Town Clerk" stops nothing).
Everything else in the line stands beside too much else, and would refuse nearly every copy.

## Decisions, for Bob to overturn
1. **Properties, bookmarks and descriptions go always, not only where they repeat a covered word.** On a scan nobody can compare. *Tradeoff:* a long PDF loses its bookmarks, and people who use a screen reader lose the descriptions of pictures in the copy; headings and reading order stay.
2. **A page covered whole stops the copy only for its addresses and telephone numbers;** its names and other numbers are told of. So too for a passage of more than forty words. *Tradeoff:* a name can stay readable on another page if the member doesn't read the list. Stopping for every name would refuse nearly every copy of several pages.
3. **A last name alone is told of, never a reason to stop.** *Tradeoff:* as in 2.
4. **The box never lets an address or telephone number stay in a document that wasn't public;** in one that was public it does (item 1218). Public is what Civicsmith itself finds so (`wasPublic`). *Tradeoff:* of a paper that anybody could get, but that somebody gave, the member must cover each place or choose another class.
5. **A name is guessed by its capitals.** *Tradeoff:* a place's or a heading's name can stop a copy, and the member then says that it may stay. Names that are also titles or months ("May", "Page"), and names in other scripts, are looked for only as part of the whole line.
6. **Copies for cases are made anew,** since those kept from before hold properties (`slice/renditions`, `MADE_AS`). In a case a name beside a covered place never stops the copy, and a page covered whole doesn't for what stands on other pages, unless the same page stands there once more: each address and number there is found and asked for by itself.

## Texts for the canon (suggested, not raised)
- **ebkgzt**, to add: "Nothing that a file says of itself stays in a redacted copy, whatever it says: its properties, its bookmarks, its descriptions for those who can't see it, its writers' names, and the details of its pictures."
- **3m9ae9**, to add: "An address, a telephone number, another long number or a name within the passage counts by itself. A name or a number of a page removed whole, and a last name alone, don't stop the copy; the member is told where they stand. In a document that wasn't public a home address or a telephone number may never stay."

## Notice closed in part
`nf0p5q7fz`: both parts "Weight 1". Its first part (rare fonts, weight 3) is not touched and stays open.
