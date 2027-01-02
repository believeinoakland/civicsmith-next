# `b24-time`: a day that a member read counts as read, and a link between events rests on the passage that says so

## Must act

- `substrate/time` `DatedFact`, `DatedFactGiven`, `recordDatedFacts`, `askForDate` -> none: the shapes are the same. A member's own reading that its passage gives is answered as C where it was undetermined.
- `substrate/time` `AttestationGiven`, `AttestedBy`, `relateEvents` -> none: a relation alone may be given a passage without a date; whatever was given before is taken still.
- `substrate/time` `RelationRead` -> none: its attestation may rest on a passage alone, and `ui/subjects`, which shows it, says so here.
- `substrate/time` `withdrawEventRelation` -> none: a link that the caller isn't told of is `part_unknown`, a code it had already.
- `substrate/time` `CascadeReach`, `CascadeLimit` -> none: their comments alone; `ui/subjects` says it in the words of edge/words.
