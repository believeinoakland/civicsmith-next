# Wave 6: objectives, priorities and the engineering philosophy (worker w6-objectives)

Sources: civicsmith-copy:docs/architecture/BIO_Content_Framework_v0_10.md §1, §1.1, §9, §9.1; civicsmith-copy:docs/architecture/BIO_Functional_Architecture_v3.md; civicsmith-copy:docs/architecture/BIO_Technical_Architecture_Decisions_v10.md §1, §10.3; civicsmith-copy:build/rulings-product/quality.md; docs/harvest/HARVEST-MAP.md §3 and §6 items 15, 24, 27, 34, 35, 65, 79. Map: wave6-objectives-priorities-engineering.tsv.

**Counts.** 51 rows: 30 entered, 4 same-as, 3 superseded, 5 mechanism, 9 process. Three folds, all waiting for Bob (guarded Foundation), replaced once after verification (see Fixes): 16 new entries, 1 edit (with a note), 21 links, 39 source rows, no property. No challenge posed.

**Changes submitted**
- **cdzv5p7hm (was chpzk2zjp), Objectives and success measures (xw04k0).** Adds the two success measures, each with its source's reason: raise the grade of connections; reduce members' workload, with the nine kinds of hand work it removes (the old status column left out as build state). Adds "Every construct serves case development, and none is an end in itself" (Bob's ruling in the content framework), "Two directions meet at the objective" (bottom up from the sources, top down from the member; progress computed, not asserted), and the functional analysis (information, analysis, action as concurrent layers; functions and where human judgment is required in each), provisional because its document states no approval. Meaning (p0xyja) now serves both measures. Group preamble edited to name the new entries.
- **c0x13mpgv (was cncc6jnsb), Priorities and quality (n9ps1k, was empty).** What the beta holds, with each part's reason (Bob, 17 Dec; the stewards' service by item 79). The quality bar: real members understand the product and find journeys that reflect their interests; a release renders properly, is close to fully functional and works as designed. Speed (2 s for a screen or act, 15 s for a web capture), with the measure property; the distribution speed-bar rule (mnd90j) now links to it. The two premises from the technical architecture (maintainers may be non-technical; AI capability and pricing in transition), provisional.
- **cyb1efk6y (was cpvtesb41), The engineering philosophy (x5f7sa, was empty).** The measure of a framework is the cost of absorbing the next surprise (settled; x53arz and bh8kb5 link up to it). Boring, replaceable building blocks and exportable, forkable, mirrorable data, for the bus-factor reason (provisional). Bob's long-term goals for the source tree (settled). A fix lands in the module that owns the cause (provisional: a session's elaboration beside Bob's words). AI work reads only what the job needs, from the token discipline (provisional).

**Measures.** No entry carries `measure`: the success measures give no threshold or period, and the speed bar gives a metric and threshold but no period.

**Contradictions met** (all settled by recency; each in the map's note)
- Technical architecture (builder's working document, Jul 2026): "prefer client-side and local-first over server-side", against Bob's ruling of 19 Dec 2026 (item 116) that each team's copy runs on a hosted platform: later stands; superseded source row on the building-blocks entry.
- R12's "no tool gates any work product or action" (Jul 2026) against Bob's wording of 17 Dec 2026 (items 36, 48): same-as kd939c, already handled there by w6-mission.
- The harvest map's seventh revision kept the stewards' service after the beta; item 79 (Bob, 17 Dec) puts it in: later stands; superseded row.
- The functional analysis's "standards" becomes "norms" (items 16, 76). Its July 27 addition uses "Layer 3" for the interface, a second sense beside the functional layers; mapped as mechanism.

**Old words generalized:** "entity axis" (the things references name), "progression" (the sequences a public matter passes through), "bundle" (the record, in the token discipline).

**Unsure**
- Item 65 (escalation refusal sentences) is not about the beta's scope; mapped same-as 414594, 0qs7q8.
- The premises are kind `priority` (no premise kind exists). Links from the building-blocks and token-discipline entries to the two premises cross folds, so they wait: add `because` links to the premises once Bob approves cncc6jnsb and cpvtesb41.
- The functional analysis entry overlaps the chain (8ph26c); it is kept separate because the group's preamble names it, and linked `see`.
- Harvest map §6 item 28 (measurement discipline) belongs in the engineering philosophy but was not among these sources.
- Check not run: every entered row is pending. Rerun with the coordinating session once Bob approves.

## Fixes (w6-objectives-fix, after verification/wave6-objectives-priorities-engineering.md)
All three changes were withdrawn and re-folded; now waiting for Bob: **cdzv5p7hm** (Objectives and success measures), **c0x13mpgv** (Priorities and quality), **cyb1efk6y** (The engineering philosophy).
- F1 (accepted): the building-blocks entry dropped "every external service is treated as replaceable" (overtaken by item 116, 8ce4ar); now a direction ("leans toward … away from"), with that clause a second superseded row and a `see` link to 8ce4ar.
- F2 (accepted): the functional analysis's Information cell keeps what to monitor and what a change means with working sessions and people, not the instance; the ladder (instance executes, sessions discover, people act) added; `see` yx4j66, vxyv0j.
- F3 (accepted): speed's measure property removed (no period in the source); "for now" restored; Bob's later K4562 (15 s up to about 8 MB, a larger file fetched in the background and the member told) entered by recency, source row added.
- F4 (accepted in part): the source's first sentence is unscoped, but as a purpose statement it is overtaken by p681qb; the entry keeps the constructs' claim only, and the purpose sentence is a superseded source row.
- F5 (accepted): "have grown materially", not "keep growing".
- F6 (accepted): existing keys that are only linked are moved from entered rows' keys to their notes; no source rows added outside the Foundation.
- Minor (accepted): "about their city" becomes "about their local government".
- Not run: check.mjs (pending rows). When run, use --partial: these sources are covered in part, and civicsmith-copy paths are not under the repository root.

