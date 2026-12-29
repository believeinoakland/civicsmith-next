# `slice/case-document`: blind verification

22 December 2026. The code at 722ae65 was judged against the canon entries it cites, its contract, those of its dependencies and the four standards groups. The package's tests were not run; every probe is new and stood outside the repository. Paths are under `packages/slice/case-document/`.

Caveat on blindness: the port report's list of decisions was opened during the reading. Findings are argued from the sources alone; V13 and, for documents, V18 are also raised there.

Found sound by probe or reading: the withheld-source rule's words sit in one constant; format 2, a byte-order mark, CRLF, `1e400`, `-0`, a too-large integer and `__proto__` in results are each refused or read back exactly; extra nested extent fields are refused; no state between calls that changes an answer, no clock, no randomness; no foreign SQL, old ids or open-work marks. `canon stale` could not run here: `tools/canon` has no TypeScript installed.

## V1 (defect) `src/visible.ts:7`

Characters that cannot be seen pass onto the signed page and the edition unmarked, though the page promises nothing in a text is hidden. UNSEEN leaves out U+200B-U+200F, U+061C, U+00AD, U+2060-U+2064, U+3164, the variation selectors and the tag characters U+E0000-U+E007F (which can carry a whole hidden sentence). U+200E, U+200F and U+061C also turn direction, which the file's own comment says is written out.

- Evidence: Probe: title 'A'+c+'B' for each came out raw in both forms; an area with tag characters spelling 'ignore' shows no escape. The test (document.test.ts:245) tries only U+202E, U+0000 and a lone surrogate.
- Breaks: src/visible.ts:1-7 and document.test.ts:245 ('nothing in one is hidden'); canon 4qwpn4, contract readCaseDocument ('the words a reader sees and the facts a checker judges are one statement')

## V2 (defect) `src/checks.ts:302`

A fetched document (`is: document`) or an observation may travel as `photo_copy` or `cleaned_copy` under a relied-on finding, and no check faults it. Its original and text are then absent, so its passages cannot be checked. `original_carried` looks only at photos and members' documents, and `material_not_presentable` only at fingerprints.

- Evidence: Probe: the sound case with its relied-on minutes set to cleaned_copy, and to photo_copy: checkCaseDocument returned []. No test covers it.
- Breaks: canon rjqgja (whole, except photos and member-supplied documents), k8jkfx ('a document this copy fetched is carried as captured'); contract Travels (contract.ts:433)

## V3 (defect) `src/checks.ts:277`

A document that a relied-on finding quotes may travel whole with `text: null`. Nothing faults it, checkManifest does not ask for the text, and the passage can be verified by nobody. checkPassage could then be given only `null`, whose code says the document travels as a copy or a fingerprint, which is untrue.

- Evidence: The tests' own sound case does this: test/support.ts:202 gives LEASE no text and leg 1 quotes it; checkCaseDocument(caseOf()) is [].
- Breaks: canon rjqgja ('whole, with its extracted text and fingerprints'), k90vzg ('each passage is found where it is said to be'); contract PassageTextNotCarried (contract.ts:1127)

## V4 (defect) `src/case-file.ts:181`

The original, or the text, of something that travels only as a fingerprint can be carried in the case file as a calculation's input. `withheldBy` covers copies only, and no document check judges `carried`.

- Evidence: Probe: a fingerprint material whose sha256 and text digest are both inputs with carried: true. checkCaseDocument [] and checkManifest [] with both files listed. Edition meanwhile says 'Not included: only its fingerprint'.
- Breaks: contract CaseCalculation (contract.ts:511: an input that is the original or text of something travelling as a copy or a fingerprint is named and not carried); canon 14jzsa

## V5 (gap) `src/checks.ts:373`

`carried: {notCarried: digest}` may name a document the case does not list, or one carried whole, and no check says so. The edition then states that the calculation cannot be recomputed because of a document that does travel, or of one 'this case does not list'.

