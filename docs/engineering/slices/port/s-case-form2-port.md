# The last of what the form of a published case lacked

23 December 2026, branch `claude/s-case-form2`, with `main` merged in. The agent before had written nothing. The format, the checks and the grading method's words change in place as version 1.

## The six points on the form (the discussion session's reading of Bob's rulings), each carried out
| | Point | Where |
|---|---|---|
| 1 | "Self-attested only", and an owner's reason, where **either** a timestamp or an archive's copy is lacking; a document that came from no address is asked for the timestamp alone (DEC-81) | `lackingOf` in `src/facts.ts`, `self_attested_undisclosed`, three fixed words that say which is lacking, the specification, `Lacking` in `slice/case-preparation`; §6 (d), correcting item 368 (2) (e) |
| 2 | A document shown independently to be genuine carries a finding though no named member vouches for its source; a spoken account, and a document not so shown, do not | `creditOf` in `src/facts.ts`, rule 6 of the method, `anonymous_uncorroborated`; §6 (a), marked as a session's reading |
| 3 | An order over particular words narrows item 366 (e) | §6 (i); the code already did this |
| 4 | A cover may be the joiner's own choice (DEC-133) and is never a legal name (`c8qt8r`), which no check can enforce and the member is told | `Credit`, `CreditChosen` (the screen says it), the page's word for a cover, the specification; §6 (h) |
| 5 | A release from a **scan hold** states its day | `ReleasedFromHold.day`, its words, `src/hour.ts`; §6 (e) |
| 6 | The page says that nothing supports the source in the findings that rest on it, not that nothing does | `source.supported`, `source.supported_by_nothing`; §6 (c) |

The §6 text ending `s-case-form-port.md` is changed so. It isn't in the harvest map yet.

## What was done
1. **Determinations and outcomes** (`CaseDetermination`, `CaseOutcome`, two sections, two cites, `src/determined.ts`). A determination: the act, the office and who acted, the findings it rests on, each norm with its force, binding and outcome, what was asked and done, the cause or "cause not established". An outcome: a success, a harm addressed or a cure, in the words it was carried in, with its day. What shows each is a part of the case, or is said to be not carried. Checks `determination_unsupported`, `determination_overstated`, `outcome_unsupported`; record checks `determination_misstated`, `outcome_misstated`; their words are held to their evidence like any sentence, and to `hour_told` and `benchmark_called_violation`.
2. **Credit (item 371 (a)).** `CreditShown.chosen.kept` is the number of the last published edition whose level stands until the member answers. `askForCredits`, `creditAsked`, `chooseCredit`, `expungeMyCredit`, the want `credit`, `ToSign` and both notes say so. Somebody asked from outside the project isn't told that one is kept, since that would name the case.
3. **Where a withheld source needs support.** `slice/basis` already asked it of no letter for itself, only of a leg credited to the team or the project. The one thing left of the old line was the genuine document (point 2). `intake/sources` cites `dd0nv6` for independence alone, which stands.
4. **`publishedRemovedUnderHold`** (`nezfkmx1t`): one entry for each deleted edition of which anything was destroyed while a hold stood or couldn't be asked, in a table of its own, since the store of published files asks no hold.

## Contract changes
| Package | Items | Users |
|---|---|---|
| `case-document` | new: `ShownBy`, `SaidAndShown`, `NormJudged`, `DeterminedOn`, `CaseDetermination`, `JudgedRef`, `CaseOutcome`; five checks. Changed: `CaseDocument` (two fields), `Cite`, `ReleasedFromHold`, `CheckFault` (`determination`, `outcome`), `RecordNamed.as`, `EditionSection`, `FixedWordKey`; promises of `Credit`, `SelfAttested`, `ShownGenuine`, `Material`, `chainFacts`, `checkCaseDocument` | publication, public-read, checker, network; contracts of case-drafts, case-preparation, import, determinations, action |
| `basis` | promise of `LegFacts.credit` | case-document; contract of inquiry |
| `publication` | new: `publishedRemovedUnderHold`; `PublishedList`; `OrderedPart` reaches a determination's and an outcome's words | contract of action (`registerRemovedUnderHold`) |
| `case-drafts` | `DraftCite`, `EvidencePart` | case-preparation |
| `case-preparation` | `CreditShown.chosen.kept`; new slot `registerDeterminations` (`DeterminationsForCases`, `StatedInCase`, `RecordEvidence`); `VoidCause` `determination_changed`; two notices; `OnlyAReader` `shown_genuine`, `determination` | case-signing; the root |
| `case-signing` | words of `ToSign`, `startCaseSigning` | none |

