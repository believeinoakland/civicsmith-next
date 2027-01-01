# Blind check of fl23-b3: findings (read in the code; no probe run)

V1 defect - src/persons.ts:35-46 (claimsPublished), :55 (isSideOf); src/office.ts legSaid `imported_finding`. The claim of another team's finding is written into criteria/condition and stands nowhere else in the case (AcceptedWork has no claim), but isSideOf takes every side out of the name check and claimsPublished puts back only sides with a `published_case` leg. A person named in an imported claim is published with no basis asked for. Breaks 277yj4, 0pq0q9, da63c0.

V2 defect - src/persons.ts:39-46. claimsPublished looks through the whole `side.says`, which joins every leg of the side. Where a side names a published_case leg and a content leg, the words quoted from the document are judged as the case's own; a person whom only the document names is `person_without_basis` and the case is refused. Breaks jvqnp3 and the package's own rule that quoted words are the document's.

V3 defect - src/office.ts:86 (labelOf(making, against.office)), src/chain.ts pin `office`, src/concerned.ts:26. An office that an administrator corrected since (correctOffice) is stated, pinned and matched for ties under the wrong entry: officeReadAs of substrate/organisations is never asked. The contract there: "corrected ... whoever named it reads that office". No cause tells of a correction for a prepared case either. Breaks p8gvwb, nh6ewp, ebenw9.

V4 gap - src/copied.ts standsStill (l.108-131) and restsMade. A review copy taken before a document's text was known as a sold standard's keeps the reference a search was for in its evidence (`searched.looks`), and stands: pins.texts isn't compared with textsMark, nothing of the looks stated is asked. mayShowCited covers only the sentence. A reader outside goes on reading the words. Breaks 5cajqx, and nnp66pceb ("a copy already taken").

V5 gap - src/cited.ts:206-223 bindingStated. "Nothing else in the record says which one a leg measures" is no longer true: the answer names the office. For a finding against office X whose question is about nobody, several or another body, the criteria say what X had to do while the same leg says the body measured isn't told, or names another body as bound. Breaks np67qm, nh6ewp.

V6 gap - src/office.ts sideOf/legSaid with case-judging benchmark_called_violation (checks.ts:922), which judges officeTexts whole. Raw quoted words go into the side with nothing to mark them as quoted; a benchmark's or a document's own "violation"/"shall not be met" then refuses the case, though the member's words say no such thing. sdy0jj binds the case's voice; the check's contract says that quoted words are another's. The check is slice/case-judging's, so a notice there, or a mend here.

V7 gap - src/office.ts:141-155 calculationSaid. A result is given without what was counted apart (undetermined rows, withdrawn facts; `untold`/`more` cells of a workbook) and undetermined without its reason or a pointer to the calculation. Breaks 8ghvb1 ("stated with its reason"), bas156 ("Never drop qualifiers when compressing"), s0qr67.

V8 gap - src/tables.ts:49-58. Step 2 drops `salt` and doesn't carry it to the new table, so every acknowledgment given before reads as moved, though its thing stands; and the migration isn't tested against the former shape. Breaks h6t7f0 and the contract's "stands while its thing does".

V9 gap (low) - src/copied.ts mayShowCited `look`. `false` also where a passage that a finding rests on says the same: the copy states the search, and the sentence that cites it is covered. CLAUDE.md says the exception holds of mayShowCited.

V10 standard (low) - src/office.ts:52. The op `againstOffice` is called, which gathers all words of rule and act, for a yes or no that `officeAsked` of slice/citing gives at once and is offered for exactly this use.
