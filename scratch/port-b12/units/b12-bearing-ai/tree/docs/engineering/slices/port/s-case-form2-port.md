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
- **A determination on a finding of the case, once published, always goes with the next edition, and so do outcomes that hold.** One on a case only checked and held waits, whichever case that is, and so does an outcome on it; the owner is told so. *Tradeoff:* an owner leaves one out only by having it superseded or withdrawn.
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

## Fixes

From the blind check (`s-case-form2-verify.md`). Thirteen fixed, none rejected.

| Id | | Why, in one line |
|---|---|---|
| V1 | fixed | A new want, `credit_asked`: a kept level whose member hasn't been asked again for this edition holds the case back until `askForCredits`; no answer is waited for. It isn't done by `prepareCase`, since asking tells people outside the project that a case exists, which the owner is warned of first |
| V2 | fixed | `outcome_unsupported` refuses a cure whose act came before the breach by both dates. Where the dates don't settle it the page says so (`outcome.order_not_shown`) and nothing is refused, since a member may have stated the order in the record |
| V3 | fixed | `determination_overstated` refuses a cause where no norm was found noncompliant |
| V4 | fixed | `benchmark_called_violation` judges `act.what` by all its norms, and an outcome's words by its breach, or a success's by what shows it. A success shown also by something not carried is not judged, since the document can't say what that binds |
| V5 | fixed | `Evidence.determined` holds what a determination found; a sentence that says it found otherwise is `sentence_contradicted`. It is told of `compliant`, `complied` and their denials alone, and not where another cite may bear it out, or the sentence says it as open, as another's word or of later: the refusal is final, so it errs toward silence |
| V6 | fixed | `determination_unsupported` refuses resting on this edition of the case or a later one |
| V7 | fixed | The evidence of both holds all that the page states, by the same helpers a leg uses, and says nothing of a cause where nothing fell short |
| V8 | fixed | A new unconfirmed thing, `determined_edition_not_checked`, said of the case as a whole, and `restsOn` lists the edition; the program says both |
| V9 | fixed | What rests on any held and unpublished finding waits, is given in `waiting`, is told to the owner (`waits_for_publication`) and is no fault to leave out |
| V10 | fixed | `last` and `kept` are `null` in everything told to a member who hasn't joined the project, the answer of `chooseCredit` included |
| V11 | fixed | A document shown genuine has its own words (`source.supported_by_genuine`): what shows it genuine is itself independent evidence |
| V12 | fixed | Tests of each of the four, and the checker checks a file with a determination, in its answer and in its program |
| V13 | fixed | Comment paragraphs that this branch lengthened are wrapped at 120; lines that stood over it before are left |

**Contract changes of these fixes**

