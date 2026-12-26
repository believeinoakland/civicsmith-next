# `fl22-w`: how deep a case's contradictions were looked for

For the flaw `n8k331wqm`. The signed page and the complete edition already said that the disclosure reaches one level (`g2hjvc`, `contradiction.one_level`), with none disclosed too; the notice missed that. But it said so of "each finding", and both print the findings beneath those the case puts forward as well, whose own supports were never looked through. It now says "each finding this case puts forward", and wherever a finding stands beneath those, a second fixed sentence (`contradiction.beneath`) names each and says that what these claim and rest on was looked through only where the case puts it forward itself or one of its own findings rests on it directly. Beneath stands a finding of `chain` that isn't in `findings`, and one that a leg names of a published edition or of another team, which `chain` never holds. A checker tells them from the file, and the format's specification (`tool/case-checker`) says so. The format changes in place, no case having been signed in it.

## Owed by others

- `ui/published`: the public page and the review copy say nothing of how far was looked where no contradiction is disclosed, and "a finding" where they do, findings beneath being shown there too (flaw `ntwvbw1v6`). The notice names only the findings of the chain: those that a leg names of a published edition or of another team stand beneath too.

## Must act

- `slice/case-document` `CaseDocument`, `FixedWordKey` -> none: a comment on `contradictions`, and one more fixed word that the page writes by itself. `slice/case-checks` and `slice/case-signing` hand over nothing new: what stands beneath is told by `chain`, its legs and `findings`, which they give already.
