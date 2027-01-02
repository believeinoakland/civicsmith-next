# `b2-judge`: who is told how a duty stood, and a target whose limit no paper gives

Landing B2, parts 1 to 3 of `nj1rr41cy`.

## For the canon

- `8vc2p7`: "Where an answer passes something over because of its day, as another version of a rule or an amendment of a part, a table or a recorded change that tells the answer is told as such to whoever sees both the thing and its day, and to whoever sees neither; whoever sees the thing alone isn't told it. A calculation set against a rule is told only to whoever sees every version of the rule and its days." Nobody owes anything.
- `s9p9w3`: "Where the words cited for a target's limit weren't found to have it, or that can't be told, a calculation's page says that it isn't known whether the target was met, and the calculation says of no duty that it was met, nor that it wasn't." Nobody owes anything.

## Must act

- `substrate/obligations` `standsOn`, `SeenWith`, `keySeen` -> none: `beside` and the keys are new; `substrate/datasets` alone asks `standsOn`, and takes both here.
- `substrate/obligations` `ruleStands` -> none: unchanged.
- `substrate/obligations` `EvidenceAsk` -> none: `only` is new and may be left out; `substrate/analysis`, the one source of evidence, takes it here.
- `substrate/datasets` `SeenThrough` -> none: its comment alone. What is told by not seeing something, or by a key, is no statement there, so `substrate/analysis` and `app/plane` read ids as before.
- `substrate/analysis` `Calculation`, `Trial` -> none: `targetInText` is new, `false` or `null`, absent where a target's limit was found or nobody asked. `ui/subjects` says it here, and the assistant is told it. What a case carries has none.
- `substrate/analysis` `occurrenceEvidence` -> none: `meets` is `null` too of a calculation set against a limit that wasn't found in its rule's words, or of which that can't be told (`MeasuredEvidence`). Of a figure it is so only where that wasn't found: one of which it can't be told counts, with the mark beside it on the calculation's page.
- `substrate/analysis` `TargetReading`, `TermsGiven`, `CalculationGiven`, `trialEvaluation` -> none: their comments alone.
