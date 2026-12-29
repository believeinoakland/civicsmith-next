# What the form of a published case still lacked

22 December 2026, branch `claude/s-case-form`, with `main` merged in. The format, the grading method and the checks change in place as version 1, since no case has been published.

## What was done
1. **`slice/case-document`.** A withheld source says why, how they know (`knows`) and, of a document, what shows it to be genuine (`genuine`). A member's word says whether they know the source (`knowsSource`). The page says who vouches, or that nobody does, and which legs support the source, or that nothing does. A document nothing outside the team confirms says which owner relied on it, when and why (`selfAttested`). A file released from a hold says what was found and why it was released, naming nobody (T5). Another team's finding says whether it is shown to be theirs and what was not confirmed. A finding says whether it was concluded under the bias printed. `CheckFault.hour` says what tells the hour.
2. **`slice/basis` (367 (a)).** A withheld source's document loses a letter unless it is shown genuine; a D stays D and needs no support for that alone; an account is D on testimony, and by the fixes below on connection, named or not. All are marked "source withheld". Where no member the case names vouches, every letter counts only beside independent evidence, so a relied-on finding is refused. The method's words, the checks and the checker's specification say the same.
3. **By name is by handle.** In DEC-102 Bob answered "A" to a question that says "'by name' publishes the member's handle, never a legal name"; items 368 and 371 keep it. The comment on `Credit` said the opposite. The reader now refuses a name that is not in a handle's form, and `exportReviewCopy` takes a level and no name.
4. **A deletion with no court order** was already stated: `deletedBy.ground` is `unlawful_to_hold`, filled by `nextEdition`, on the page and tested. Nothing to add.
5. **`requiresDeletion`** passes over what an edition only says again of one before it that an order names whole. That stays withheld (V1).
6. **Feeds.** `lensMovedAfter` (`slice/bias`, built); `rowsMovedAfter` (`slice/registers`, contract only, as that package is).
7. **What may be opened** (`50fjkk`, items 57 and 371): questions; what was ruled out, cleared as a hunch, concluded or taken back, with why, by whom and when; or that something is withheld. A bare note has no form.

## Contract changes
| Package | Items | Users |
|---|---|---|
| `basis` | `LegFacts.sourceWithheld` is `WithheldAs` or null; `LegReading.sourceWithheld` | case-document; inquiry's contract (type-checks) |
| `case-document` | new: `HowTheyKnow`, `RelayedSource`, `ShownGenuine`, `ConcludedUnder`, `VouchedByDay`, `SelfAttested`, `ReleasedFromHold`, `HourToldBy`; changed: `UnnamedSource`, `AcceptedWork`, `ChainFinding`, `Material`, `OpenedThinking`, `CheckFault`, `Credit`; checks `withheld_source_unexplained`, `self_attested_undisclosed`, `acceptance_incomplete`; record checks `withheld_source_misstated`, `self_attested_misstated`; four record checks promise more | publication, public-read, checker; contracts of case-drafts, case-preparation, import |
| `case-drafts` | `CopyMaterial` (`knows` null until said); `exportReviewCopy` takes a level | case-preparation |
| `bias`, `registers` | the two feeds | case-preparation |
| `case-preparation` | two causes in `CHECK_VOIDS`, and `hour` left out of `FaultPlace`: nothing compiled without them, and item 368 had merged; at the landing `WANTED_AS`, `HourToldBy` and `HowTheyKnow`, as below | case-signing (type-checks) |

## Tests
Run once at the end, all passing: basis 73, case-document 185, bias 100, publication 84, public-read 80, case-checker 117, network 61 (its fixture changed); type-check and Biome clean. Added 15, and 4 that proved the old rule replaced (basis 2, case-document 2). The checker has no new test: its specification test is wider, and it grades by the changed code. No old test was ported: these rules are later than the old code, and its tests were not read.

