# A provision that was entered wrongly can be withdrawn

`substrate/norms`, `substrate/norm-binding`, `substrate/obligations`, `slice/norm-answers`, `slice/following`, `slice/inquiry`, `edge/words`, `ui/matter` and `ui/subjects`, to `nxy87nzpv`.

## For the canon

- `vnn0g9`: among what is append-only and withdrawn, "portion". And: "A portion that is withdrawn keeps its number: what names it is undetermined, but where the whole norm wasn't in force, and only the same words may be entered there again. Its confirmed force is withdrawn with it."
- `2mgj7s`: "It is answered, too, of a portion that was withdrawn, but on a day on which the whole norm wasn't in force."

## Must act

- `substrate/norms` `HeldPortion`, `portionsOf`, `portionOf`, `InForceReason`, `withdrawFact`, `holdPortion`, `endOn` -> none: every package that lists portions leaves out those withdrawn in this change; one that asks for a portion is answered as of one not held, and one that asks whether it was in force, that this isn't known.
- `substrate/norms` * -> none: comments.
- `substrate/norm-binding` `NormRead` -> none: `portions` holds those that stand, as before; `ui/subjects` draws the others.
