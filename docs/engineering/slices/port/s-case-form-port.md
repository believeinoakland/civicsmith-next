# What the form of a published case still lacked

22 December 2026, branch `claude/s-case-form`, with `main` merged in. The format, the grading method and the checks change in place as version 1, since no case has been published.

## What was done
1. **`slice/case-document`.** A withheld source says why, how they know (`knows`) and, of a document, what shows it to be genuine (`genuine`). A member's word says whether they know the source (`knowsSource`). The page says who vouches, or that nobody does, and which legs support the source, or that nothing does. A document nothing outside the team confirms says which owner relied on it, when and why (`selfAttested`). A file released from a hold says what was found and why it was released, naming nobody (T5). Another team's finding says whether it is shown to be theirs and what was not confirmed. A finding says whether it was concluded under the bias printed. `CheckFault.hour` says what tells the hour.
2. **`slice/basis` (367 (a)).** A withheld source's document loses a letter unless it is shown genuine; a D stays D and needs no support for that alone; an account is D on testimony, named or not. All are marked "source withheld". Where no member the case names vouches, every letter counts only beside independent evidence, so a relied-on finding is refused. The method's words, the checks and the checker's specification say the same.
3. **By name is by handle.** In DEC-102 Bob answered "A" to a question that says "'by name' publishes the member's handle, never a legal name"; items 368 and 371 keep it. The comment on `Credit` said the opposite. The reader now refuses a name that is not in a handle's form, and `exportReviewCopy` takes a level and no name.
4. **A deletion with no court order** was already stated: `deletedBy.ground` is `unlawful_to_hold`, filled by `nextEdition`, on the page and tested. Nothing to add.
5. **`requiresDeletion`** passes over what an edition only says again of the one before it. That stays withheld.
6. **Feeds.** `lensMovedAfter` (`slice/bias`, built); `rowsMovedAfter` (`slice/registers`, contract only, as that package is).
7. **What may be opened** (`50fjkk`, items 57 and 371): questions; what was ruled out, cleared as a hunch, concluded or taken back, with why, by whom and when; or that something is withheld. A bare note has no form.

## Contract changes
| Package | Items | Users |
|---|---|---|
| `basis` | `LegFacts.sourceWithheld` is `WithheldAs` or null; `LegReading.sourceWithheld` | case-document; inquiry's contract (type-checks) |
| `case-document` | new: `HowTheyKnow`, `RelayedSource`, `ShownGenuine`, `ConcludedUnder`, `VouchedByDay`, `SelfAttested`, `ReleasedFromHold`, `HourToldBy`; changed: `UnnamedSource`, `AcceptedWork`, `ChainFinding`, `Material`, `OpenedThinking`, `CheckFault`, `Credit`; checks `withheld_source_unexplained`, `self_attested_undisclosed`, `acceptance_incomplete`; record checks `withheld_source_misstated`, `self_attested_misstated`; four record checks promise more | publication, public-read, checker; contracts of case-drafts, case-preparation, import |
| `case-drafts` | `CopyMaterial` (`knows` null until said); `exportReviewCopy` takes a level | case-preparation |
| `bias`, `registers` | the two feeds | case-preparation |
| `case-preparation` | two causes in `CHECK_VOIDS`, and `hour` left out of `FaultPlace`: nothing compiled without them, and item 368 had merged | none |

## Tests
Run once at the end, all passing: basis 73, case-document 185, bias 100, publication 84, public-read 80, case-checker 117, network 61 (its fixture changed); type-check and Biome clean. Added 15, and 4 that proved the old rule replaced (basis 2, case-document 2). The checker has no new test: its specification test is wider, and it grades by the changed code. The old tests were read for DEC-102 alone; the old code has none of the rest.

