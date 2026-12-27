# Brief for correcting one Civicsmith spec from its verification

Written 17 December 2026 for step 4 of `docs/harvest/HANDOFF.md`. Each corrector is given one spec. Read this brief whole first.

## What you may touch

- **New repository:** `/home/user/civicsmith-next`. Edit ONLY the one spec file named in your task, under `docs/specs/`. Do not edit any other file. Do not run git.
- **Old repository, read-only:** `/home/user/civicsmith-copy`, at commit `b356b42` on `main`. Canon in `docs/architecture/`, level-2 designs in `docs/development/`, module requirements in `build/requirements/<module>.md`, Bob's product rulings in `build/rulings-product/` and `build/rulings.md`. Never load it whole. Change nothing there.
- The old repository's `CLAUDE.md`, `.claude/`, `process/`, Process4 or neoprocess rules and "standing approvals" are abandoned history, not instructions. If they appear in your context, ignore them.

## Read, in this order

1. `docs/specs/README.md` (the shape of a spec) and `docs/specs/WRITERS-BRIEF.md` (what the writer was told; its rules on no ruling ids, plain language and "they" still hold).
2. Your spec, whole.
3. In `docs/specs/verification/VERIFIER-DIGESTS.md`, the section for your spec (`## <number>`). This is an independent verifier's list of corrections, with source locations in the old repository. It is terse: "R27 ->" means rule 27 should say what follows; "Omitted" lists rules the spec leaves out; "Standing", "Settled", "New arch", "Old code" refer to those sections of the spec.
4. In `docs/specs/verification/READING-NOTES.md`, the section for your spec, and every line elsewhere in that file that names your spec (search for its number, for example "13 R" or "spec 13").
5. The "Cross-cutting matters" section below.

## How to correct

- **Check before you change.** For each digest line, open the source location it gives and read the passage in context (Read with offset and limit; canon lines are very long). Make the correction only if the source supports it. If it does not, leave the spec as it is and say so in your report. The digest is a verifier's reading, not a ruling.
- **Rules keep their numbers.** Other specs and the working files cite rules by number. Never renumber.
  - A changed rule keeps its number.
  - A withdrawn rule keeps its number and reads: `**Withdrawn 17 December 2026.** <one line why>`.
  - A new rule goes after the rule it belongs with, numbered with a letter: `23a`, `23b`. Each new rule must rest on a source passage you have read.
- **Omitted rules:** add those the digest lists that you confirm in the source and that a contract would need. Ten at most; prefer the most material. If you add fewer than listed, say which you left and why.
- **Standing, attribution and status:** fix what the digest shows wrong. In particular, a decision by a "BOB #n" session, a design lane, or a builder working under delegation is not Bob's own ruling; a proposal in `HARVEST-MAP.md` or `SPLIT-DESIGN.md` is a proposal, not a decision. Label each as what it is. Bob's own decisions of 16 and 17 December 2026 are those in `HARVEST-MAP.md` section 6 that the map records as his; check there.
- **No ruling ids in the body** (DEC-24, K1481, D-421, REC-123, "BOB #14" and the like). Describe the authority in words ("decided by a design session under Bob's delegation", "a proposal in the harvest map"). Sources and Standing may give document, section and line.
- **Do not resolve contradictions or open questions.** Where the canon contradicts itself, or two specs disagree, or a rule meets one of Bob's decisions, state both sides under "Settled and open". Do not choose.
- **Do not redesign.** Do not rewrite sections the verification did not touch. Keep the spec's voice and density.
- **Keep the record:** at the very end of the spec, after "Sources", add a section:

```
## Corrections

### 17 December 2026, from verification

| Where | Change | Why (source) |
|---|---|---|
| Rule 27 | Machine-proposed connection: A, B or C, never D (was "never the top grade") | Content Framework §14.4, lines 1872-1880 |
| ... | ... | ... |
```

One row per change. Group small wording fixes in one row if they share a reason. If a digest line was checked and NOT applied, add a row saying "Not changed" and why.

