# `slice/contradiction-acts`

The contract is `contract.ts`; it is this package's only export. For now it is a name alone: it passes on 61 items of `slice/contradiction`, and that package's handle as `ContradictionActs`. It has no code, keeps nothing and starts nothing. Why the two are parted, and what each will hold, is in `docs/engineering/slices/splits/contradiction.md`.

## Keys this package implements

The package's own entry, and the keys of `slice/contradiction`, which both implement until its split divides them. `canon package-keys packages/slice/contradiction-acts` writes the list, and nobody does by hand.

<!-- canon:keys -->
```
// canon:wt9dw8 — `slice/contradiction-acts`: what members do with a conflict
// canon:gwcz4j — Contradiction
// canon:m9zjmh — Contradiction: finding, presenting and resolving
```
<!-- /canon:keys -->

## The contract

**Pairing:** `pairsToCompare`, `KEYS_AWAITING_TEST`. **Judging:** `JUDGMENT_WORK`, `askForJudgments`, `pairsToJudge`, `proposeJudgment`; `flagCandidate`, a member's own; `MACHINE_INSTRUCTIONS`. **Measured:** `registerMeasured`, filled by `slice/assistant`. **Recommending respects:** `RECOMMENDATION_WORK`, `askForRespects`, `recommendRespects`, `openRecommendations`, `setAsideRecommendation`; `howJudgmentsFared`. **Deciding:** `sayHowTheyDiffer`, `sayOneIsWrong`, `sayNoDifference`, `dismissLead`, `reopenCandidate`. **As a question:** `takeUpCandidate`, `exploreRespect`, `concludeCandidate`, `contradictionQuestion`. **Told to members:** `CONTRADICTION_ITEMS`.

Two rules a change must keep, while it is a name:

1. An item is changed in `slice/contradiction`, where it is declared, and never here.
2. The contract holds nothing but items passed on. By that the tests of `app/plane` know that there is nothing here to start.

What reads a candidate, its marks, its disclosures and the asking between projects is taken from `slice/contradiction`, with the types both use: `Side`, `PairingKey`, `Respect`, `CandidateId` and the refusals they share.

## Dependencies

`slice/contradiction`, for every item. No third-party dependency.
