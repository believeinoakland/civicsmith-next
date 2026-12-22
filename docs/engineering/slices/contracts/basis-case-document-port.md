# `slice/basis` and `slice/case-document`: the notes' recommendations and `711200`

22 December 2026. Contracts only: no implementation and no new test. `origin/main` was merged in without a conflict. The six recommendations are those of `basis-case-document.md`, "Questions", accepted by the coordinator; `711200` is Bob's ruling (harvest map §6 item 310).

## The six recommendations

| # | Recommendation | Contract |
|---|---|---|
| 1 | The assistant's suggested version may carry roles, authored only when a member takes it up; never a ground | `BasisVersion` did not say so; now it does. The ground was already refused (`ground_by_machine`) |
| 2 | A passage of a photo or a cleaned document is said to be uncheckable from the file, never "missing" or "differs" | There was no way to answer it. `checkPassage` now takes `null` for a text the case does not carry, and refuses with `passage_text_not_carried`; the address is still judged |
| 3 | A cleaned copy's own text does not travel yet | Already held (`Travels`) |
| 4 | The case's title, team and named people count as evidence of every cite | Not held. `Evidence.names` added |
| 5 | No count of the reviewers' comments left out | Already held: there is no such field |
| 6 | The bounds are set at the build | Already held: `CASE_LIMITS` declares them without values |

## `711200`

The contract held the line's facts for the account and the statements alone. The canon says "text in a published case", and the assistant may also suggest a basis version, with its claim (`vdg7nx`), and draft into any field that is not a member's reason (`dfk3b4`). A case whose finding began as a machine draft could not have said so. `MachineDraft.part` is now a `DraftablePart`: the title, the addressee, a statement, the exclusions, a section, or one finding by its key. The signed page and the complete edition each carry the line, and a case with no such part carries none.

## Contract changes and their users

No code uses either package yet, so no notice is needed. These are the packages planned to use each item.

| Item | Change | Planned users |
|---|---|---|
| `BasisVersion` | doc comment, two citations | `slice/inquiry` |
| `Evidence` | `names` added | `slice/case-preparation`, `slice/case-drafts`, filings |
| `checkCaseDocument` | doc comment: how it judges sentences | `slice/case-preparation`, `tool/case-checker` |
| `checkPassage`, `PassageTextNotCarried` | `null` accepted; one refusal added | `tool/case-checker`, `slice/import` |
| `DraftablePart`, `MachineDraft` | new type; `part` widened | `slice/case-preparation`, `tool/case-checker` |
| `FixedWordKey` | `part.title`, `part.addressed`, `part.exclusions`, which had no words to name them by | whoever shows a published case |

## Decisions, with tradeoffs

1. **`names` is apart from `texts`** and answers for a name alone. Put among the texts, a figure in the title would support that figure in every sentence. *Cost:* one more field for a caller to fill. This is narrower than the recommendation's words, "as evidence of every cite".
2. **A finding is one part**, whichever of its texts was drafted. *Cost:* the line cannot say it was the claim and not the question.
3. **A part with both revised and adopted text reads `revised`.** *Cost:* a little detail.
4. **`left_out` and `acknowledgment` stay possible parts**, though neither may be prefilled (`t8gkv3`, `1m777p`): the line reports what the record holds and does not judge it.

## What others must do

- **The record must keep the mark.** `711200` needs "began as a machine draft, and whether edited" for a draft placed in any field; survey F (B8) found that `kernel/work` keeps it for held proposals only. `slice/case-preparation` computes `machineDrafts` from it.
- **The packages' `CLAUDE.md` files** still say there is no canon entry. `slice/case-document` now has one (`f2amss`), so `canon package-keys` can fill its keys. Left alone, as outside this task.

## Tests, notices, questions

- Tests: none kept, dropped or added; none run, as no code changed. Both packages were type-checked and Biome was run on their folders.
- Notices: none open on either package. Every citation title in both contracts matches the canon.
- Questions: none.

# Fixes