| Package | Items | Used in the contracts of |
|---|---|---|
| `case-document` | `Evidence.determined` (optional), two `FixedWordKey`s; promises of `DeterminedOn`, `CaseDetermination`, `CaseOutcome`, `SentenceContradicted`, five document checks, two record checks | case-drafts, case-preparation, determinations, action, import, publication, checker |
| `case-checker` | `Unconfirmed` (one code), `RestsOnEdition` (a second form), `CheckerWordKey` (`rests_on.determined`, and the code's) | import, public-read |
| `case-preparation` | `Wanted` (`credit_asked`), `CaseNotice` (`waits_for_publication`), `Waiting`, `DeterminationsForCases.read` (`waiting`); promises of `CreditShown`, `askForCredits`, `chooseCredit` | case-signing |
| `case-signing` | words of `ToSign` | none |

**Owed because of them.** `slice/determinations`: refuse a cause where no norm is found noncompliant, or a case that states one can't be prepared; give `waiting`. Whoever writes the checker's words: the two new keys. `slice/import`: decide whether accepting a finding must state `determined_edition_not_checked`; its `Caveat` takes only a leg's, which still holds, since no finding rests on a determination.

**Tests of the fixes.** case-document 204, case-checker 120, all passing; every package that uses a changed contract type-checks; Biome clean. basis and publication changed in comments alone and were not run again.

## Landing (23 December 2026)
`main` was already in and had not moved. The whole tree type-checks. No test was run again: nothing changed since they last ran but types and words, and `ci` runs the rest.

**Done here for `slice/determinations`,** whose contract alone exists. `determine` and `supersede` refuse a cause where no norm is found noncompliant (`CauseOfNoBreach`), since a case that states one can't be prepared. The comment on `outcomesPublished` now says that `slice/case-preparation` calls it. `slice/case-document` and `slice/case-preparation` don't use either; The four packages that import it (action, escalation, filings, plans) type-check. Filling `registerDeterminations` stays owed: it is that package's code.

**Credit, against items 368 and 371.** They agree with this unit: by name is by handle; a later edition keeps the level the last published one showed for the very same observation or word for a document, the member is asked again, it stands until they change it, and nothing else is kept. Two things here are not in item 371, and are in the text below as (a) and (b).

**Notices.** The 27 listed above, each read, and one more: `nfredkret` (`public-read`, on `kernel/ops.RunSubject`), which asks nothing, since the package names no run's subject.

**Read against Bob's rulings since.** The discussion session read the text below on 23 December and corrected (a) to (d) and (i). Where the sections above say otherwise, the text below governs: a handle never changes (DEC-197), so only a cover can; and an archive is asked unless the team or the member turned that off, so few web pages will lack one for that reason. The two wordings recommended under Questions are folded, the second corrected.

## Text for harvest map §6
The text ending `s-case-form-port.md`, whole, and after it:

> **Outcomes and determinations in a published case, and a kept level of credit** (23 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../engineering/slices/port/s-case-form2-port.md`, which holds every other point with its tradeoff). (a) *A case can't be prepared until each member whose level is kept from the last edition has been asked again; no answer is waited for, and one who has left the team counts as asked* (`9xr2xx`, item 371 (a)). *Tradeoff:* an owner must take one more step for each new edition. (b) *A member who hasn't joined the project is never told that a level of theirs is kept,* since that would tell them which case it is; the screen says to everyone asked that a level the last edition showed stands until they answer. It is kept under the cover or handle it was published under. *Tradeoff:* one who isn't told may answer needlessly, and one who has since changed their cover appears under the old one until they answer. (c) *A determination that rests on findings of the case goes with the next edition once those findings are published, and so does every outcome a member carried that still holds* (`c4q48b`). This is the session's own: no ruling says that an owner can't hold back a fresh determination. What rests on a finding only checked and held waits, and the owner is told so. *Tradeoff:* an owner leaves one out only by having it superseded or withdrawn, and it can come out an edition later than a member expects. (d) *An outcome is stated in the words it was carried in, with its day and what shows it* (the session's own); the figures, order, cause and size of harm behind it stay inside. *Tradeoff:* a reader learns the size of a harm only if the member wrote it. (e) *Nothing new is published to show a determination or an outcome* (`vby91z`): what shows it and isn't evidence of one of the case's findings is said to be not carried. *Tradeoff:* a reader can't check that part. (f) *A cause is refused where no norm was found noncompliant,* when the determination is made and when the case is checked. *Tradeoff:* why an act met a norm is said in a finding, not in the determination. (g) *A cure whose act came before the breach is refused; where the dates don't settle the order the page says that it isn't shown.* *Tradeoff:* a cure can be published whose order rests on the member's word. (h) *A fault in a determination or an outcome counts against every finding of the case,* as other faults of the case do. *Tradeoff:* sound findings read as not recreated. (i) *An archive that nobody asked for is acknowledged at signing, not asked for,* since asking tells it the address, and archiving is the choice of the team and of the member (K1888 (4), `2vvmf0`). *Tradeoff:* a page captured while archiving was turned off needs an owner's reason; the team's setting is on until an administrator turns it off. (j) *Each deleted edition of which anything was destroyed while a hold stood is told of by `slice/publication` itself* (`5qbxm3`). *Tradeoff:* one more table to keep. Folded as `mxjzg3`, `0pr841` and `2s39kf` reworded (`cv9c1fpfe`), then corrected with `83qa0p`, `dd0nv6` and `yevgcz` (`ckt2nwwhv`, `fold-372i.json`).
