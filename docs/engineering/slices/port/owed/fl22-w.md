# `fl22-w`: how deep a case's contradictions were looked for

For the flaw `n8k331wqm`. The signed page and the complete edition already said that the disclosure reaches one level (`g2hjvc`, `contradiction.one_level`), with none disclosed too; the notice missed that. But it said so of "each finding", and both print the findings beneath those the case puts forward as well, whose own supports were never looked through. It now says "each finding this case puts forward", and wherever the chain has a finding beneath those, a second fixed sentence (`contradiction.beneath`) names them and says that what they rest on was not looked through. A checker tells it from the file: a finding of `chain` that isn't in `findings`. The format changes in place, no case having been signed in it.

## Owed by others

- `ui/published`: the public page and the review copy say nothing of how far was looked where no contradiction is disclosed, and "a finding" where they do, findings beneath being shown there too (flaw `ntwvbw1v6`).

## Must act

- `slice/case-document` `CaseDocument`, `FixedWordKey` -> none: a comment on `contradictions`, and one more fixed word that the page writes by itself. `slice/case-checks` and `slice/case-signing` hand over nothing new: what stands beneath is told by `chain` and `findings`, which they give already.