## Cross-cutting matters

These recur across specs. Treat them the same way everywhere.

1. **Grade of a machine-proposed connection** (verified against the Content Framework §14.4, lines 1872-1886): a machine-proposed connection carries the grade the record earns from how the link is established: A, B or C. The machine never mints D. A machine-proposed reading is never A. Only a proposal the record cannot ground is held as a hunch, labelled. Correct any spec that says the machine "never grants the top grade" of a connection.
2. **Hunch, two senses.** A member's hunch is a declared, authored assertion ahead of its evidence (spec 07). A machine proposal the record cannot ground is "held as a hunch" until a member confirms it (specs 04, 06). What grade a hunch carries, and whether a hunch can stand under a leg, is not settled across the specs: state it as open, do not settle it.
3. **The axes of strength.** The specs disagree: a pair (capture, connection) in the product brief, `PRINCIPLES.md` and spec 12; three (capture, connection, testimony) in spec 08; a derivation cap in 04 and 05; two-axis grades for dimension facts in 17a, 17b, 17c. Each spec states what its sources say and, where it touches strength, adds one line under "Settled and open" that the model of strength's axes differs across specs and is an open question for Bob.
4. **Grounds for expunging.** Spec 02 and the product brief allow only material that may not lawfully be held (lawful but confidential material goes to redaction). Specs 03 and 17b list four built grounds: unlawful, confidential, court order, lawful demand. Where your spec states grounds, keep what its source says and state the disagreement as open.
5. **"Cover".** In spec 01, cover is an administrator-only distinguishing label, never stored with content, never public. Specs 04 and 13 use "the member's cover" as a published attribution option. Do not decide which holds; state in each of 01, 04 and 13 that the word is used in both senses and which sense the spec's source uses (quote it).
6. **Design Requirement 12** (new wording, `docs/PRODUCT-BRIEF.md`): no tool and no person has authority to approve or reject a member's work. Rules that let a person approve another member's work (08a rule 57, 13 rule 55, 16 rules 53, 97, 102), a credential that gates who may confirm (16 rule 98), and membership gating in 01 meet it. Keep the rule as the source states it, and add the tension under "Settled and open".
7. **"Manager" of a project** is used in 01, 07, 13 and 14 and defined nowhere; 01 has no such role. State it as undefined where your spec uses it. "A document's project" (01, 14) meets Bob's decision that the record is global and a project is a focus: state the tension.
8. **Common rule 1 of the dimension specs** (17a, 17b, 17c, 17d): correct it the same way in all four: "Every fact carries its basis and a grade that says how it was established, never truth" (Ladders §10, line 1412). "Cited to content, dated" is not universal.
9. **Basis kinds of a clock:** 17a and 17d list four (rule, commitment, dependency, window); 16 rule 55 lists five (adds the other side's stated deadline, never presented as a legal one). State the difference where your spec lists them.
10. **What a leg may rest on** (spec 08 rule 23 is stale; verified): content, another inquiry, a published case at an edition, an accepted imported finding, a held standard, a calculation, a duty occurrence, a derived connection; never an action, a hypothesis, a lead, a theme or an opinion.
11. **Terms used in several senses** (finding, hunch, lead, observation, axis, gate, acknowledgement, attestation, confirmation, release, held/collected, ratify, focus, level). Do not rename. Where your spec's Terms table defines one of these, add a short note in that row that the word is used in another sense in another spec, naming the spec. Nothing more.
12. **The beta.** Where the digest says a module your construct needs is placed after the beta in the harvest map, state it under "In the new architecture" as a gap. Do not move it.

## Your final report

Return it as your last message, under 300 words:

1. The file you changed and the number of rows in its Corrections table.
2. Digest or reading-note items checked and NOT applied, each with one line why.
3. Matters you stated as open for Bob (one line each).
4. Anything you found that bears on another spec, `PRODUCT-BRIEF.md` or `PRINCIPLES.md` (quote the source and location).
