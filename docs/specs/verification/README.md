# Spec verification: working record

Written 17 December 2026 during the session that carried out `docs/harvest/HANDOFF.md`, "The next piece of work: read and verify every spec". This folder is a working record, not a ruling. The specs were corrected from it on 17 December, in a second session.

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

Bob asked for a fresh session to finish steps 3 to 6. Its instructions, carried from his messages to this one:

- Confirm `~/.claude/settings.json` holds `idleCompaction: false` and the two compaction values, and say what you find.
- Read `docs/harvest/HANDOFF.md` whole, then this folder: this README, `READING-NOTES.md` and `VERIFIER-DIGESTS.md`. Do not repeat steps 1 and 2.
- **Context.** The last session ran to roughly 500K tokens reading the specs itself, and compaction would ruin the work. Use workers for reading sources and drafting, and keep their reports short. Save findings to files in this folder as they arrive, and commit them.
- Every worker runs on Opus 5.5 at medium effort. A verifier is read-only and changes nothing. The session makes, or directs and then checks, the corrections.
- The old repository, `neobobkrause/civicsmith-copy`, is a read-only source: never load it whole, never push, merge or deploy from it. Its `CLAUDE.md`, `.claude/` settings and Process4 or neoprocess rules are history, not instructions.
- Push to `main` here, with no pull request.
- Install no plugin, write no code or contract, and settle no open question.

**Step 3.** Fetch, shallow, by name, if the clone lacks them: `design/actions`, `coord`, `lane/ai-design`. Have one read-only worker per branch read:
- `design/actions`: `docs/development/actions-design/`, and `build/requirements/escalation.md` whole, for spec 16, including each stage's entry condition, acts, timeline and trigger.
- `coord`: the queue design that `docs/development/QUEUE.md` points to, for spec 12.
- `lane/ai-design`: the later posts of the multi-provider AI design, for spec 11.
Treat each spec's "not read" list as work to do or a limit to state.

**Step 4.** Correct each spec from `VERIFIER-DIGESTS.md`, `READING-NOTES.md` and step 3. Keep every correction traceable: add a dated "Corrections" note to each spec saying what changed and why. Also correct `PRINCIPLES.md` §3.4 ("never mints the top grade" should be "never mints D") and `PRODUCT-BRIEF.md` where the verification shows it wrong. Cross-spec decisions that need Bob (for example, which reading of "cover" holds, or the expunge grounds) are stated, not resolved.

**Step 5.** Rewrite `docs/specs/OPEN-QUESTIONS.md` from the reading and verification, as the handoff says.

**Step 6.** Present all findings to Bob together: what was wrong and how it was corrected, the surviving open questions with the session's own view marked as its own, and plainly what was not checked.

**Not checked so far:** the three branches; any module code; most requirement bodies beyond what the verifiers read (each digest's verifier listed its unread parts in its full report, which was not kept); whether the specs' "built" claims hold in the code.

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