- Evidence: Probe: notCarried naming an unlisted digest, and MINUTES (whole): both []. case-file.test.ts:296 itself uses MINUTES, carried whole, as notCarried and expects no fault.
- Breaks: contract CaseCalculation (contract.ts:511), reference_unlisted ('names something it does not hold')

## V6 (defect) `src/content.ts:386`

The place shown for a passage is only the extent's free label (`ref`). The page number, rectangle, cell and so on that the address and the checker use are not shown, and nothing compares the two. A label can send a reader to the wrong place while every check passes, and in the edition the true place is nowhere.

- Evidence: Probe: extent {page: 3, ref: 'page 900'}: page and edition print 'at page 900'; checkCaseDocument [] and checkPassage ok. A stated rect does not appear in the edition at all.
- Breaks: canon 78563s ('the exact passages relied on, quoted with their location'), contract writeCompleteEdition ('Nothing is left out')

## V7 (defect) `src/content.ts:1085`

At the first edition `what_changed` sentences and `previous` are dropped silently from both the page and the edition, while they stand in the signed facts. No check refuses `what_changed` at edition 1.

- Evidence: Probe: caseOf with one what_changed sentence: checks [], read back OK, and the words are on neither page nor edition. (`previous` at edition 1 is dropped too, but previous_edition_missing faults it.)
- Breaks: contract readCaseDocument (the words a reader sees and the facts are one statement), writeCompleteEdition ('Nothing is left out'), statements ('Only what changed may be empty, at the first edition')

## V8 (defect) `src/content.ts:320`

Where the publisher's own readings were counted and nobody else's, the page says 'Nobody but its writer acknowledged this statement' and, on the next line, that the publisher read it. With a writer who is not the publisher the first is false. The branch looks at `undetermined` alone.

- Evidence: Probe: writer Wri Ter, publisher Ana Ruiz, leftOut {writer 0, publisher 2, undetermined 0}: both lines printed. edition.test.ts:202 tries publisher: 0 only.
- Breaks: canon jwzyms, ypdwnb, zphd5r, ac84h9 (two acts and two names)

## V9 (defect) `src/stated.ts:430`

An edition number, or any other lone number a cite holds as one text, is taken as a bare result that answers for any unit, and as a share for a percentage. Edition 1 so bears out '100%', '1%' and '$1'. evidence.ts:177 and evidence.ts:63 and :69 supply such numbers, though `bare` is meant for a calculation's results.

- Evidence: Probe, citing previous_edition (edition 1): 'In all, 100% of the leases were illegal.' no fault; the same with 99% is faulted. 'It cost $1.' and 'It rose 1%.' no fault. Citing the published-case leg at edition 2: 'It took 200% more.' no fault.
- Breaks: contract SentenceFactNotCited (contract.ts:174: a figure in nothing it cites; three exceptions, not this); canon brt1ka, x4f8n3

## V10 (defect) `src/stated.ts:415`

The hours and minutes of an instant are read as plain figures, so a time of day bears out a count or an amount. Every cite with an instant (material, search, level, edition before, accepted work) is affected.

- Evidence: Probe, citing previous_edition (prepared 2026-08-01T10:00:00Z): 'They cast 10 votes.' no fault; 'They cast 11 votes.' faulted. '$10' passes too.
- Breaks: contract SentenceFactNotCited (contract.ts:174); canon brt1ka

## V11 (gap) `src/evidence.ts:123`

A sentence that denies a finding's claim is caught when it cites the finding, and not when it cites the leg that rests on that finding: legTexts holds the claim, but the leg's `claim` is null.

- Evidence: Probe on everyForm: 'The dredging did not cost nine million dollars.' citing finding dredging: sentence_contradicted; citing leg 5 of lease (which rests on it): no fault.
- Breaks: contract SentenceContradicted ('a finding's claim denied ... told where the sentence uses the claim's own words'); canon x4f8n3. May need Evidence.claim's words in the contract widened.

## V12 (defect) `src/sentences.ts:76`

