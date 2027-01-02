Probes: check/probe.cases.ts (node --test probe.test.ts).

V1 defect src/moved.ts:263-268 (settleFirst/markGone), src/expunged.ts:43,79-81 (heldOf/asItStood).
In a copy put back that was taken between the expunging and the next firing, an act before the first alarm silences a moved date for good. settleFirst marks the document without asItStood; heldOf then passes over a marked document, so the missing attested_passage rows are never put back. Probe "copy, act first": x (fact in D), y (fact in E, passage in D); D expunged, copy, put back, timeRebuild, attest x, fire twice: only x told. With the alarm first, both. Breaks tnxf4b, and startTime's "when-expunged does the same once such a document is expunged".

V2 gap src/expunged.ts:118-135 (takeWords, proposals).
A decided proposal loses proposal AND uptake.content where either cites the document. One taken up edited, the kept content citing another document that stands, loses that content (probe "accepted own words citing another"); likewise the reverse. Not of the expunged document. Breaks startTime ("the words other rows hold of it"), "the uptake kept"; 9vk4q9 (narrow).

V3 gap src/expunged.ts:99-136,155.
What takeWords removes leaves no tombstone where no table with a document column held a row: a proposal deleted whole, a relation's passage in D with its fact in E. Probe: after the firing no tombstone of time's at all. Breaks 2fvj3r, 2tmbhk, and remove's own comment/the task's "leaves its tombstone".

V4 gap src/expunged.ts:109-117; src/dated-facts.ts (holdFacts id).
A dated fact's id is an unsalted sha256 of [document, passage, kind, value]; attestation.dated_fact (and proposal.made) keep it after the expunging, beside the document's id. Page and day are few, so the removed passage and date can be found again from it. Probe "digest left". Breaks 2fvj3r/2tmbhk (none of the content left).

V5 standard packages/substrate/time/CLAUDE.md ("Export classes: every table is exported") - false now: deletions_read is `never` (src/tables.ts:178-185).
