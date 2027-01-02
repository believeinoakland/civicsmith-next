Found by reading branch a of item 1392, 1 January 2027; older than that branch. Weight 1 for the address, 2 for the name.

**The file of a letter and the file of a counsel packet call a document by the name and the address of its first arrival, whoever's that is.** Where somebody who must stay unnamed sent the paper by a link, and it has no file name, the list "What this rests on" prints that link in the file that the member sends. Where an office gave the same paper later, or the team fetched it, the file still prints the file name that the unnamed person gave it. A published case and the public docket don't, since 1392: they go by `Attribution.called` and `addressTold` of intake/sources.

Way: Add a file as given by a person, with the address they sent it by and no file name; rest a finding on it; write a letter on that finding; approve it and take its file.

Cause: ui/action src/text-parts.ts `documentWords` and src/counsel-named.ts `inFile` (`document`) read `name`, `address` and `uncaptured` of `heldDocument` (intake/review), which answers for inside the team. They are used in src/outgoing.ts `exhibitLine` and `fileText`, and in src/counsel-file.ts for exhibits, the chronology, what filled a blank and what came from outside.

Should: what leaves the team calls a document as a case would: the address only where it came from no person (`addressTold`), the name by the arrivals that may be told. The member is shown the same words before they send it. An answer for several documents at once serves both files. The contracts of intake/sources and slice/filings are full to a few bytes, so room is made first. A page that was fetched keeps its address: it mustn't become "a document".
