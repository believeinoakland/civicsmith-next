# br-6b2, B3: account (29 December 2026, Port #30)
## 1. 52439a62d and 53a2a0332, read by somebody else than their writer
52439a62d: its three mends hold; nothing mended. The seven departures from the paper (b2/left.md) hold: each is stricter than the paper or says the same.
53a2a0332, mended:
| Fault | Mend | Commit |
|---|---|---|
| A case could say `words_unread` and name, in `heldIn`, a passage that "holds" the words: the page would print "couldn't be read" beside "Held in: document 1", which tells of the document (d35sdn) | the form refuses it (`case_malformed` at `heldIn[0]`); the checker's page says so; a test | 71002c0c6 |
| `unseen` of `read` spoke only of determinations stated, so an owner who can't see a determination left out by name would have got a published form without waiting | the contract of slice/case-checks says it (comment; D must do it) | 71002c0c6 |
| `rule_held_by` read "This is why the case states no outcome ... The case doesn't say it": untrue of `words_unread`, which the case does say, and of a rule without a list, where the reason is that there is none | "This is behind what the case says of this rule. The case tells no more than its own sentence." | 8c8bf3c57 |
| `rule_not_given` and `left_out_against` said "You put", "You left out", to each of several owners | worded without "you" | 8c8bf3c57 |
Looked at and left: nothing checks that `others` stands only in a case that states some rule as followed or not followed; the document could tell that much. It is D's `settles` that sees to it.
## 2. B3 (af6d3bbb4, 91066ef40)
- slice/case-drafts: part `rules`, after `findings`. Sight is judged before "twice", so a guess at a hidden rule tells nothing. An entry kept by its key stays what it was. Two versions differ in words by the rules, not by the keys. `draftsResting` untouched (it asks of documents alone).
- slice/case-evidence: `chosen` from the draft as held, whoever asks; `rules` handed to the reader both times it is asked.
- slice/review-copies: the part's place; `CopyEvidence.facts.rulesLeftOut?` (`AsData<RulesLeftOut> | null`), no `EvidencePart`; the chosen rules are no part of the copy's words (`CopyWords`' comment).
- ui/case: a comment may be on the part.
- Tests: chosen, unseen, kept by key, twice, guessed at; a next edition begins with none; no machine's draft; the reader is asked with the chosen rules. That `askedOf` reads them from a draft has no test of its own: the evidence world has no composer, so no determination can be cited there. C3's world shows it.
- Passed: slice/case-drafts, slice/review-copies, slice/case-evidence (its first run lost one case to a storage timeout under load, the second passed whole), slice/case-document through `pnpm check`; ui/case, ui/published, edge/words, tool/case-checker by themselves.