Every package that uses these type-checks (18).

## Tests
All passing: basis 75, case-document 200, publication 87, public-read 80, case-checker 118, network 61; Biome clean. `public-read` and `network` changed in fixtures alone and ran, as `basis` did, before the outcomes were cut back; `ci` runs them again. Added 7 (case-document 6, publication 1); 6 widened. One assertion replaced by its opposite, for point 2; two where one co-attestation used to be enough. No old test was ported: the old `case-grammar` R29 and `case-inputs` R9 were read after the first draft. They publish an outcome's words, day and cites and "no row states a cause", judged as a sentence is, so the first draft's figures, sequence, cause and size of harm were taken out.

## Notices taken, to be closed with this pull request
- `publication`: `nezfkmx1t` `nmnenxzb9`. `case-preparation`: `nedac037f` `n322fzsfs` `nfwapmgcb` `n0x6e2f6y` `nckebr2nd` `ngeex12q1` `nsy1fvaa4` `n386a3br1` `ndga3cncr` `nf588scam` `np05hn426` `nbk81746j` `n1hxkx1a0` `nh8t0p4qz`. `case-signing`: `nafz4aehj` `n9k4f6arc` `nn43sntkk` `nxag5tpqt`. `case-drafts`: `n84f5d4wp` `nts0ebyd7`.
- `public-read`: `n158n0q1z` `n3fh55px0` `nvynmhw19` `nx32cyawc` `nx4d8crmh`. Its one outside request is to a host of the team's own, over https, which the browser doesn't carry; nothing to change.

## Decisions, each with its tradeoff
- **An outcome says what was carried and nothing more of the record.** *Tradeoff:* a reader learns the size of a harm only if the member wrote it.
- **Nothing new is carried for a determination or an outcome** (`vby91z`): what shows it and isn't a finding's evidence is "not carried". *Tradeoff:* a reader can't check it.
- **A determination on a finding of the case, once published, always goes with the next edition, and so do outcomes that hold.** One on a case only checked and held waits, since preparing again voids that check. *Tradeoff:* an owner leaves one out only by having it superseded or withdrawn.
- **A genuine document is exempted where the case's facts are read, not in the grading method,** which can't tell a leg on it alone from one that also rests on an anonymous account. *Tradeoff:* the method takes that fact as given.
- **A fault in a determination or an outcome is the case's, and counts against every finding,** as other faults of the case do. *Tradeoff:* sound findings read as not recreated.
- **A level is kept under the cover or handle it was published under.** *Tradeoff:* a member who has since changed theirs appears under the old one until they answer.
- **An archive nobody asked for is acknowledged, not asked for at signing,** since asking tells it the address. *Tradeoff:* most web pages will need an owner's reason.

## Owed by others
- **`slice/determinations`:** fill `registerDeterminations` with `read`, `published` and `movedAfter`; `outcomesPublished` is then called through `slice/case-preparation`, and not by whoever signs, as its comment says. Its `OutcomeCarried` tells its cites by the record's ids, which `StatedInCase.shownBy` turns into places.
- **`slice/action` and the root:** register `publishedRemovedUnderHold` as a source.
- **`claude/s-restore-owners`:** `slice/publication` has one table more, `removed_under_hold`, exported.
- **`intake/sources`:** still which member knows a source, and what shows a document genuine. **The screens:** the words on covers, and that a kept level stands until answered.
- `canon stale` can't run here (it needs `npm ci` in `tools/canon`); each citation added was compared with its entry's title by script.

## Questions
None for Bob. Technical, recommendation followed: `mxjzg3` and `0pr841` speak of "a Grade B whose co-attestation failed" and don't say that it is two things. *Recommend:* add "a timestamp, and an archive's copy where it came from an address; either one missing". `2s39kf` has a member's word at team level for an off-the-record capture count only beside independent evidence. *Recommend:* add "but where the document is shown independently to be genuine".
