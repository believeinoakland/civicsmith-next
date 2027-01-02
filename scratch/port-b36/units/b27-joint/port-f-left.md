# Left of branch f (claude/br-1392-f), head a5fa2d184b, after its last reading (read-3.md)
**Read by nobody but its writer:** a5fa2d184b alone (the last reader's mend: of an item the first 200 numbers are kept; one case). All before it is read.

**c/names-after-f.patch no longer applies** on 99455091e3 (`messagesNaming` takes `of`, an item or a document). c/names-after-f-2.patch is the same made anew on c (origin, this hour) with 99455091e3 merged in; types green in intake/inbox, edge/words, ui/intake, ui/case; not run; read by c's and f's last readers; its part in intake/inbox applies on a5fa2d184b too. If c's reader changes the old one, carry it over. With it, naming.cases.ts is due again.

**Not built: 3-9 (neb56w8ns).** Branch d has slice/renditions open.

**For main / Arch**
- A list (filings, filingsOwed) doesn't look through documents any more, and its bars say nothing of what stands in them; one filing (read_filing) and what an owner signs do. So the owner's queue doesn't say that a find waits; the filing's page does.
- A document placed DIRECTLY as a disclosure is held by a find, and has no field there for the why: the bar says to file it first. That no machine could read it isn't told there as such; the sentence above the signature now says that Civicsmith can miss one and can't read every document. Telling it exactly needs EntryTold (docket-signing's prepare.ts, branch e's).
- An entry's OWN words (name, origin, what it says, where the original is) with an address or number in them are told to the signer and hold nothing, as before.
- What no machine can read is told and holds nothing (Arch). A passing failure of the file store now does hold it (contacts_not_looked).
- A document public by the record isn't looked through (756), a response among them.
- 3-11: looks for the number in what a person with no account typed or noted, and in a plain text handed over, by the doorbell or the docket's form; not in any other file, nor in messages that came before this. A discarded message is cleared after its 7 days, and then nobody is told of it. A message pulled for a project that the signer doesn't see isn't told them.
- A document whose text recognition is still to come is told as not read in part, and holds nothing; what is found later holds an entry not yet signed.
- (3-11, as before) Told on the filing's page, where the owner signs, not in EntryTold (an owner who signs by another program isn't told). Nothing at the MESSAGE itself yet leads to the response: ui/intake src/inbox.ts is branch c's. Nothing is held back.
- 4-8: the sentence "This part can't be read just now" of a case's part is now "This part can't be stated as things stand", for it was said of what is gone for good.
- s9eqwz stands (Arch): a bad item withholds its own kind.

**Shared files:** edge/words: docket-told-screens.ts (its lines in screens.ts as before); REMOVED from screens.ts: screen.docket.told-copy, screen.docket.origin, screen.docket.origin-help; outside/screens.ts one sentence; codes/slice-docket.ts, codes/slice-docket-signing.ts, codes/slice-case-checks.ts (two sentences). Merges without conflict with a, b, c, d and sm-b25-withdraw as pushed at this hour (git merge-tree).
intake/inbox is newly opened: a column (names) in content, with its migration; the op messages_naming. slice/case-evidence newly opened (src/gone.ts), which d opens at other files.
ui/case: ops.ts has one op more.
Three copies of documentsOfRule still stand (ui/published, ui/case, slice/publication).

**Tests.** Passed by `once` and to stay: slice/litigation-holds outside, slice/docket-signing left-standing, slice/case-checks gone-for-good, slice/case-document rule-documents; and on a5fa2d184b: intake/inbox naming (o3-naming.txt; its code changed); on 99455091e3: slice/docket contacts and sent-here, ui/case docket-contacts. None due again. No case covers the mends 1 and 4 of read-2 (out of use as it was looked through; a reaction that was sent).
Older cases changed, unrun: docket-signing workers/deleting; docket-documents and docket workers/on-word; ui/case docket.test; case-evidence workers/material; intake/inbox declared (12 ops).
To check, lowest first: intake/inbox, slice/case-document, slice/case-evidence, slice/case-checks, slice/litigation-holds, slice/docket-documents, slice/docket, slice/docket-signing, edge/words, ui/case; resting on changed contracts: intake/sources, slice/docket-inbox, slice/review-copies, slice/case-preparation, slice/case-signing, slice/reevaluation.
