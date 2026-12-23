# Specs

One spec per construct, distilled from the old repository's canon. `../PRODUCT-BRIEF.md` lists the seventeen constructs and which specs are written.

## What a spec is for

A spec says what one construct is and what must always be true of it, in plain statements a person or a session can build to. It is what a package's contract is written against.

A spec is a distillation, not a new design. It restates what the canon and Bob's rulings hold, and adds only the decisions of 16 and 17 December 2026 that bear on the construct. Where a spec and its sources differ, the sources and Bob's rulings govern, and the spec is corrected.

Where entries contradict one another (rulings, decisions under delegation, requirements, canon text and their amendments), **the one entered most recently governs**. Bob, 17 December 2026: "Many of those aspects of the design/requirements that you're either surprised by or find to be contradictions can be resolved by accepting the terms/decisions/requirements that were entered most recently as compared to others that contradict." A proposal or an unadopted draft is not an entry and supersedes nothing. A spec records both dated entries when it applies this rule. How the rule is applied is in `verification/RECENCY-BRIEF.md`.

## What is left out, on purpose

- **Ruling ids and amendment history.** The canon cites every statement to the ruling that made it and records each amendment in place. A spec states the rule as it now stands. The "Sources" section at the end names the documents and sections, so a rule can be traced.
- **The old process.** Tranche numbers, job ids, session names and build status belong to the old repository.
- **The old code's module boundaries.** A spec says what is built in the old code only in one short section, as an aid to the harvest.

## What is kept

- **Bob's own words,** quoted and dated, where a rule is his statement.
- **The standing of each part:** whether it is ruled, approved, a draft awaiting review, or designed and not built.
- **What is open,** as the canon itself records it.

## The shape of a spec

Every spec has these sections, in this order. A section with nothing to say is omitted.

| Section | What it holds |
|---|---|
| Standing | Which sources it is distilled from, their status, how each was read, and the date |
| What it is | Two to four sentences |
| Why it matters | What depends on it |
| Terms | The words this construct defines |
| Rules | Numbered statements of what must always hold. These are what a contract enforces |
| How it works | The behaviour, by area |
| Who does what | The member, the machine and the system, where the construct divides work among them |
| Settled and open | What is decided, what is provisional, what is not yet designed |
| In the new architecture | The packages, tier, wave and storage scope it maps to in `../harvest/HARVEST-MAP.md` |
| In the old code | What is built, what is designed only, what is absent |
| Sources | Documents and sections |

## Reading discipline

A spec is written only from sources read whole, and its "Standing" section says which were. A statement that rests on a search or a summary, and not on the source itself, is marked as such.

## After changing a spec

Check that every numbered rule is still there (rules are never renumbered: an addition takes a letter, a withdrawal keeps its number), that the Corrections tables are there, that no ruling id stands outside Standing, Sources and Corrections, and that "group" stands only in identifiers and quotations.