## Notices met: to be closed with this pull request
- `basis`, all: `ntdpcemgn` `nwz0jxjz9` `n9bfm481g`. `case-document`, all: `nefgpkf8x` `nhh9tz6cm` `n1sk5cyrq` `n7jfj7awk`. `case-checker`, all: `n46rz4036` `nkjye5gh4` `nx6evjb8w`. `bias`, all: `nkvtrt7a8` `nbek6e76q` `nwg8hfjmx` `nkqfphggk`.
- `case-drafts`, all: `n2f6aa106` `ncmhy8qq5` `nrs7sz47r` `nd3an3e7g` `nja02c6pv` `nrgz5ztk4` `nhafdexb1` `n4j99fm08` `naq8kks3r` `n2qqyb6ga` `nyybt3vqf` `nzbfgwc2g`. `registers`, all: `nezpqdhe1` `njmyd6y32` `n2vajrr7z` (now cited) `nqs06fked` `n4b6r0pj7` `n83qjwj6c` `nfycarana`.
- `publication`, all: `n03fe7wxt` `n0btxygvv` `n9gt5gsrp` `napwhn9f6` `nezfkmx1t` `ngapsxbwd` `ngsccyb0q` `njnsdy7by` `ns0zf27za` `n0bxzfnkq` `n8qyvj3ne` `naxk7kx7p` `n359r0d7z` `nb599bsqd` `n4kjby42s`.
- `public-read`, all 33: those of merge `fc809a3eae5e` changed its code in that merge, and `n7epd1spz` `n9rm070ck` `ny71cgcz0` ask nothing its code lacks.
- `export`: `n32bbcs4q` `ncra30cpw` `n00xzxbb2` `nk6jsxy4z` `n9y8f46da` `nsfwywk7s`. **Left open:** `nwq9rm7f3` (`razm7v`) and `nzepajpa6` (`p454x5`), which need the code of `slice/registers`.

## Decisions, each with its tradeoff
- **With nobody who knows the source vouching, the material counts as the team's word,** as a tip does. *Tradeoff:* a genuine letter left at the door carries nothing alone.
- **An account loses no letter on connection either.** *Tradeoff:* the mark alone sets it apart.
- **Support is worked out from the legs, not stated.** So `independentOf` is filled for a withheld source's legs too. *Tradeoff:* evidence that is no leg of the same finding isn't told.
- **"Self-attested only" means neither a timestamp nor an archive's copy,** and saying it beside either is a fault. *Tradeoff:* where a timestamp holds and an archive's copy failed, the acknowledgment isn't in the case.
- **A release from a hold gives no date,** which could tell the hour.
- **`lensMovedAfter` tells each revision and each move,** an offered one too, since a case prints the state of what is pinned. *Tradeoff:* its reader narrows by set.

## `sayHowTheyKnow` and `how_they_know`, read as if new
Both stand in `slice/case-preparation`, not in `slice/case-drafts`, so they are for the coordinator:
1. The comment on `CaseWant` doesn't list `how_they_know` among what the owners alone are told. It should: it tells that the material came from somebody unnamed.
2. `NotInTheCase` should be the answer for material the owner may not see; the refusal as written would tell that it is there.
3. `WANTED_AS` should map it to `withheld_source_unexplained`. `HowTheyKnow` and `HourToldBy` are `slice/case-document`'s now, with two codes more (`instant`, `order`).
4. Nothing asks a member whether they know the source, nor records what shows a document genuine. The act otherwise does what `c9t9tb` asks.

## Owed by others
- **`intake/sources`:** record, and give by `attributionOf`, which member knows the source and what shows a document genuine. Recommended there, since it already keeps why a name is withheld. Its `WithheldReason` keeps back whether the team knows who they are; `c9t9tb` is Bob's and later, so a case now says it.
- **`slice/case-preparation`:** fill all of the above; a want for a member who hasn't said whether they know the source; read both feeds; map `DebtStands` (`none`, `settled` to `in_force`; `open` to `another`; else `undetermined`) and `Caveat` (`publisher_not_shown` to `shownTheirs`, the rest in words).
- **`intake/fetch`:** `day_end` as a kind of its own among attestations, and the call that owes one to a document that has none.
- **`slice/export`:** `listExported`, with the code of `slice/registers`.

## Questions
None for Bob. Technical, recommendation followed: `mxjzg3` speaks of a Grade B, and a case doesn't say a document's grade apart from its legs. *Recommended and built:* asked of any document a relied-on finding rests on, as `slice/case-preparation` has it.