22 December 2026, from `basis-case-document-verify.md`. 33 findings: 33 fixed, 0 rejected; two in part (V24, V28), as said. Contracts only, so no test was added: what the types now refuse is proved by the compiler (`2nzkzj`), and was shown once for V2, V4, V5, V8 and V30 with a scratch type probe, not kept. What only an implementation can show is listed under "Tests the build owes".

| Id | Outcome | Why |
|---|---|---|
| V1 | fixed | Step 5 now also covers a letter that was D before a withheld source lowered it; `anonymous_uncorroborated` and `uncorroborated` say so. Marked provisional |
| V2 | fixed | `CaseLeg.facts` keeps only what nothing else states; `chainFacts` derives kind, testimony, credit, withholding and inheritance from the target and the material |
| V3 | fixed | `voice` and origins are gone from `LegFacts`; a case states only which legs are independent, never why another is not. *Residue:* where a leg plainly on another document is not listed, a reader may guess at a reason, though not which |
| V4 | fixed | A hop may be withheld or credited; a withheld source has no address or archived copy, and may be the withheld author; only a member credited by name shows a signature. Titles and words are `source_not_consented`'s |
| V5 | fixed | Only something carried whole states a container, so a cleaned document's has no place |
| V6 | fixed | An input over an uncarried original is named and not carried |
| V7 | fixed | `BiasManifest`: sets and revisions, fingerprint, pins on what is not adopted; no sets is "no manifest was in force" |
| V8 | fixed | `Searched` answers all four levels by type, with the counts; `searched_inconsistent`, `searched_misstated` |
| V9 | fixed | `Cite` names a level, a search, an exclusion, a bias statement, a contradiction and the previous edition; the team's own acts are its own lane of the timeline |
| V10 | fixed | `LegRests`: a standard, an occurrence and a connection each state what they are |
| V11 | fixed | Step 3: the leg's own connection letter bounds connection alone |
| V12 | fixed | Step 3: an unknown connection bound leaves such a leg undetermined on connection |
| V13 | fixed | `readQuestionBasis` takes `being_written` or `held`; only the first refuses `letter_without_referent` |
| V14 | fixed | A suggestion holds its origin's legs in no ground, which is no regrouping |
| V15 | fixed | `machine_drafts_inconsistent`, `machine_drafts_misstated`; both writers promise the line |
| V16 | fixed | `tie_undisclosed` is judged from the record; `signs` is documented |
| V17 | fixed | `grounds_malformed`, `passage_misstated` |
| V18 | fixed | `lens_inconsistent`, `lens_misstated` |
| V19 | fixed | `Travels.pixels` and `pixelsDigest` |
| V20 | fixed | `CitedEdition`: manifest, address and frozen strength, for either team's edition; `edition_misstated` |
| V21 | fixed | Words added for each thing listed |
| V22 | fixed | Sections and `EDITION_SECTIONS`, one order, what changed first |
| V23 | fixed | `DividedFrom` says "not published" without naming or counting; `writeFinding` says what it leaves out |
| V24 | fixed in part | The case's names now serve any sentence, cited or not. An opinion is still held to its figures, dates and quotations: the check is final for facts (`x4f8n3`), and one stated inside an opinion is still a fact |
| V25 | fixed | `caseEvidence` says what each cite holds and is the one reader |
| V26 | fixed | One person's word, as writer, source or voucher, is one `speaker`; an unknown one leaves the list incomplete, which is never independence |
| V27 | fixed | `leg_by_machine`, `letter_by_machine` |
| V28 | fixed in part | The header no longer claims to store it. No writer or field was added: a falsifier belongs to a conclusion, whose owner names the field, and the type is already a front-matter value |
| V29 | fixed | The digest is no longer published; it pins inside the record only |
| V30 | fixed | One side of a contradiction is always carried; `already_public` has a citation; comments use `Credit` or a recipient; one form of no bar, and no D on capture |
| V31 | fixed | `area`, `relatedWork`, `team.address` required. `2cw2bn` is settled, and `e21jw9` moves only contact, status and challenges |
| V32 | fixed | Title rewritten |
| V33 | fixed | Keys generated; both sentences removed |

