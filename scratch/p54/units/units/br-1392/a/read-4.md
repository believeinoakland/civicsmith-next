# Fourth and last reading of claude/br-1392-a (10213edf4b); mends in 75e5c96f73
One thing that weighs is open (1), older than this branch. Of 10213edf4b itself one thing was missed (2), and it broke older cases (3). Both mended.

## Found
1. **Open, older. Weight 1 (an address), 2 (a name). The file of a letter and of a counsel packet.** read-3.md says that exhibits carry no name and no address. Not so: the screen that makes the file looks each document up by `heldDocument` and writes its first name, else its first address, whoever's (ui/action text-parts.ts `documentWords`, counsel-named.ts `inFile`, by outgoing.ts `exhibitLine` and counsel-file.ts). A link by which somebody unnamed sent a paper with no file name stands so in the letter that goes out; the chronology, a blank's source and what came from outside do the same. Notice nc0e1h7t1 on slice/filings `Exhibit`. Not mended: it needs an answer for several documents at once from intake/sources (1 byte left) or slice/filings (33 bytes left, 5 on branch d), and ui/action, which d holds. Leaving the address out alone would make each fetched page "a document".
2. **Mended. Weight 2, older. A register's rows kept before the arrival that the case tells.** The extract said "served at 11:00", and the custody and the project's attestation said that the rows of that file were kept at 9:30: so the team had it before, from somebody. The same beside an office. Now `toldAt` (case-checks materials.ts): never before the arrival told.
3. **Mended, unrun but for docket-documents. Older cases that 10213edf4b made untrue.** The docket worlds' usual letter is "given", with an address and nothing said of who gave it, so its entry now asks where it came from. slice/docket-documents going (ran: two cases failed, then passed), slice/docket reading, publishing, placing: each states an origin now, and reading holds the new rule too. Read and right as they are: docket-inbox, docket-signing, reevaluation.

## 1 of the task: the commit line by line
- `addressTold`: right. Everything held decides, and only `no_source` gives an address. It withholds from a named source too; then the member writes where it came from, and the entry goes. Nothing is blocked that a member can't pass.
- `fileCame`: right in its four states. Where nobody may be named nothing but the hour stands, which `making.moment` tells as a day.
- success-records: right. It adds papers only where nothing is stated anyway. One whose giver is undetermined now reads as of an unnamed source, as the same rule already had it where something was stated.
- `isSourceUnnamed` by the member's own sight serves only `handedShown` and the refusal of `sayHanded` and `agreeHanded`. What goes outside asks `mayTellHanded` (everything held), and a case `listed(...).isUnnamed` (everything held). A member who may not see the original learns of a hidden giver from Matter nowhere; of the case's own "Withheld" they do, as designed.

## 2: five paths
| Path | Result |
|---|---|
| The case's data file | right: made of the same materials, by `called` and `nameTold` |
| A counsel packet | what the package answers names none; **its file does** (1) |
| A letter's list of exhibits | the same (1) |
| A feed item | right: the entry's own text, whose address is `addressTold`'s |
| An export | right: a source's records and the words that may name a giver stay out of a reduced copy, or go locked. Files' names and addresses go with the team's own copy, as they did |
The lens's `publicly` too: right.

## Weight 4, not mended
A register that a member named, with no address of its own, is called `register:...` in the mixed case's extract, as it is already in the document's `origin`.

## Ran by `once`
docket-documents.test.ts: failed (older cases, 3), passed on 75e5c96f73's code. how-it-came.test.ts: failed (the new case, which showed 2), passed on 75e5c96f73's code. Types green: slice/docket-documents, docket, case-checks, edge/words, ui/document. No suite.
