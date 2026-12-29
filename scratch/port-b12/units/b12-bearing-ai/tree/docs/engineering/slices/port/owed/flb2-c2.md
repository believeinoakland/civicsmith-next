# `flb2-c2`: a correction of a kept standard is told from a later edition

Item [882](../../../../harvest/rulings/882.md), by its design, [`882-correction-or-edition.md`](882-correction-or-edition.md). Whoever replaces an entry whose text is kept inside the team says whether theirs is a correction, or a later edition or a newer copy, and only a correction opens to the assistant what the earlier entry named.

## Met

- `substrate/norms`, with `substrate/standards`, `substrate/norm-binding`, `ui/subjects`, `ui/find` and `edge/words`, of `OWED.md`: "Whoever replaces the entry of a standard whose text is kept inside the team says whether it is a correction or a later edition".

## Decided

- `substrate/norms` `keptTexts`: an entry's places are opened only by the entry that directly replaces it and says that it corrects it. The design had a place free wherever the last entry holding it isn't kept, or was corrected. But a later edition opens nothing (`aj7pvs`), the form says so in as many words, and one that corrects a later edition says nothing of the edition before it, also where both named the same place. A correction that is itself corrected needs no rule of its own: each entry answers for the places it keeps.
- `substrate/norms` `keptTexts`, `substrate/standards`: a correction that still names the place, with its access not known, doesn't open it, since nobody said that its text is free (`n8h7sd`). It opens the others that the earlier entry named.
- `substrate/norms` `keptTexts`: a correction with a passage of its own text since expunged, or whose bundle a purge took, opens nothing from then on, since it no longer says all that it named: what it had opened closes again.
- `substrate/norms` `keptTexts`: a correction keeps what it opened open where it is itself superseded, unless a later norm keeps the place.
- An answer can't be taken back. A place stays closed to the assistant for good, with no act that opens it, where "a later edition" was answered by mistake, whatever that entry named; where the entry was replaced before the question existed; and where a correction named the same place with its access not known, since that entry's own text isn't kept and the one after it is asked nothing. Members read it as before. `aj7pvs` asks for this of all three, and whether there should be such an act is the question for Bob in the unit's account.
- `substrate/norms` `declareNorm`: `corrects` may be left out, and is then `null`. The tests of some twenty packages declare norms that ask no such question. Left out where it is asked, it is refused, so nothing opens by it.
- `slice/export`, `slice/restore`: nothing to do. A complete copy carries a table's rows by the columns the table has, and none is named there; rows of a copy made before the column hold none, and keep their places closed.

## Must act

- `substrate/norms` `declareNorm`, `CorrectionRefused` -> none: the test of `slice/content` "a passage longer than is kept is read on", which corrects a paid standard, says `corrects: true` here.
- `substrate/norms` `KindRegistration` -> none: `textKeptInTeam` may answer `null`, where nobody knows. `substrate/standards`, the one layer that gives such a test, answers it here where the access isn't recorded; the others give none.
- `substrate/norms` `DeclarationGiven`, `Norm`, `takeUpInNorms` -> none: a field more, and a refusal that `substrate/norm-binding` passes on here.
- `substrate/norms` `keptTexts` -> none: it answers in the same form, and is worked out at each asking.
- `substrate/norms` `AdoptionJudged`, `CoreRelationSet`, `DetailValidators`, `InForceReason`, `KnownThrough`, `LayerRegistration`, `NamedDetail`, `namesOfNorms`, `normDocuments`, `NormHeld`, `NormName`, `normsChangedAfter`, `openNorms`, `overridesAt`, `PassageStanding`, `ProvisionForce`, `recordForce`, `Relation`, `relationsOf`, `RelationWrite`, `releaseNorm`, `RestrictionRefused`, `SourceMatch`, `startNorms`, `Target`, `versionInForce` -> none: its comment alone.
- `substrate/norm-binding` `acceptNormsProposal` -> none: a refusal more, with its words, and `ui/subjects` gives `corrects` here.
