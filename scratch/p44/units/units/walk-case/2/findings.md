# Walk 2, findings (copy `undo`, b5c490602a, 1 January 2027)

## 2-1. Find in this: the day of a document can't be recorded unless it is cited for some open question, and the case's own question isn't offered. Weight 3
Ann, the document's "Find in this", 14 December 2026, "Record a dated fact", Issued: "Choose a question above first. A date is taken from a document only for a question that cites it." The list has two open questions, both of another project; the one this case rests on is concluded and not offered. With one of them chosen: "Refused. No member has cited or asked for this document, so no dates are taken from it. Cite it first." So by this page she would have to cite the cancellation for a question it has nothing to do with. Timeline does the same without any question, and nothing on Find in this or the document leads there.

## 2-2. Matter: what has to be recorded first is said, not where. Weight 3
"first record from that document who wrote, sent or signed it, and on what day." Neither Matter's form nor the document's page leads to the Timeline of the office; the document has "Say who issued this document", which reads as just that and isn't what counts. The way: People, the Harbour Master, the fold "Follow from here", Timeline, "Record an event", then "Add who took part". Beside it: the one source offered for "Wrote it" is the passage that gave the day ("14 December 2026"), which names nobody; taken without a word.

## 2-3. Case, Projects: a member's links to an edition lead nowhere. Weight 2
Ann, Case, "Drafts and cases": "Edition 2" leads to `/public/cases/CASE-2027-jdqtyohoqrnl0k3m/2`: "Can't open this. This address leads nowhere, or to something you can't see." So "Edition 1". The public page's own address is `/public/cases/<case>/editions/2`. Cause, read: `packages/ui/case/src/parts.ts:67`, `publicCase`, used in 18 places of the package (the ceremony, its notices, the docket's signing, the review copy), each with an edition.
