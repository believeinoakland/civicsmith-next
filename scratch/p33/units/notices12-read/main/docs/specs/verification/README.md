# Spec verification: working record

Written 17 December 2026 during the session that carried out `docs/harvest/HANDOFF.md`, "The next piece of work: read and verify every spec". This folder is a working record, not a ruling. Its files, in order: `READING-NOTES.md`, `VERIFIER-BRIEF.md`, `VERIFIER-DIGESTS.md` (verification); `BRANCH-*.md` (the three branches); `CORRECTOR-BRIEF.md`, `CORRECTOR-REPORTS.md` (corrections); `RECENCY-BRIEF.md`, `RECENCY-VERDICTS.md`, `APPLY-BRIEF.md`, `APPLY-REPORTS.md` (recency); `RULINGS-BRIEF.md`, `RULINGS-REPORTS.md` (Bob's rulings); `CANON-READINGS.md` (readings checked against the canon). The specs were corrected from it on 17 December, in a second session.

## Where the work stands

| Handoff step | State |
|---|---|
| 1. Read every spec whole | Done. One reader read `PRODUCT-BRIEF.md`, `PRINCIPLES.md`, `HARVEST-MAP.md` §6, `SPLIT-DESIGN.md`, `OPEN-QUESTIONS.md` and all 23 specs. Cross-spec findings are in `READING-NOTES.md` (terse, by spec) |
| 2. Verify each spec against its sources | Done. 23 read-only verifiers, one per spec, each given `VERIFIER-BRIEF.md`. Their reports were condensed into `VERIFIER-DIGESTS.md`: only what needs correcting or adding, with source locations. Supported rules are not listed there |
| 3. Fill the known gaps | Done, 17 December (second session). Three read-only workers read the branches; their reports are `BRANCH-design-actions.md` (spec 16), `BRANCH-coord.md` (spec 12) and `BRANCH-lane-ai-design.md` (spec 11). `coord`'s `QUEUE.md` proved to be the old build ledger, not the queue's design; the queue's contract is `build/requirements/queue.md`, now read whole for spec 12 |
| 4. Correct the specs | Done. One corrector per spec, each given `CORRECTOR-BRIEF.md`. Every spec ends with a dated "Corrections" table; rules keep their numbers, additions are lettered; cross-spec conflicts are stated, not resolved. Condensed reports in `CORRECTOR-REPORTS.md`. `PRINCIPLES.md` §3.4 and §5.1 and `PRODUCT-BRIEF.md` corrected by the session, each with its note |
| 5. Rewrite `OPEN-QUESTIONS.md` | Done |
| 6. Present findings to Bob | Done in the session's closing message, 17 December |
| 7. Resolve by recency (Bob's instruction, 17 December) | Done. `RECENCY-BRIEF.md`, `RECENCY-VERDICTS.md` (six dating workers), `APPLY-BRIEF.md`, `APPLY-REPORTS.md` (one applier per spec). Every spec has a "by recency" Corrections table; the brief, PRINCIPLES, the harvest map and SPLIT-DESIGN corrected; `OPEN-QUESTIONS.md` rewritten to what dating cannot settle |

## How to read the two files

- `READING-NOTES.md` holds the reader's own cross-spec findings: contradictions between specs, terms used in several senses, gaps, and conflicts with Bob's decisions. Some were later settled by a verifier; `VERIFIER-DIGESTS.md` says so where it happened (for example, spec 08 rule 23 is stale, so spec 17d rule 45 stands).
- `VERIFIER-DIGESTS.md` is the verifiers' findings, one section per spec, in the order the reports arrived. Each line is a correction to make, a rule to add, or a statement in Standing or Settled and open that is wrong. Locations are in the old repository at `b356b42` unless marked `new:`.

## Findings that cut across specs (summary)

- Several specs state decisions made by "BOB #n" sessions under delegation, map-author proposals, or `SPLIT-DESIGN.md` proposals as Bob's own decisions.
- Rules that let a person approve another member's work (08a r57, 13 r55, 16 r53, r97, r102) and membership gating (01) meet the new wording of Design Requirement 12.
- Grade model: the specs disagree on the axes of strength (pair vs three), on what a hunch's grade is, and on whether a machine-proposed connection can reach A (it can; it never mints D). `PRINCIPLES.md` §3.4 is wrong on this.
- Expunge grounds: `02` and the brief allow only unlawful material; `03` and `17b` list four grounds, which match the built requirement.
- "Cover" in `04` and `13` (published attribution) against `01` (an administrator-only label).
- Terms used in several senses: finding, hunch, lead, observation, axis, gate, acknowledgement, attestation, confirmation, release, held/collected, ratify, focus.
- Modules the beta needs are placed after it: monitoring, tasks, wizards, docket, case-check, steps, investigation, local facts.

## Handoff to the next session

Done. The steps below were carried out on 17 December 2026; the current handoff is `../../harvest/HANDOFF.md`.

## Found wrong in the harvest documents (corrected by recency where marked)

Step 4 named only `PRINCIPLES.md` and `PRODUCT-BRIEF.md`. These were found in `HARVEST-MAP.md` and `SPLIT-DESIGN.md` and left for Bob's word:

- `HARVEST-MAP.md` line 303, "A limit reached refuses; it never passes the work on": Bob allowed failover, 21 October 2026 (old `build/rulings.md` line 4417).
- `HARVEST-MAP.md` line 285, "boundary design not started": READY drafts exist on `lane/ai-design`, never adopted.
- `HARVEST-MAP.md` §4 file-safety row, "nothing enters the record unscanned", against its own §2: capture is unconditional, only use is gated.
- `HARVEST-MAP.md` §6 item 25 files "commits in the owning scope" under Decided; Bob's words were "I tend to favor".
- `HARVEST-MAP.md` §6 dates "declared bias in the first spine" 16 December; the specs cite 17.
- `HARVEST-MAP.md` line 650 paraphrases Membership v2 line 1364 ("a group that cannot leave is a group that can be held").
- `HARVEST-MAP.md` §2 lines 208-209 give Bob's definitions of norm and dimension only in paraphrase.
- `SPLIT-DESIGN.md`: a confidential project "may keep what it files out of others' sight" (already known; waits on open question 4).