## The coordinator's corrections

1. **Corroboration.** `independentLegs` over `EvidenceSources`: document, capture, address, table, calculation, speaker. Doubt or a list cut short is not independence. A document an office issued with no writer named has no speaker, so minutes can bear out a tip. `independenceOf` keeps its list.
2. **A fact that cites nothing** is unsupported wherever it stands. `Sentence.as` gains `own_reason`, for the case's statements about itself alone.
3. **No framed sentence.** `sentence_framed` (from the document) and `framing_carried` (from a draft's marks). The printed statements, the acknowledgment and the two fixed sentences never trip it.
4. **A withheld source at D** stands and is marked. `qbvmsv` as folded today adds that it counts only beside an independent leg, which also keeps it from equalling a named source's D, so the contract holds both and calls the rule provisional.

`SUMMARY.md` says that a statement of fact citing nothing is refused.

## Contract changes and their users

`grep` over `packages/*/*/contract.ts`: `slice/case-document` alone uses `slice/basis`, and no contract uses `slice/case-document`. No notice is needed. No code implements either.

| Package | Changed | Reason |
|---|---|---|
| `slice/basis` | `LegFacts` (`voice`, `origins` out; `independentOf` in); `EvidenceSourceKind`, `EvidenceSource`, `EvidenceSources`, `independentLegs` new | V3, V26, correction 1 |
| | `gradeFinding` steps 1, 2, 3 and 5 | V1, V11, V12, V26 |
| | `readQuestionBasis`, `BasisReading`; `LegByMachine`, `LetterByMachine`; `BasisVersion`, `GroundByMachine`, `RegroupUnattributed` | V13, V14, V27 |
| | `Bar`, `againstBar`; doc comments of `compositionDigest`, `readFalsifier`, `Origin` | V28, V29, V30 |
| `slice/case-document` | `Source` split into `NamedSource`, `WithheldSource`; `Recipient`, `ContentAuthor`, `CustodyHop`, `MemberAttestation`, `Travels`, `Material`, `CaseCalculation`, `CaseFileEntry`, `pixelsDigest` | V4, V5, V6, V19, V30 |
| | `LegRests`, `CaseLeg`, `CaseLegFacts`, `CitedEdition`, `AcceptedWork` (now on its leg), `CitedStandard`, `CitedOccurrence`, `CitedConnection`, `CitedVersion`, `CaseIndependence`, `DividedFrom`, `ChainFinding`, `chainFacts`, `writeFinding` | V2, V3, V10, V20, V23, V29 |
| | `Cite`, `Sentence`, `Evidence`, `SentenceEvidence`, `checkSentences`, `caseEvidence` | V9, V24, V25, correction 2 |
| | `Searched` and its types, `BiasManifest`, `lensFingerprint`, `PreviousEdition`, `RelatedWork`, `CaseDocument`, `DisclosedContradiction` | V7, V8, V9, V30, V31 |
| | `DocumentCheck`, `RecordCheck`, `EditionSection`, `EDITION_SECTIONS`, `DraftablePart`, `FixedWordKey` | V15 to V18, V21, V22, correction 3 |

## What others must do

- **`slice/inquiry`** gives each leg's `EvidenceSources` and calls `independentLegs`.
- **`slice/bias`** computes the fingerprint as `lensFingerprint` does. It leaves out justifications and citations, so a printed manifest confirms nothing of a withheld citation.
- **`slice/case-preparation`** judges seven more record checks, and tells `independence_misstated` to the publisher alone.
- **The member who prepares a case** gives the area of government it addresses: a new required field.

## Tests the build owes

A withheld source at D alone and beside an independent leg (V1); each derived fact of `chainFacts` (V2); step 3 on capture under a C connection, and under an unknown one (V11, V12); a held letter without a referent (V13); a suggestion from a grouped version (V14); minutes bearing out a tip on their own meeting, and one member's word on both sides (correction 1, V26); a fact citing nothing in each statement, and an own reason in the account (correction 2); an acknowledgment that cites a bias statement (correction 3); one per new check.