## Notices met: to be closed with this pull request
- `basis`, all: `ntdpcemgn` `nwz0jxjz9` `n9bfm481g`. `case-document`, all: `nefgpkf8x` `nhh9tz6cm` `n1sk5cyrq` `n7jfj7awk`. `case-checker`, all: `n46rz4036` `nkjye5gh4` `nx6evjb8w`. `bias`, all: `nkvtrt7a8` `nbek6e76q` `nwg8hfjmx` `nkqfphggk`.
- `case-drafts`, all: `n2f6aa106` `ncmhy8qq5` `nrs7sz47r` `nd3an3e7g` `nja02c6pv` `nrgz5ztk4` `nhafdexb1` `n4j99fm08` `naq8kks3r` `n2qqyb6ga` `nyybt3vqf` `nzbfgwc2g`. `registers`, all: `nezpqdhe1` `njmyd6y32` `n2vajrr7z` (now cited) `nqs06fked` `n4b6r0pj7` `n83qjwj6c` `nfycarana`.
- `publication`, all: `n03fe7wxt` `n0btxygvv` `n9gt5gsrp` `napwhn9f6` `nezfkmx1t` `ngapsxbwd` `ngsccyb0q` `njnsdy7by` `ns0zf27za` `n0bxzfnkq` `n8qyvj3ne` `naxk7kx7p` `n359r0d7z` `nb599bsqd` `n4kjby42s`.
- `public-read`, all 33: those of merge `fc809a3eae5e` changed its code in that merge, and `n7epd1spz` `n9rm070ck` `ny71cgcz0` ask nothing its code lacks.
- `export`: `n32bbcs4q` `ncra30cpw` `n00xzxbb2` `nk6jsxy4z` `n9y8f46da` `nsfwywk7s`. **Left open:** `nwq9rm7f3` (`razm7v`) and `nzepajpa6` (`p454x5`), which need the code of `slice/registers`.

## Decisions, each with its tradeoff
- **With nobody who knows the source vouching, the material counts as the team's word,** as a tip does. *Tradeoff:* a genuine letter left at the door carries nothing alone.
- **An account is a D on connection and has no capture grade** (V5; it was built first as losing no letter). *Tradeoff:* an account that is a needed leg brings the finding's connection to D, so a member who doesn't want that puts it in a set of reasons, or leaves the finding without it.
- **Support is worked out from the legs, not stated.** So `independentOf` is filled for a withheld source's legs too. *Tradeoff:* evidence that is no leg of the same finding isn't told.
- **"Self-attested only" means neither a timestamp nor an archive's copy,** and saying it beside either is a fault. *Tradeoff:* where a timestamp holds and an archive's copy failed, the acknowledgment isn't in the case.
- **A release from a hold gives no date,** which could tell the hour.
- **`lensMovedAfter` tells each revision and each move,** an offered one too, since a case prints the state of what is pinned. *Tradeoff:* its reader narrows by set.

## `sayHowTheyKnow` and `how_they_know`, read as if new
Both stand in `slice/case-preparation`. What the reading found was small and settled, so it was changed there at the landing:
1. The comment on `CaseWant` now lists how a withheld source knows among what the owners alone are told, since it tells that the material came from somebody unnamed.
2. `WANTED_AS` maps it to `withheld_source_unexplained`, by its type. `HowTheyKnow` and `HourToldBy` are `slice/case-document`'s, and this package's own copies are gone; `CaseFault` says what is to be done of each thing that tells the hour, the two new ones (`instant`, `order`) included.
3. Nothing asks a member whether they know the source, nor records what shows a document genuine (below). The act otherwise does what `c9t9tb` asks.

## Owed by others
- **`intake/sources`:** record, and give by `attributionOf`, which member knows the source and what shows a document genuine. Recommended there, since it already keeps why a name is withheld. Its `WithheldReason` keeps back whether the team knows who they are; `c9t9tb` is Bob's and later, so a case now says it.
- **`slice/case-preparation`:** fill all of the above; a want for a member who hasn't said whether they know the source; read both feeds; map `DebtStands` (`none`, `settled` to `in_force`; `open` to `another`; else `undetermined`) and `Caveat` (`publisher_not_shown` to `shownTheirs`, the rest in words).
- **`intake/fetch`:** `day_end` as a kind of its own among attestations, and the call that owes one to a document that has none.
- **`slice/export`:** `listExported`, with the code of `slice/registers`.

## Questions
None for Bob. Technical, recommendation followed: `mxjzg3` speaks of a Grade B. *Recommended and built:* the acknowledgment is asked of any document a relied-on finding rests on, as `slice/case-preparation` has it. A document's own grade is now stated (V9).

## Fixes
After the blind check (`s-case-form-verify.md`): 15 fixed, none rejected. Each has a test that fails without it, but for V8 and V14, which are promises in words.

