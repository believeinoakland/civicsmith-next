# What a case states is held to evidence (item 1086)

## Owes

- `slice/case-document`, `slice/case-facts`: a leg on another edition, the team's own or an accepted one, doesn't state what that finding claims, so what a claim resting on one says beyond its other legs is told to the owner and not refused (`words_to_check`). Such a leg would carry the claim, as `DeterminedOn` does.
- `slice/case-judging`: that a sentence, a caption or a quotation gives somebody's race or the like is read by the owners alone (`person_facts`): no program tells it.

## Must act

- `slice/case-document` `Evidence` -> none: `membersWords` is optional, and evidence of a letter has none.
- `slice/case-document` `caseEvidence`, `SentenceEvidence`, `ShownBy`, `HeldText`, `TextHeld`, `textsHeld` -> none: their users are brought into step here.
- `slice/case-judging` `CheckFault`, `DocumentCheck`, `checkSentences`, `checkCaseDocument` -> none: likewise.
- `slice/case-checks` `DeterminationsForCases` -> none: `slice/success-records` gives `unshown` here.
- `slice/case-judging` `wordsToCheck` -> none: new; `slice/case-checks` asks it here.
- `slice/case-check-forms` `CaseNotice` -> none: `not_carried` and `words_to_check` have their words here.
- `slice/case-judging` `DocumentCheck` -> none: `finding_unsupported` and `person_fact_not_quoted` are new, and `calculation_not_borne_out` stands for `calculation_undisclosed`; whoever names a check is brought into step here.
- `slice/case-check-forms` `CaseNotice` -> none: `flag_open` has its words and its place on the page here.
- `slice/case-document` `NamedPerson` -> none: whoever is named with `beside` cites the passage that states it, which the draft's page asks for.
- `slice/case-facts` `AnyCalculation` -> none: `disclosed` is of a workbook that wasn't recomputed, and `null` for a recipe.
- `slice/case-drafts` `DraftDisclosure` -> none: its comment alone changed.
