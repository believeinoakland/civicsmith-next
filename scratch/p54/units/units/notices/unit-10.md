# Unit 10: people in a published case (items 984, 1091)

**C. The first after 6b-2, and before any case is published: it reveals private persons.** Packages: `slice/case-facts` (95,105 bytes: cut or shorten first), `slice/renditions`, `slice/case-evidence` (87,951), `slice/case-document`, `slice/case-checks`, `slice/case-judging`, `slice/case-preparation`, `tool/case-checker`, `ui/case`, `edge/words`; `slice/review-copies` by the same rule.

1. **`nv1kw2js3`** says package by package what a third kind of `HomeDetail` needs (raw/slice_case-facts.json): found by headings, proposed, looked over by a member, covered in the copy, said in the case; rows of a register too. like-cases.md puts it in its unit 6, but says itself that until it is built a case can be published without it: taken out of there, since it concerns any case that relies on such a list. It needs nothing of units 1 to 5 there.
2. `0wm9wa`, `894grr`: the owners choose a person's name or title for the case's own words; what a person did stays in. **Unsure:** whether the draft lets them today (item 1091 says it wasn't checked): read `slice/case-drafts` people and the checks of names first; close if so.
Figures by race (`rh116q`, `8g2s0y`, `wg6dga`, `23w6jr`) stay with like cases.

## Notices it closes: 34

- **flaw `HomeDetail`**: a third kind of what is covered: what tells who a private person listed by race or the like is
  - `nv1kw2js3` slice/case-facts
- **requirement `0wm9wa`** "A person materially involved in what a work product documents is told of in it, by name or by title as its own": the owners choose name or title; whether the program lets them isn't checked (item 1091)
  - `n0jw4waws` slice/case-checks: cited nowhere yet
  - `nn727yxjg` slice/case-evidence: cited nowhere yet
  - `ntp99vtzx` slice/case-preparation: cited nowhere yet
- **requirement `6mfsp9`** "Where a published document lists private persons by race, ethnicity, sex, age or the like, what tells who they": a third kind of what is covered: what tells who a private person listed by race or the like is
  - `nmcctfnr1` slice/case-checks: cited nowhere yet
  - `nffryxbbd` slice/case-evidence: cited nowhere yet
  - `nensjws5c` slice/case-preparation: cited nowhere yet
- **requirement `894grr`** "They are named with their documented acts, the positions they held, and their ties and interests where these b": the owners choose name or title; whether the program lets them isn't checked (item 1091)
  - `n4strafn9` slice/case-checks: cited nowhere yet
  - `nf5rvzgff` slice/case-evidence: cited nowhere yet
  - `njacmge93` slice/case-preparation: cited nowhere yet
- **requirement `k8jkfx`** "A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published": a third kind of what is covered: what tells who a private person listed by race or the like is
  - `nsa3v0dc5` slice/case-checks: src/calculations.ts:162, src/calculations.ts:254
  - `ntq0m192d` slice/case-document: contract.ts:1533, src/content.ts:1407
  - `ndx98h34c` slice/case-evidence: contract.ts:640, contract.ts:686, contract.ts:731
  - `njxf42cbs` slice/case-facts: contract.ts:767, contract.ts:806, contract.ts:919
  - `nb1qk9b4x` slice/case-judging: contract.ts:215, contract.ts:221, contract.ts:512
  - `naz8fjzmz` slice/case-preparation: contract.ts:675
  - `ny974v6y9` slice/renditions: contract.ts:391, contract.ts:416, contract.ts:465
  - `najfjrp1d` tool/case-checker: contract.ts:502, contract.ts:536
  - `nhb66veet` ui/case: src/ceremony-photos.ts:170
- **requirement `rjqgja`** "What a relied-on finding rests on travels whole in the case file, with its text and fingerprints": a third kind of what is covered: what tells who a private person listed by race or the like is
  - `nxykqczn6` slice/case-checks: cited nowhere yet
  - `n3xcjhaqt` slice/case-evidence: contract.ts:642, contract.ts:730, src/files.ts:52
  - `na12tzznp` slice/case-facts: contract.ts:766
  - `nwhpz4ee8` slice/case-judging: contract.ts:186, contract.ts:200, contract.ts:240
  - `n8c3xgej9` slice/case-preparation: contract.ts:674, src/signing.ts:107
  - `n4xss56wq` slice/renditions: contract.ts:688, src/carrying.ts:330
- **requirement `vdyj3p`** "The documents a case relies on travel whole and unredacted, but for a person's home address": a third kind of what is covered: what tells who a private person listed by race or the like is
  - `nr63xsc7f` slice/case-checks: src/copied.ts:146, src/covered.ts:27
  - `nmjhq2cp8` slice/case-document: src/content.ts:1438, src/document-shape.ts:517, src/words.ts:58
  - `n855mbwsw` slice/case-evidence: contract.ts:542, contract.ts:601, contract.ts:1084
  - `ncpr8vtpm` slice/case-facts: contract.ts:731, contract.ts:768, contract.ts:793
  - `nkr2r57py` slice/case-judging: contract.ts:224, contract.ts:511, contract.ts:516
  - `n7wgj2wrx` slice/case-preparation: cited nowhere yet
  - `nk53zhnz4` slice/renditions: contract.ts:654, contract.ts:812, contract.ts:859
  - `nmgz8ynf8` tool/case-checker: cited nowhere yet
  - `ncjtjznyw` ui/case: src/case-documents.ts:91, src/case-home.ts:106

## Newer, 29 December, Port #31

- **requirement `k8jkfx`**, by part 3a (case-people-answers.md §9 names both): a list that the team adds to a docket goes public uncovered
  - `npccwqyzk` slice/docket: contract.ts:718, contract.ts:1083, src/bars.ts:24
  - `ndpp1n2z6` slice/docket-signing: contract.ts:651, src/originals.ts:73

Both stood in close-now.md, and failed its check. Of the notices newer than the plan none is this unit's. **Part 1 is in work** on claude/br-people-1 and closes 13.

## Port #32, 29 December

Newer notices, by the part that closes them. What could show or falsify something comes first.

**Part 2b**

- `njgrz556e` slice/case-evidence, `CaseReach`: the end of a law that only a document out of the owner's sight tells is not wanted, so the case gives a day that nobody owed (`ofOccurrence`, src/reach.ts). A hold on publishing

**Part 3a**

- `n0725y7e7` slice/renditions, `PhotoMark`: a photo marked before members were asked about lists of persons counts as looked at (`carriedPhoto`, src/carrying.ts). A hold on publishing
- `nrn6d1mm8` slice/public-docket, `k8jkfx`: a docket entry has a photo's and a cleaned copy, and no covered one (src/entry-format.ts:69); the paper rests on the member's word for a list. See that this is enough, else a third kind
- `nc8x544mb` slice/public-docket, `rjqgja`: the same, where the file is asked for (contract.ts:433)

**Unit `material-trait`** (its page: `docs/engineering/slices/port/owed/material-trait.md`), 10

- `nr9s9jwkg` slice/case-checks, `ew2jnz`: such a fact is given only where a member said that it is material
- `npwxkjqzq` slice/case-evidence, `ew2jnz`: the same
- `nqek36sne` slice/case-preparation, `ew2jnz`: the same
- `nfvs6zsw7` slice/case-checks, `2d7jtz`: a private person is named beside it only with an owner's reason
- `ncb3ntjbn` slice/case-evidence, `2d7jtz`: the same
- `njed4bs98` slice/case-preparation, `2d7jtz`: the same
- `neya5d1wd` found/jurisdictions, `6mfsp9`: its heading words tell a fact from who is told already (`personHeading`); the cited title at contract.ts:1090 still ends "and the race or the like stays"
- `n4kq7j05m` slice/case-check-forms, `k8jkfx`: the wants and the notice "covered" (contract.ts:170, 186, 621) name what of a person is covered; the second kind comes here too
- `nw2se6eb2` slice/case-check-forms, `vdyj3p`: the same
- `n9q4jt8ns` ui/document, `k8jkfx`: what is asked where a photo's areas are marked (src/keeping.ts:917): the race on a photographed list too, where not material. material-trait.md doesn't name this package

The 26 of parts 1 to 3a on `6mfsp9`, `k8jkfx`, `rjqgja` and `vdyj3p` that stand above carry the newer text too (items 1180, 1185). **Those that part 1 or 3a closes before `material-trait` is built must not be closed as whole:** either `material-trait` is built with 3a, or one notice a package stays open for it.

**Unit `act-named`** (`docs/engineering/slices/port/owed/act-named.md`), 16

- `nkp073y4d` slice/case-checks, `DeterminationsForCases`: nobody is told where a case's words fit another act too
- `nc2rz2qs7` slice/case-document, `CaseDetermination`: a case's act has no number and nothing it concerned
- `n8d0x7ke1` slice/determinations, `actCalled`: two awards of one evening read alike
- `ndmzyet1e` slice/filings, `StatementPlaced`: the same in a letter
- `nks0t6wat` slice/success-records, `determinationsForCases`: a case is told of an act by kind, day and office alone. Its second half, a slow test, is unit 20's: the notice closes with act-named
- `npeg6hj43` substrate/time, `Event`: which attestation states each detail isn't told
- `n7qmxmsfq` found/jurisdictions, `idSpaces`: no space for a contract's number
- `ns5wn875m` slice/follow-readings, `HandedOn`: a proceeding's entry is keyed by this copy's own id
- `ncnt17cz3` slice/import-keeping, `findingsInHand`: what an edition held states of an act is handed to nobody
- `nzxf2swfj` slice/action-keeping, `caseStating`: another team's case is never given
- `nsf5b1t4j` slice/determinations, `s4een1`: the entry behind these
- `nb81xk64x` found/rule-questions, `bcw5xd`: when two cases are of one act (contract.ts:1158 leaves it to its caller; `isSameAct` answers it)
- `nsjr4jfvt` slice/action, `jehzrp`: a letter's statement needs a case of the same act; another team's where details settle it
- `n0fpcbh05` slice/action-keeping, `jehzrp`: the same
- `n52ed6agt` slice/filings, `jehzrp`: the same
- `nend0qhcz` slice/action-dates, `jehzrp`: the same

**Part 1, claude/br-people-1 (1208), closes it with its 13:**

- `nymfre95t` slice/case-facts, `CitedOccurrence`: a case prints "Fell due: ..." of a day still ahead, and "Fell due: undetermined" of a duty that nothing is owed for (src/content.ts:685, src/words.ts:662 of slice/case-document; `CitedOccurrence.due`, contract.ts:257).