| | | |
|---|---|---|
| V1 | fixed | An order naming a field, a document or a finding's text is a ground wherever its words stand, in `previous` too. Only one naming the whole edition, or the whole of its text, still leaves the next edition out. The old case held the fault in place and now asserts the opposite for a field. |
| V2 | fixed | Evidence supports a source only where it bears on the claim the same way as the source's own leg. |
| V3 | fixed | A time of day alone is found in how the source knows, why a name is withheld, why the author is undetermined, the self-attested reason and a release's reasons, unless they name another day. |
| V4 | fixed | A timestamp is said to show that the copy existed by then and nothing of how it was obtained; an archive's copy is said apart; "self-attested only" says what is lacking. |
| V5 | fixed | In the grading method: an account has no capture grade, and its connection is a D (`4c74gj`: a person's word alone), named or not. `LoweredBy` says so. |
| V6 | fixed | Both words now say the rule in force. |
| V7 | fixed | Rule 6, `credit.cover`, the comment on `speakersOf`, and the specification on what `name` is at `cover`. |
| V8 | fixed | A cover is free text an administrator gave, up to 120 characters, so no form can be asked of it. `Credit` now says that, and `person_without_basis` holds a credit to the member's choice, cover and handle. |
| V9 | fixed | `Material.captureGrade`, on every page a document is told of, one lower and marked for a withheld source's. `capture_grade_differs` holds a leg's bound to it. |
| V10 | fixed | The mark goes up: `AxisReading.sourceWithheld`, and `FrozenStrength` states it with each letter, so a finding's grade, a leg on it and another edition's stated strength all carry it. |
| V11 | fixed | Blank reasons, engine or name in a release are `custody_incomplete`; blank words, reason or name in opened thinking are `metadata_missing`. The release line itself says that a check held the file. |
| V12 | fixed | `selfAttested` on a document no relied-on finding rests on is a fault. |
| V13 | fixed | An archived copy that no archive's attestation names is `custody_incomplete`. |
| V14 | fixed | `ShownGenuine`, `withheld_source_misstated` and the specification say that no check judges independence and only a reader can. |
| V15 | fixed | The sentence is whole again. |

### Contract changes of the fixes
| Package | Item | Reason | Contracts that use it |
|---|---|---|---|
| `basis` | `FrozenStrength`'s graded form gains `sourceWithheld` | V10 | case-document, case-checker, projects, inquiry, public-read, publication, case-preparation, understanding |
| `basis` | `AxisReading.sourceWithheld`; `LoweredBy` gains `account` | V10, V5 | inquiry (`LoweredBy`) |
| `case-document` | `Material.captureGrade`; check `capture_grade_differs` | V9 | case-drafts, case-preparation, publication, public-read, case-checker |
| `case-document` | `FixedWordKey`: `capture.grade`, `capture.co_attested_timestamp` and `_archive` for `capture.co_attested`; `label.lowered_as_account` | V4, V5, V9 | none |
| `case-document` | promises widened, no type changed: `custody_incomplete`, `self_attested_undisclosed`, `metadata_missing`, `hour_told`, `person_without_basis`, `Credit`, `ShownGenuine` | V3, V8, V11 to V14 | case-preparation |
| `publication`, `public-read` | words only: `DeletionGround`; `StrengthShown` | V1, V10 | none |

Type-checked with them: inquiry, projects, understanding, case-drafts, case-preparation, import, export.

### Owed by others, by the fixes
- **`slice/case-preparation`:** fill `captureGrade` from the record and `selfAttested` only for what a relied-on finding rests on; fill `archivedCopy` only with an attested address; judge credits under `person_without_basis`; add to `OnlyAReader` what is said to show a withheld source's document genuine.
- **`slice/inquiry`:** its strength as shown says nothing yet of `sourceWithheld` on an axis. Inside the team no source is withheld, so nothing is lost until a case is prepared.
- **The screens:** wherever a published letter is shown, "source withheld" beside it where `sourceWithheld` is true.

## Landing (22 December 2026)
`main` was merged in. One conflict, the imports of `slice/publication`'s `judge.ts`: both sides' are kept. A signing may now be stated by its day alone (pull request 245), which `slice/publication` judges by days. The whole tree type-checks. `slice/publication`, the one package with tests that both sides changed, was run: 86 pass. Nothing else was run again; `ci` runs the rest.

**Credit, against items 368 and 371.** This unit's words agree: by name is by handle, never typed and never a legal name. It says nothing of a level being carried to a later edition. `slice/case-preparation`'s contract still says that every edition asks afresh (`CreditShown`, `creditAsked`, `chooseCredit`, the want `credit`), which item 371 corrected for the very same observation: its notice `nedac037f` on `9xr2xx` stays open for whoever builds it.

**Notices.** Those listed above are closed with this pull request, each read first, but three. `nwq9rm7f3` and `nzepajpa6` wait as said. `nezfkmx1t` (`slice/publication` on `kernel/store.expunge`) gained a promise when pull request 246 merged: each package that removes under a hold tells it by a feed of its own. `slice/bias` and `slice/export` expunge nothing, but `slice/publication` does when an edition is deleted, and has no such feed. **Owed by `slice/publication`:** answer what it removed under a hold, for `registerRemovedUnderHold` of `slice/action` (`5qbxm3`). Notices raised after the branch was written, on `kernel/ops`, `intake/fetch` and `fz5105`, are not this unit's and stay open.

Nothing here is Bob's to answer.

**Read against Bob's rulings since.** The discussion session read the text below and changed (a) and (d), and reworded (c), (e), (h) and (i); `s-case-form2-port.md` lists the six points and carries them out in the code. Where the sections above say otherwise, the text below governs. It read the text again on 23 December, and the exemption of a genuine document in (a) is now marked as a session's reading; the canon is reworded to match.

## Text for harvest map §6
> **The form of a published case, settled before any is signed** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../engineering/slices/port/s-case-form-port.md`, which holds every other point with its tradeoff). It carries out item 367 (a). The format, the grading method and the checks change in place as version 1, since no case has been published. (a) *Where no member the case names vouches for a withheld source, a spoken account, and a document not shown to be genuine, count as the team's word,* as a tip does (`c9t9tb`, `dd0nv6`; a session's reading, since DEC-119 (2) and (3) turn on the attesting member being anonymous). *Where that document is shown independently to be genuine, what shows it so is the independent evidence, and the case states it,* so it carries a finding (`2s39kf`, `83qa0p`, `dd0nv6`). This too is a session's reading and not Bob's words: it keeps the independent evidence he confirmed in DEC-119 (3), and item 367 (a) has such a document not "marked down for who handed it over". *Tradeoff:* a letter left at the door that nothing shows to be genuine carries nothing alone; and for a genuine one a reader has nobody's word on who gave it, only what shows it genuine, which no check can judge. (b) *An account is a D on connection and has no capture grade, named or not* (`qbvmsv`, `4c74gj`). *Tradeoff:* an account that is a needed leg brings its finding's connection to D, so it is put in a set of reasons or left out. (c) *What supports a withheld source is worked out from the finding's legs, never stated by the team* (`c9t9tb`). With none, the page says that nothing independent supports the source in the findings that rest on it, and not that nothing does. *Tradeoff:* evidence that is no leg of the same finding isn't told. (d) *A document is "self-attested only" where it lacks either a timestamp or an archive's copy, and the case then says which, and who relied on it, when and why; one that came from no address, such as a file handed over, is asked for a timestamp alone; this is asked of any document a relied-on finding rests on, whatever its grade* (`mxjzg3`; Bob's DEC-81 (1) and (3), 29 September 2026, by which co-attestation is both). It corrects item 368 (2) (e), which asked it only where nobody outside confirmed the document. *Tradeoff:* more acknowledgments: a Grade B is all the entry speaks of, and many sites take no archive. (e) *A file released from a scan hold says the day it was released, what was found and why it was released, naming nobody* (`f37tfh`). *Tradeoff:* the hour isn't given for any document, though it could tell something only of an unnamed source's (`tk2hrm`). (f) *The mark "source withheld" goes with the letter wherever it is stated:* a document's, a leg's, a finding's, and another edition's (`0ntazy`). *Tradeoff:* a longer page, against a letter that looks like a named source's. (g) *Whether what is said to show a document genuine is independent, no check judges; only a reader can.* *Tradeoff:* it rests on the team's word, in the open. (h) *A cover is never a legal name (`c8qt8r`), but it is whatever words an administrator gave, or the member chose as they joined (DEC-133), so no form is asked of it, and the member is told so where they choose how they are credited; a name that is not a handle's form is refused* (`31kwke`). *Tradeoff:* a legal name given as a cover is stopped by nobody but its member. (i) *An order to delete that names a field, a document or a finding's text is a ground for deleting every edition that carries those words, a later one that repeats them included; one that names a whole edition is no ground against the next, where what it repeats is withheld* (`t5w5rx`, `mtb4xp`). It narrows item 366 (e), by which a later edition that only repeats a deleted one's words is withheld and not deleted: that holds where the order names the edition, and not where it names particular words, as Bob's words in item 351 (a) have it. *Tradeoff:* a later edition may have to be deleted for what it only repeats, against ordered words that stay in public. Folded as `mxjzg3`, `0pr841` and `2s39kf` reworded (`cv9c1fpfe`), then corrected with `83qa0p`, `dd0nv6` and `yevgcz` (`ckt2nwwhv`, `fold-372i.json`).
