# Findings of the blind check, 129c8bd25 and ba1967e59

V1, gap. packages/slice/looks/src/rows.ts:208 and 212 (`resultSeen`, `subjectSeen`), and src/frontier.ts:434 (`seenBy`):
an address taken from a kept document is told whole to the assistant. The contract's own first rule says that the address
of a look under a link, an extraction or a derivation from one document is that document's (`sourceOf`, src/shapes.ts), and
its new rule says that a kept document's words go to no caller but a member. Both functions ask `viewer.inUse` of the
source and never `viewer.keeps`; `seenBy` asks for a reference alone. So (a) a look given under `link`, `extraction` or
`derivation` from a kept document, with an address as subject or result, reads whole, without `membersOnly`; and (b)
`readFrontier` at `documents`, `not_looked`, gives by the `link` channel each address a kept page links to, with that page
as `foundIn`. The rule names references and entities only, and says nothing of addresses.
How sure: read in the code. No package gives a look of kind (a) today; (b) is live (`linkFrontier` of intake/review, whose
contract says nothing of kept texts). Not tried by a probe. If a link's address is held not to be the text's words, the
contract has to say so.
Breaks: 5cajqx; the rule "what is kept inside the team" of the contract; `keptFrom` of intake/text.

No other fault found: references, results, tallies, order, positions, a run's guesses, the unfilled slot, later finds,
history, waiting looks, imports and their readings for members, away calls, scheduler, operator, assistant.
Said for the record: packages/intake/interpretation/src/looking.ts was read in part to see that the position of the
mention channel holds no words (it is the document's id and a number), though the task asked not to open it.

# After the account and the unit's page

Of V1: item 906, (8), had settled it already ("A title, an address ... are not the text"). So the behaviour is right as it
is, and at most the contract's rule lacks a word on addresses. Left above as it was written.

A1, gap. docs/engineering/slices/port/owed/flb2-kept2.md, "Must act", `SubjectSeen`, `Look`, `SubjectNotLooked` -> none,
since `slice/case-checks` "asks as one of the two". It asks in a member's session, but what it composes is read by others:
`looksNamed` and `askedFor` (packages/slice/case-checks/src/searched.ts) put `subject.reference` of a look that a draft's
sentence cites in the published statement of what was searched, and in a draft's review copy, for readers who are not
members. A reference of a kept text is given there whole, and the look says nothing by which that package could tell. The
contract has no such asking either: `keptFrom` of intake/text says that whoever writes in a call what others read later
asks with `anyone`. Read in the code, not tried. It was so before this change; neither the page nor the account names it,
and no notice was found for it. Open: whether a sentence that cites the look makes its few words a relied-on passage.
Breaks: 5cajqx; `keptFrom`; BUILDERS.md, rule 7.
