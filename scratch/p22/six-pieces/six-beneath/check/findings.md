# Findings, six-beneath (verify)

Order of reading: `git diff ... --stat` was given the paper's path after `--`, so docs/engineering/slices/port/owed/six-beneath.md was printed before these were written. account.md and left.md were not read. V1 rests on the sources named, not on that page.

V1. gap. docs/engineering/slices/contracts/steps.md:89 (and packages/slice/steps/contract.ts:1408-1411).
The design still says "`slice/projects`: milestones by `stepsChangedAfter` and `stepOf`". The contract's comment on `stepsChangedAfter` now says slice/projects reads it to say when a project's work went quiet, and w12-projects-contracts.md:86 says "Milestones read steps when they are asked". The change edited this file (point 26) and left line 89 telling the opposite of the contract. Above the item, `canon:a796a9` (a step is done when it has ended; a stuck item off a milestone) still stands, though its comment no longer speaks of milestones.
Source: w12-projects-contracts.md, "One job beneath"; canon jjnbmj for the citation.

Read and found to hold (no probe run): one product tied by an act and two members in any order; same member twice; a tie taken back by another, by one who left, on a closed step, by one who no longer sees the product; productWithdrawn repeated and in any order; place in the list after the first tie goes; history of every tie; restingReader; migration at binding and in closeRestoration; `over` for a team's guide, a hidden project's proposal and one of nobody's.
