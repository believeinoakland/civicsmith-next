# `b24-joined`: what was matched to a duty goes on counting once its event is joined into another

## Must act

- `substrate/obligations` `matchOccurrence`, `occurrenceAt`, `standsOn` -> none: their shapes are the same. A key from before the joining is taken still, from whoever sees something of the joined event, and the answer names the key of the one that stands.
- `substrate/obligations` `declareObligation`, `reviseObligation`, `acceptObligationsProposal` -> none: what they refuse with is named once, and each refuses as before.
- `substrate/obligation-forms` `Match` -> none: its comment alone.
- `substrate/time` `attest`, `holdEvent`, `holdEventFound`, `relateEvents`, `setStatus`, `setWhere`, `mergeEvents`, `splitEvent` -> none: what the acts refuse with is named once, and each refuses as before. `eventIdsSeen` is new, and `substrate/obligations` asks it here.
