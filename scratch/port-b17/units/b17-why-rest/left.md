# 1261, step 3: the owners of substrate and intake, from the code

| Package | Op | Free words | Kept in | Shown by | Size |
|---|---|---|---|---|---|
| intake/withholding | flagForRedaction | beside: reason | CANDIDATE.removal | redactionsOf | built before |
| substrate/money | proposeToMoney | beside: inclusion.reason | PROPOSAL.proposal | openMoneyProposals; readSet tells ids alone | 25 |
| substrate/norm-binding | proposeToNorms | whole: norm.citation, norm.issuer.name; beside: every why, relation.write.reason (detail: see pr.md) | PROPOSAL.proposal | readProposal, proposals, and `proposal` of each fact | 45 |
| substrate/ties | proposeForTheme | beside: note | PLACEMENT.proposal_note, .uptake | readTheme, openThemeProposals, the search over notes, what a second proposal at the target is answered | 45 |
| substrate/analysis-proposals | proposeToAnalysis | whole: a recipe's words; beside: lint.words | HELD_JSON | openAnalysisProposals | 40 |
| substrate/organisations | proposeToOrganisations | whole: person.label (a line's role is of a closed list since) | PROPOSAL.proposal | openOrganisationsProposals | 25 |
| intake/review | suggestHeldCapture | beside: reason, connects | SUGGESTION | heldSuggestions, dismissedSuggestions, what a second run is answered | 35 |
| intake/interpretation | proposeReading | whole: cleaned text, a name's kind, label and facts, what data measures and of whom | PROPOSAL_TEXT | openReadingProposals | 40 |
| substrate/time | proposeToTime | none: codes, ids, dates and passages | | | 0 |
| substrate/obligations | proposeToObligations | beside: why | | left out: another worker holds it | |
| substrate/office-acts | proposeOfficeActs | beside: why | | left out: its part is in pull request 1254 | |
