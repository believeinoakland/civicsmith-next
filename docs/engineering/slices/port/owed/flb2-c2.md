# `flb2-c2`: a correction of a kept standard is told from a later edition

Item [882](../../../../harvest/rulings/882.md), by its design, [`882-correction-or-edition.md`](882-correction-or-edition.md). Whoever replaces an entry whose text is kept inside the team says whether theirs is a correction, or a later edition or a newer copy, and only a correction opens to the assistant what the earlier entry named.

## Met

- `substrate/norms`, with `substrate/norm-binding`, `ui/subjects`, `ui/find` and `edge/words`, of `OWED.md`: "Whoever replaces the entry of a standard whose text is kept inside the team says whether it is a correction or a later edition".

## Decided

- `substrate/norms` `keptTexts`: a place is opened by a correction alone, also where a later norm names the same place as a text that isn't kept. The design had such a place free whoever named it. But a later edition opens nothing (`aj7pvs`), the form says so in as many words, and what was entered before the question stays closed. *Tradeoff:* where a later edition names the same place of the same document as free to read, the assistant still isn't given it, and nobody can say afterward that it was a correction, since that entry's own text isn't kept.
- `substrate/norms` `keptTexts`: a correction with a passage of its own text since expunged, or whose bundle a purge took, opens nothing from then on, since it no longer says all that it named. *Tradeoff:* what it had opened closes again.
- `substrate/norms` `keptTexts`: a correction keeps what it opened open where it is itself superseded, unless a later norm keeps the place again. A correction opens only what the norm just before it names, so one of a later edition opens nothing of the edition before.
- `substrate/norms` `declareNorm`: `corrects` may be left out, and is then `null`. The tests of some twenty packages declare norms that ask no such question. Left out where it is asked, it is refused, so nothing opens by it.
- `slice/export`, `slice/restore`: nothing to do. A complete copy carries a table's rows by the columns the table has, and none is named there; rows of a copy made before the column hold none, and keep their places closed.

## Must act

- `substrate/norms` `declareNorm`, `CorrectionRefused` -> `slice/content`: its test "a passage longer than is kept is read on" replaces a paid standard with a free one at the same place, as a correction, and must say `corrects: true` there, or it is refused `correction_refused`. Its code asks nothing new.
- `substrate/norms` `DeclarationGiven`, `Norm`, `takeUpInNorms` -> none: a field more, and a refusal that `substrate/norm-binding` passes on here.
- `substrate/norms` `keptTexts` -> none: it answers in the same form, and is worked out at each asking.
- `substrate/norm-binding` `acceptNormsProposal` -> none: a refusal more, with its words, and `ui/subjects` gives `corrects` here.
