# Left of branch f (claude/br-1392-f), head 98e8684c37, after its first reading (read-1.md)
**Read by nobody but their writer:** 37e130f181 (the reader's mends), 3e7bcfa941 (4-8), f7f254046b (3-11), the commit of 3-4, and the last (a CLAUDE.md's spacing).
The builder's four commits (9207db9603 to 288babb38f) are read.

**Not built: 3-9 (neb56w8ns).** Branch d has slice/renditions open.

**For main / Arch**
- A list (filings, filingsOwed) doesn't look through documents any more, and its bars say nothing of what stands in them; one filing (read_filing) and what an owner signs do. So the owner's queue doesn't say that a find waits; the filing's page does.
- A document placed DIRECTLY as a disclosure is held by a find, and has no field there for the why: the bar says to file it first. That no machine could read it isn't told there as such; the sentence above the signature now says that Civicsmith can miss one and can't read every document. Telling it exactly needs EntryTold (docket-signing's prepare.ts, branch e's).
- An entry's OWN words (name, origin, what it says, where the original is) with an address or number in them are told to the signer and hold nothing, as before.
- What no machine can read is told and holds nothing (Arch). A passing failure of the file store now does hold it (contacts_not_looked).
- A document public by the record isn't looked through (756), a response among them.
- 3-11: looks for the number in what was typed at the doorbell and in its note, not in a file handed over, nor in messages that came before this. Told on the filing's page, where the owner signs, not in EntryTold (an owner who signs by another program isn't told). Nothing at the MESSAGE itself yet leads to the response: ui/intake src/inbox.ts is branch c's. Nothing is held back.
- 4-8: the sentence "This part can't be read just now" of a case's part is now "This part can't be stated as things stand", for it was said of what is gone for good.
- s9eqwz stands (Arch): a bad item withholds its own kind.

**Shared files:** edge/words: docket-told-screens.ts (its lines in screens.ts as before); REMOVED from screens.ts: screen.docket.told-copy, screen.docket.origin, screen.docket.origin-help; outside/screens.ts one sentence; codes/slice-docket.ts, codes/slice-docket-signing.ts, codes/slice-case-checks.ts (two sentences). Merges without conflict with a, b, c, d and sm-b25-withdraw as pushed at this hour (git merge-tree).
intake/inbox is newly opened: a column (names) in content, with its migration; the op messages_naming. slice/case-evidence newly opened (src/gone.ts), which d opens at other files.
ui/case: ops.ts has one op more.
Three copies of documentsOfRule still stand (ui/published, ui/case, slice/publication).

**Tests.** Passed by `once`: slice/litigation-holds outside, slice/docket-signing left-standing, slice/docket contacts, ui/case docket-contacts (37e130f181; that last again at f7f254046b, with a case more); slice/case-checks gone-for-good (3e7bcfa941); intake/inbox naming (f7f254046b); slice/docket sent-here (the commit of 3-4); slice/case-document rule-documents (the builder's).
Due again, since src they cover changed after: slice/docket contacts (bars.ts, reads.ts in 3-4), ui/case docket-contacts (docket-filing.ts in 3-4).
Older cases changed, unrun: docket-signing workers/deleting; docket-documents and docket workers/on-word; ui/case docket.test; case-evidence workers/material; intake/inbox declared (12 ops).
To check, lowest first: intake/inbox, slice/case-document, slice/case-evidence, slice/case-checks, slice/litigation-holds, slice/docket-documents, slice/docket, slice/docket-signing, edge/words, ui/case; resting on changed contracts: intake/sources, slice/docket-inbox, slice/review-copies, slice/case-preparation, slice/case-signing, slice/reevaluation.
