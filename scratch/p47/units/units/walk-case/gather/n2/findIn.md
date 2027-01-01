On ui/find `findIn`, kind flaw. **2-1. Weight 3.** The day of a document can't be recorded from "Find in this" unless it is cited for some open question, and the page doesn't say where it can.

Seen: a member found the day in the office's notice of cancellation and pressed "Record a dated fact", Issued: "Choose a question above first. A date is taken from a document only for a question that cites it." The list had two open questions, both of another project; the one that the case rests on is concluded and isn't offered. With one of them chosen: "Refused. No member has cited or asked for this document, so no dates are taken from it. Cite it first." So by this page they would have to cite the paper for a question that it has nothing to do with. Timeline takes the same day with no question, and nothing here or on the document leads there.

Should: a member's own asking is enough, as on Timeline (f49wsh: "cites or requests"). Where a question is chosen it is drawn for that.

Cause: src/recording.ts:156 calls `recordDatedFacts` of substrate/time, which wants `requestedBy`; `askForDate` there is the act for a member who cites nothing yet, and only ui/subjects src/timeline-forms.ts uses it.

Found by walking on 1 January 2027, walk 2 of the case (the case undone), on claude/walk-case b5c490602a; the cause was read there and in no test.
