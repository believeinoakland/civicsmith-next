# Findings of the second blind reader of 12b (parts 2b and 3, and c00ce599f, 0f6276634), 30 December 2026
No test was run. claude/br-joint-36 (and with it origin/main) is merged in; whole typecheck, biome and package-keys pass.

## Mended, all in 7505f3811 (slice/case-checks)
1. **Serious: a copy for review told an event read in a paper that nobody looked through.** The paper may be a list of private persons. coveredByForm (src/copied.ts) took the events left out away only where the timeline itself named such a paper. Where the one event it dates was left out, the timeline named nothing and the event was told. The timeline and those events now both go, and the copy says that the timeline isn't there. The last case of test/workers/timeline-out.cases.ts asks for just this, and would have failed.
2. **The like, for the end of a law:** where one paper that shows it is outside the case and another is in it and not yet looked through, a copy gave the last day. It says now only that something was left out, until somebody has looked (Naming.end, src/left-out.ts). No case for it: read only.
3. **A copy could say untruly that an event "bears on a claim".** Where what was determined couldn't be read, every event left out was so named. Such a case can't be signed, but its copy is read. It names now those alone that are known to bear; the owners are still told of each. New lines in the second case of test/workers/timeline-out.cases.ts.

## The points asked about
1. standsCarried says yes for a document stated by its fingerprint or its passages alone. No fault: the document is one of the case's, the case says of it that it isn't included, and heldIn and the timeline's sources do the same. The comments say so now.
2. A case with an event whose bearing can't be told is never signed: null acts bring "determinations" undrawn on each road (no judging, a failed read, an unread slot), and an unread chain brings "chain"; either leaves no document. See 3 above for its copy.
3. endFound needs no comparison there: it asks the norm's own answer on the last day and on the day after, and takes the very relation by which that answer excludes the second (boundBy). A norm that ended earlier than its successor gives null, so "something was left out".
4. Nothing in ui/case or ui/published leans on the old sentence: they name it by its key alone.
5. No statement of an earlier edition is carried without an act: the last words stand beside the empty field, and confirming is a write. The check and the renewal compare the same two instants.
6. Told to nobody who may not see: the owners' events come from a check read for owners alone; an unseen event goes back by its key; an end is found in the project's own sight.
7. The published page has every sentence of the signed text on ends and events, in its order. As left.md says, of a duty with no day that didn't end it says nothing, as before.
c00ce599f and 0f6276634: sound, and in step in the four places that hold the words.

## Tests
Each new or changed one of these packages read line by line against code and helpers: case-checks confirmed, duty-ended, timeline-out, chosen, left-out, told-left-out; success-records act-told, whole, given; ui/case confirming, duty-ended, timeline-out, record-not-shown, docket, a-draft; ui/published duty-ended, left-out, published. Nothing else found that would fail. Only this reader has read his own new lines.

## Third reading: 7505f3811, by the worker of br-13
Sound, and its new test lines pass by the code, read line by line. One more way round, mended in the commit after it: an event whose day a looked-through paper gives, but whose kind, or that it was canceled, comes from one that nobody looked through, was told by a copy. The copy now goes by all three (`EventHere.saidBy`, slice/case-checks src/making.ts, timeline.ts, copied.ts). No case of its own; the last case of timeline-out.cases.ts goes through the changed line. Read by nobody but its writer.
