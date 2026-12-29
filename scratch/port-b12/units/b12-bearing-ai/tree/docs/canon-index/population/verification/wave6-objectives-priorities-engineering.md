# Verification: wave 6, objectives, priorities and the engineering philosophy (w6-objectives)

Read-only check of the three pending foundation changes by w6-objectives (chpzk2zjp Objectives and success measures, cncc6jnsb Priorities and quality, cpvtesb41 The engineering philosophy) and the map `map/wave6-objectives-priorities-engineering.tsv`. I checked them against civicsmith-copy:docs/architecture/BIO_Content_Framework_v0_10.md §1, §1.1, §9 and §9.1; BIO_Functional_Architecture_v3.md; BIO_Technical_Architecture_Decisions_v10.md §1 and §10.3; build/rulings-product/quality.md, with build/rulings.md K3052, K3462, K3296, K4354 and K4164; and docs/harvest/HARVEST-MAP.md §3 and §6 items 15, 24, 27, 34, 35, 65, 79, 100 and 116.

## Verdict

Most of the work is sound. The two success measures, the two directions, the cost of the next surprise, the beta's scope, the release and real-member bars, the long-term goals and the token discipline are faithful. Their whys are the sources' own, or are empty where no source gives a reason. No body carries a date, an attribution or a ruling id. Six defects need fixing before Bob approves. The most serious is finding 1: one entry restates a design philosophy that Bob's later ruling (item 116) overtook, and it does so without a challenge. Findings 1 to 5 change a pending fold, so each needs a back-out and a re-fold. Finding 6 is in the map and in source rows on lower entries.

## Findings

**1. cpvtesb41, add `blk` "Boring and replaceable building blocks…": contradicts item 116 and 8ce4ar, and is not raised.**
Source (Tech Arch §1, a builder's working document, Jul 2026): "Prefer client-side and local-first over server-side; prefer exportable, forkable, mirrorable data; treat every external service as replaceable"; Fact 1: "pushing toward boring, widely-supported building blocks and away from any central server someone must operate."
Proposed text: "…with no central server someone must operate. Every external service is treated as replaceable, and data is kept exportable, forkable and mirrorable."
What is wrong: only the local-first clause is marked superseded. Item 116 (Bob, 19 Dec 2026) accepted that every installer, release and service level assumes a Cloudflare account. 8ce4ar says a larger level may depend on a Cloudflare product. Bob placed what replaceability survives in "a team can still leave with a verifiable copy" (k0cnxx). "Every external service is treated as replaceable" contradicts that later ruling. The old document also states it as a direction ("pushing toward"), and the entry turns that into a flat rule. The recency screen settles it against the old wording. The entry should keep only what survives (boring building blocks; exportable, forkable and mirrorable data, linked to k0cnxx), or it should be raised as a challenge on 0htgeb. As it stands, the map's note does not record this contradiction. The premise `mnt` (cncc6jnsb) faithfully quotes the same "away from any central server" and needs no change.

**2. chpzk2zjp, add `fa` the functional analysis: Information's "where human judgment is required" over-claims.**
Source (annotation v3): "deciding what to monitor and what a detected change means stays with sessions and humans… the daemon executes named intent, sessions discover with their own tools, and humans are engaged only for the impossible or the impractical (acts of authority, judgment, and action)".
Proposed text: the Information row's human-judgment cell reads "Deciding what to monitor, and what a detected change means".
What is wrong: the source gives "what to monitor" to sessions and humans, and the ladder brings humans in only for authority, judgment and action. Labelling the cell "human judgment" turns a shared duty into a member's alone. That conflicts with yx4j66 ("the instance executes, a session discovers, people decide"). Proposed: "What a detected change means (vxyv0j); what to monitor is chosen by sessions and members".

**3. cncc6jnsb, prop `measure` on `spd`: the period is invented, and "for now" is dropped.**
Source (K4354): "Speed target: A for now, we may want to look at further reductions once the alpha-level workflow is done"; quality.md "on the test copy", with no period.
Proposed value: "…period: every screen, act and capture, each time it is measured (the source names no longer period)".
What is wrong: the measure property (4xkkag) holds a metric, a threshold and a period. The task allows it only where the source gives all three. The source gives no period, so the worker composed one. Either give the metric and threshold and say "period: none stated", or leave the property off, as was done for the success measures. The body and the property also lose Bob's "for now": the bar is ruled as the present one, with tighter targets possible after the alpha workflow.

**4. chpzk2zjp, add `cd` "Every construct serves case development…": a second, narrower purpose, settled without a challenge.**
Source (CF §1.1, Bob, 30 Jul 2026): "BIO exists to support members in all aspects of case development. Every construct in this document is instrumental to that".
Proposed text: "Civicsmith exists to support members in all aspects of case development. Every construct is instrumental to that…".
What is wrong: the source scopes the claim to the framework's constructs ("in this document"). The entry widens it to Civicsmith's reason for existing. The later purpose p681qb (17 Dec 2026 distillation) reads "exists to answer questions, make a case, tell a story, and take action". Case development is one of those four, so the new entry competes with p681qb and narrows it. The map note calls the two "consistent", which is not a recency settlement. Keep the source's scope: "Every construct of the record and its meaning is instrumental to case development; none is an end in itself". Keep the `because` p681qb link.

**5. cncc6jnsb, add `ai` "Premise: AI capability and pricing…": an observation turned into a forecast.**
Source (Tech Arch §1 Fact 2): "Context windows and turn budgets grew materially even during a prior project's development."
Proposed text: "Context windows and turn budgets keep growing materially".
What is wrong: the source reports growth already seen. The entry predicts that growth will continue. Proposed: "Context windows and turn budgets have grown materially, and providers are moving…".

**6. Map and source rows: entered rows name existing keys that have no source row for their document, and the fold adds none.**
Rows: CF §1.1 measures 1 and 2 (p0xyja); FA Function 4 (71w4ha, s24yyj); FA analysis outputs (qvxctx); FA annotation (vxyv0j); quality.md Speed (mnd90j).
What is wrong: check.mjs requires every key of an `entered` row to carry a source row for that row's document. None of these six does (checked with `canon sources`), and none of the three folds adds one. The fold also links `fa` because s24yyj and gsqe8q, but not to 71w4ha, qvxctx or vxyv0j, which the map names. Proposed: these keys lie outside the guarded branch except s24yyj. Either add the source rows (and the links fa → vxyv0j, qvxctx) in an unguarded fold, or mark those keys `same-as` in a separate row so the entered row keeps only the pending key.

**Minor (part of the same defect class as rule 6 and item 100).** chpzk2zjp `dir`: "a member starts from something they want to be true about their city". Bob ruled the framework location-neutral (item 100), and p681qb says "local government". Proposed: "about their community" or "about the public body they watch".

## What I inferred

- I read the ops from `canon pending --json` (the `ops` field is a JSON string). The worker's reasoning was not given, so all I know of it comes from the fold reasons and the map notes.
- I took Part I of the content framework (§§1–13) as Bob-approved, from its status line ("ARCHITECTURE APPROVED by Bob at v0.10 on 2026-07-30"), so `sur`, `m1`, `m2` and `dir` being settled is right. Tech Arch and the functional architecture state no approval, so provisional is right there.
- I took "BOB's details" in K4164 (fix in the owning module) as a session's elaboration, as the worker did, so `fix` being provisional is right.
- I judged the beta entry's "whatever those features rest on" to be covered by §3 "What the beta's features need" and by Bob's items 79 and 82.
- I did not run check.mjs (pending rows). Finding 6 comes from reading check.mjs lines 60–66 and from `canon sources` on each key.
