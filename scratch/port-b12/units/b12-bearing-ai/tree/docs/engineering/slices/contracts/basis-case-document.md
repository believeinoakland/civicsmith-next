# Contracts of `slice/basis` and `slice/case-document`

Written 22 December 2026 (harvest map §6 items 200-202, 309, 311; surveys D §2, §7 T3-T5 and E §2.2, §2.6, §2.11, §3, §7). Contracts only, type-checked. Two pieces of code go with them: the grade order in `kernel/grammar` and the content address in `found/passages`; their own new tests pass, and no other test was run. "Old" is the read-only repository.

## Choices, with tradeoffs

**Both packages**
1. **New version tokens** (`civicsmith-grading/1`, `civicsmith-case/1`, `civicsmith-checks/1`), not `bio-…/1`. The old tokens name other arithmetic and other fields; a stray old draft is refused by name, never misread. *Cost:* two token families, since `found/calc` and `found/signatures` keep `bio-`.
2. **One format version for the case document and the case file.** *Cost:* a change to a path alone moves the document's version too.

**`slice/basis`**
3. **One call grades a whole chain** (`gradeFinding` over `ChainFacts`), used by inquiry over the record and by the checker over a file, so depth, circles and inheritance are one code. *Cost:* inquiry loads a chain's facts to the depth bound (six findings) before it asks.
4. **A leg may carry a capture and a connection letter at once** (`2sj13a`); the old leg had one letter on one axis, and calculations, standards and occurrences could not count on connection. The canon governs.
5. **A letter is given as its bounds** (`Bound`), and the method takes the weakest, so anyone can redo it by hand. This settles T3 (a derived connection: its assertion and its weaker end) and T4 (a calculation's inputs on capture; its parties as `edge` bounds on connection).
6. **A bound the record cannot tell**: a content leg goes inert and is named (`e4bb4x`); a calculation, standard, occurrence or derived connection goes undetermined and holds up what needs it. This is the old behaviour.
7. **A leg on a finding that is unrated on an axis is inert there**, whatever connection letter the leg itself has ("never stronger than what lies beneath it", `656z9m`). The old code let the leg's own letter count. Stricter.
8. **A withheld source lowers every letter the leg has of its own by one**, connection included, so no letter equals what the same evidence earns from a named source (`0ntazy`); `SUMMARY.md` tells Bob "counts one grade lower". C on capture becomes D, a letter the capture scale lacks but strength already gives (`8t6pj7`). At D it stands, is marked, and counts only beside independent evidence; that case is provisional.
9. **An anonymous tip is borne out by a supporting leg unless the two are one piece of evidence**: the same document, capture, address, table, calculation, or the same person's word. A shared event, issuer or participant does not count against it. `independenceOf` keeps the whole list of origins and stays advisory.
10. **A basis with any fault is refused whole**, with every fault. Dropping one bad leg could make a finding read stronger.
11. **The grounds carry the relationship among legs**; the old stored "and/or" word, the "nobody claimed it" value and legacy field names are gone.
12. **Version states and moves stay with `slice/inquiry`**; nothing outside it needs them.

**`slice/case-document`**
13. **The signed text is a page to read with its facts as canonical JSON beneath, and is refused unless the page is exactly what those facts write.** This replaces the old string comparisons between body and front matter. *Cost:* the text is about twice as long, and an edit by hand always breaks it.
14. **A finding's own signature is over `writeFinding`**, the same in every case. The question's stored document would publish every version and working note. It omits credits, which are chosen per case.
15. **One list of publication checks**, `CHECKS`, split into those judged from the document and those that need the record. Preparation must supply every record check to compile, so one version names one set (`zsn27p`). *Cost:* preparation's contract may move the list; harmless until a case is published.
16. **Materials are keyed by the capture's digest**, so two captures of one document no longer need a second path form.
17. **No bias-framed sentence** in a case (`vkwbhb`), which the old account allowed when marked. A sentence may be opinion or a question, shown as such and still held to every figure, date, name and quotation in it (`x4f8n3`).
18. **A statement of fact that cites nothing is unsupported wherever it stands**, the case's statements about itself included (`pemzc2`). The old check excused those. They may cite the team's own acts, and a team's own reason stands without a citation, marked so.
19. **The assistant's part is structured facts** (`machineDrafts`, `711200`); the line is written from them.
20. **Hostile input:** readers refuse past `CASE_LIMITS`, parse once and never throw.

**The two moves**
21. `contentAddress` takes the chain as its canonical text (`string | null`) and the hash from the caller. `found/text-chain` sits above `found/passages`, so its `CanonicalChain` type cannot be named there, and a foundation has no hash. *Cost:* the type does not stop a caller giving a text that is not canonical; `slice/content` is the one maker.
22. `kernel/grammar` reads only a grade's scale name and letter (`Graded`); the scales stay `kernel/dimension`'s, which re-exports `gradeRank`, `weakerGrade` and the letters unchanged.

## What the old surface became

| Old | Now |
|---|---|
| `inquiry-grammar`, `basis-version-grammar` | `readQuestionBasis`, `writeQuestionBasis`, `readLegTarget`, `readFalsifier`, `compositionDigest`, `compareVersions` |
| Their recheck triggers, division, supersession, state machine, dispositions | `slice/inquiry`'s own document checks |
| `strength/arithmetic`, `method`, `legs`, `standingOf` | `gradeFinding`, `freezeStrength`, `againstBar`; sentences become codes |
| `strength/origins` | `independenceOf`; finding the origins is inquiry's |
| `gradingMethodText` | `slice/case-document` |
| `case-grammar`: 9 formats, 210 exports, a writer and a reader per block | `CaseDocument`, one writer, one reader |
| `case-catalogue` | `checkCaseDocument`, and the shape by `readCaseDocument` |
| `case-checker/account`, the figure check of `answers/sentences` | `checkSentences` |
| `caseFilePath`, `caseFileEntryOf`, `casePartDigest`, `caseFileManifestCheck` | the same four, plus the manifest's writer and reader |
| Approvals, outcomes carried, the count of comments left out, the "working on" reference, PROV-O, per-finding facts and passages files | Not carried: withdrawn (spec 13 rule 55), without a canon entry, after the beta, or already inside the document |

## What other packages must offer or change

- **`slice/inquiry`**: resolves `LegFacts` from the record, including each origin (ties between issuers and events folded into shared references); declares the `INQ` id kind; checks circles through other questions, retired targets and ceilings.
- **`slice/content`**: a leg's ceiling as bounds: the document's capture grade, and its text's derivation or attestation. It makes addresses with `contentAddress`.
- **`substrate/analysis`**: `gradeFactsOf` also answers its inputs' weaker party letter (T4).
- **`slice/publication`** declares the opaque `CASE` id kind; **`slice/import`** the id of an imported edition.
- **`slice/bias`**: applied statements in the form `AppliedStatement`.
- **`slice/case-preparation`**: every `RecordCheck`; which legs are independent (`independentLegs`) and never an origin or a token for one; it never puts an unpublished id in the document. The unsigned case's stored bundle holds the signed text as a file, not as its own front matter, whose core fields change.
- **`tool/case-checker`**: reads the archive and checks bytes against digests; writes the format's open specification (`ndm7nh`) from this contract.
- **`edge/words`** never copies the format's fixed words; the page around a case has its own.

## Canon entries that need a fold

- New package entries: `slice/basis` (implements `k1fvq1`, `dy792q`, `tshxfv`, `qtakkp` with inquiry) and `slice/case-document` (`m61k20`, `0htb0r`, `qzjhpx` as text). `canon package-keys` fills both `CLAUDE.md` files afterwards.
- `qbvmsv`: settle as choice 8; the contract cites it while open.
- `151t27`, `rhreac`, `yv57c1`, `db5gqr`: settle by T3 and choice 5.
- `19f91f`: name the one exception, a published format's fixed words, versioned with it.
- `sxt8qr`: a leg on a published case names the finding relied on, since a case has no strength (`5ph26k`).
- `s4hrd8` gains the grade order, `fptxxv` the content address.
- `50fjkk` is provisional and cited by `OpenedThinking`.

## Questions (all technical; none needs Bob)

1. **May the assistant's suggested version carry roles?** `g2e3qw` says a machine authors no role, `bce683` lets it add a version. *Recommend:* yes, as part of the proposal, authored only when a member takes it up; never a ground (`ground_by_machine`).
2. **Can a reader check a passage of a photo or a cleaned document?** Neither the original nor its text travels, so not from the file. *Recommend:* the checker says so for that leg, never "missing" and never "differs", as the old one did.
3. **Should a cleaned copy's own text travel, so its passages can be checked?** *Recommend:* later, as a new entry kind in a new format, once `slice/published-copies` exists.
4. **Which names must a sentence's cites hold?** The team's own name, or a public body's short name, may not be in the cited text. *Recommend:* preparation gives the case's title, team and named people as evidence of every cite; measure on real accounts first.
5. **Does the count of reviewers' comments left out come back?** `nw5e3w` leaves inclusion to the publisher and names no count. *Recommend:* no.
6. **The bounds in `CASE_LIMITS`.** *Recommend:* set at the build from the largest old case and the platform's memory.
