# Spec verification: working record

Written 17 December 2026 during the session that carried out `docs/harvest/HANDOFF.md`, "The next piece of work: read and verify every spec". This folder is a working record, not a ruling. Nothing in the specs has yet been corrected from it.

## Where the work stands

| Handoff step | State |
|---|---|
| 1. Read every spec whole | Done. One reader read `PRODUCT-BRIEF.md`, `PRINCIPLES.md`, `HARVEST-MAP.md` §6, `SPLIT-DESIGN.md`, `OPEN-QUESTIONS.md` and all 23 specs. Cross-spec findings are in `READING-NOTES.md` (terse, by spec) |
| 2. Verify each spec against its sources | Done. 23 read-only verifiers, one per spec, each given `VERIFIER-BRIEF.md`. Their reports were condensed into `VERIFIER-DIGESTS.md`: only what needs correcting or adding, with source locations. Supported rules are not listed there |
| 3. Fill the known gaps | Started. The branches `design/actions`, `coord` and `lane/ai-design` were fetched (shallow) into the old repository's clone. Not yet read |
| 4. Correct the specs | Not started |
| 5. Rewrite `OPEN-QUESTIONS.md` | Not started |
| 6. Present findings to Bob | Not started |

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