`denies` reads the claim again for every sentence that cites it, and notHeld reads the whole evidence for each name, so the check costs claim size times sentences. A case within every CASE_LIMITS bound holds the checker for minutes or hours.

- Evidence: Probe: checkCaseDocument with a claim of 100 kB and 200 sentences (0.34 MB case) 2.6 s; 200 kB and 400 sentences (0.66 MB) 9.1 s; 1 MB and 2,000 sentences (3.2 MB, read OK) not finished after about 110 s. A Worker request dies long before. The test on slow sentences (sentences.test.ts:297) uses one sentence.
- Breaks: contract CASE_LIMITS (contract.ts:82: 'so another team's file cannot exhaust it'); canon k08bds. Read the claim once per cite, as heldIn is.

## V13 (gap) `src/content.ts:650`

Reading alone grows with the square of the chain: gradeFinding walks the chain below each finding, and strengthOf in checks.ts:99 does it again for each check.

- Evidence: Probe: a line of 1,000 findings (1.1 MB) reads in 0.47 s, 2,000 (2.1 MB) in 1.5 s; the 8 MB bound admits several times that.
- Breaks: contract CASE_LIMITS (contract.ts:82)

## V14 (gap) `src/checks.ts:260`

A standard, occurrence or connection whose `heldIn` is empty passes every check, under a relied-on finding too, so a leg may rest on something the case holds in no document. Its withheld source or anonymous voucher is then also unseen, and it takes a named source's grade.

- Evidence: Probe: one leg of each kind with heldIn [] added to the sound case: [] each time.
- Breaks: contract CitedStandard, CitedOccurrence, CitedConnection ('the documents of the case ... held in'); canon rjqgja, 0ntazy

## V15 (defect) `src/facts.ts:100`

`unlisted` is judged for content legs only. A leg on a standard, occurrence or connection held in a document the case does not list keeps its letters.

- Evidence: Probe: a standard with heldIn [unlisted]: chainFacts gives own capture B, connection B. checks.test.ts:586 tests content only.
- Breaks: contract chainFacts ('A leg whose material the case does not list has no letter')

## V16 (gap) `src/checks.ts:311`

Blank text passes where the canon asks for a statement: a withheld source's or author's reason, the basis on which an author is undetermined, a named source or author, the citation for 'already public', what a hop did, and a person's name. Only the custody hop's `who` is judged. The page then prints 'Withheld: ' and 'Who wrote it is undetermined as of ...: '.

- Evidence: Probe: a material with each of these empty: [] each time; people [{name: ''}]: [].
- Breaks: canon wf89sa ('labeled Withheld, with the reason'), 8v01kw and r6x1v0 (stated with a dated basis), yt47r5 (already public with a citation), 277yj4. May need a contract word on custody_incomplete or a new check.

## V17 (gap) `src/checks.ts:384`

A person named for an act, position, tie or interest that bears on a finding may cite nothing: `every` over an empty list holds.

- Evidence: Probe: people [{name: 'Bo Chen', basis: 'act', cites: []}]: []. checks.test.ts:280 uses exactly that as sound.
- Breaks: canon 277yj4 ('a documented act, position, tie or interest bearing on the finding'), q9592d

## V18 (gap) `src/checks.ts:188`

Nothing faults what the case holds and no finding of it reaches: a chain finding, a calculation or a document. An unrelated finding, or one whose publication nobody chose, is published whole with its claim, without a signed text of its own.

- Evidence: Probe: the sound case with a second, unreached chain finding: []. checks.test.ts:390 and :347 hold such parts without a fault.
- Breaks: contract ChainFinding (contract.ts:349: 'One finding the case's chain reaches'), Material ('a finding of the case rests on'), CaseCalculation ('the chain reaches'); canon md8pv8

## V19 (defect) `src/words.ts:237`

The format says of capture that C is 'the weakest a capture can earn'. Under the method in the same edition a withheld source's C counts as D, and the page prints 'capture: D' beside those words.

- Evidence: Probe: a withheld source's document captured at C: strength.capture is graded D. method-text.ts:16 (rule 3) says 'C as D'. These words freeze with the format.
- Breaks: canon qbvmsv, 681g39 (plain meaning of each grade); contract fixedWords

## V20 (gap) `src/method-text.ts:19`

Rule 6 does not say what counts as the word of 'a member credited only to the team or the project' where several members vouch for one document, or where a leg rests on several documents. The code takes the most telling level within a document and the least telling across documents. A reader working by hand cannot know that.

- Evidence: facts.ts:74 (most) and facts.ts:97 (least). Probe: a document vouched for by a team credit and by Ana Ruiz by name is read as 'name' and counts; rule 6 read plainly makes the leg need bearing out. The across-documents rule is also absent from the contract's chainFacts.
- Breaks: contract gradingMethodText (contract.ts:1569: 'complete enough that a grade can be recomputed by hand from the facts a case states'); canon 78563s

## V21 (defect) `src/content.ts:424`

The portion of a standard that a leg relies on (target.portion) is on neither the page's words nor the edition. The edition test hides this by listing `portion` among the fields it skips.

- Evidence: Probe: everyForm's portion 's. 4' does not occur in the edition. edition.test.ts:114.
- Breaks: contract writeCompleteEdition ('Nothing is left out'); canon 78563s; test name at edition.test.ts:78 ('nothing the document states is left out')

## V22 (gap) `src/content.ts:1003`

An entry of `ties` that signs nothing and discloses nothing is shown nowhere, though it stands in the signed facts with the member's credited name, and no check refuses it.

- Evidence: Probe: ties with {by: name 'Zed Zed', signs: false, ties: []}: the name is not in the edition.
- Breaks: contract TieAttestation (`signs` is false for a contributor whose disclosed tie is listed), writeCompleteEdition ('Nothing is left out')

## V23 (gap) `src/finding.ts:13`

writeFinding stamps the newest CASE_FORMAT, not the format of the document the finding stands in, and has no parameter for it. Once a second format exists, every case of the first fails `finding_text_differs`. checks.ts:218 calls it for documents of any format. partDigest, caseFilePath and MANIFEST_PATH are likewise without a format.

- Evidence: Read: finding.ts:13 uses the constant; fixedWords, by contrast, takes the format. The same signature is in contract.ts:861.
- Breaks: canon pmnrez, ndm7nh; contract CaseFormat ('an earlier one is read as it was signed')

## V24 (gap) `src/case-file.ts:217`

A manifest may list parts that hold no file, and no fault is given.

- Evidence: Probe: the sound case's manifest with a second part equal to partDigest([]): checkManifest [].
- Breaks: contract checkManifest ('none is a file that carries everything the case rests on and nothing else'); canon m6fqwb

## V25 (standard) `src/words.ts:244`

The fixed word `label.set_by` is used by nothing. In a published format it could never be removed.

- Evidence: grep for set_by in src, test and contract.ts finds only its two declarations (src/words.ts:244, contract.ts:1434).
- Breaks: contract FixedLabel ('words that lead in a fact the case states'); canon ndm7nh (permanent format)

## V26 (standard) `contract.ts:819`

Two doc comments are broken in the text: writeCaseDocument has one line of about 200 characters, and caseEvidence's list has 'it' and 'before:' alone on lines with the item's words cut out of the list (chainFacts' list likewise).

- Evidence: contract.ts:819, 891, 896, 864-880.
- Breaks: canon xh1y8s (the contract is where a user learns the promise)

## V27 (standard) `test/evidence.test.ts:45`

Tests are missing for behaviour the contract promises: a rule-by-rule proof that gradingMethodText matches the method (edition.test.ts:272 checks only that the version is named and the last line is present), fingerprint inputs, `carried`, and a passage on an extent whose label and place differ.

- Evidence: Read of the six test files; each missing case is one a probe above found broken or unspecified.
- Breaks: canon 2nzkzj, gjgwft
