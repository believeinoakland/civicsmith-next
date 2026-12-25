# MAP-CHANGES question 4, part b: five modules placed after the beta

Checks the recommendations in `docs/harvest/MAP-CHANGES.md` L187-191. Old-tree paths are in `neobobkrause/civicsmith-copy` (read-only). Old imports come from `build/modules.json` `uses` and the source. Many old importers are aggregators the new map does not carry (`store-assembly`, `plane`, `answer-envelope`, `control-plane`, `store-door`), so those imports alone decide nothing.

## `provenance-routes` (1,233): after the beta holds, with a condition
- Purpose: old `build/requirements/provenance-routes.md` L37-39. It does two things. It reconstructs a document's chain of hops "only from fields the record already holds", which is a repair for records made before chains were written (R1, R2 L46-50). It also records the route marker, a member's assessment of whether a bundle's route can be shown (R4, R5 L55-56). Status L3: in force, every requirement met (K1230).
- Old `retrieval` imports `routeFinding` only to show that marker on rows (`bio-plane/src/retrieval/index.mjs` L29, L1259-1278). In the new map `retrieval` is REBUILD as "an index fed by what packages publish" (`HARVEST-MAP.md` L659). That reverses the dependency: provenance-routes can publish its marker into find when it arrives.
- The chain rules the beta needs are spec 02 rules 28-34 (`02-intake-capture-and-provenance.md` L113-120: the system builds the chain, and publication is refused without one). They sit with `provenance` in wave 1 (`HARVEST-MAP.md` L619), not here. No spec 13 rule reads the route marker (grep "route" in spec 13 finds none). Spec 09 names it only in a correction row (L365, rule 77, a count limit on reading the marker).
- Verdict: **right, after the beta.** The condition: find's contract treats the marker as a field a later package publishes, and `provenance`'s contract alone meets spec 02 rules 28-34. The new copy has no legacy rows, so reconstruction has nothing to repair (inferred).

## `image-cover` (1,348): the recommendation is wrong; it belongs in wave 6
- Purpose (old req L7-9): it covers the marked areas of a photo "so a published case can carry a copy with faces and number plates obscured". It also strips image metadata for `doc-clean`. It is pure, at layer 1, and uses only codecs and limits (`modules.json`).
- Spec 13 rule 67 (`13-publication-and-import.md` L192) says a photo a case relies on is carried only as a covered copy, and every published photo travels without its camera details. These are Bob's later rulings: DEC-180 (K2108), K2248, K2315, of 8 October. They narrow "whole and unredacted" (L453, L555). That supersedes spec 17b rule 105 (L249) by recency. The recommendation's premise, that spec 13 has a case carry whole documents, is the superseded reading.
- Importers: `case-carriage` uses `coverAreas` (`case-carriage/index.mjs` L66). The map places it in wave 6, folded into publication (`HARVEST-MAP.md` L707). `case-disclosures` (wave 6, L719) also uses it. `doc-clean` uses `stripMetadata` (`doc-clean/images.mjs` L6), and question 4 itself recommends `doc-clean` for wave C.
- Verdict: **wrong.** Place it before the beta, in wave 6 with publication and LIFT as the map already marks it (L595). The cost is small. Fix the map row's wave "later".

## `publish-schedule` (682): after the beta holds
- Purpose (old req L21-33) is publishing a signed edition at a set time (DEC-147). DEC-147 is a UX design decision whose folding Bob approved: "Yes, fold DEC-147 to DEC-150 into T34." (`build/rulings.md` K1784). Status L3: DRAFT for BOB, 9 October, every requirement not yet met.
- Spec 13 rule 61 (L183) says a signed edition *may* be set to publish at a set time. The feature is optional, not one the beta list names (`HARVEST-MAP.md` §6 items 15, 24, 34, 35). Rule 75a and §6 item 69 hold "a scheduled one included" only where scheduling exists.
- Its importers are `ratification` and `case-authoring` (`ratification/index.mjs` L64, L837, L914), both REBUILD as minimal in wave 6 (L716, L722). The rebuild can leave the hook out.
- Verdict: **right.** The `scheduler` (wave 1) contract should leave room for its wake (spec 14 L202).

## `network-notices` (1,408): after the beta holds, but one cost needs Bob's answer
- Purpose (old req L9-13): signed "working on" notices, an activity level computed by the copy, and weekly sealed timestamps. Status L3: in force, every requirement met (K1835). Spec 13 rules 148-156 (L304-313) specify it. Bob's beta list does not name it, and spec 10 L312 records that its after-the-beta placement was the map's, not Bob's.
- Importers: `ratification` opens the seals after a case commit (`ratification/index.mjs` L40, L63), and `case-authoring` (L98). Neither needs it for the minimal wave-6 ceremony.
- The cost: R14 (old req L106) seals each week's member acts "for every project that is not `closed`, whether or not the project has a notice". The seals carry independent timestamps, so weeks worked during the beta can never be sealed later. Rule 153's proof of activity then starts only when the module arrives (inferred).
- Verdict: **right**, provided Bob accepts that beta-period work goes unsealed. The other choice is to carry only the weekly seal (R14) into wave C.

## `translations` (1,027): after the beta holds
- Purpose (old req L9-11): team translations, grants, the assistant's drafts, undo, and "looks wrong" marks. Status L3: a draft from T50 and fix round 10, merged K5225.
- Spec 12 rules 142-150 (L311-321): rule 142 (words kept in one place with stable keys) and rule 144 (fixed-term notes) belong to `edge/words` in wave 1. Rule 143 (English where no translation exists) holds trivially when English is the only language. Spec 12 L445 already records team translations as deferred to after the beta. Bob's beta list has no translation item.
- Old importers are aggregators, plus `instance-setup`, `interface-shell` and `screens-settings`. None of them is a reason to place it earlier.
- Verdict: **right**, provided `edge/words` keeps stable keys and the term notes from wave 1. Translating a published case is a gap either way (spec 12 L426).

## Inferred, not read
- I read only the requirements' Purpose and status lines plus the grepped rules, not the requirements whole.
- That the new copy has no legacy chains for provenance-routes to repair.
- That the minimal wave-6 `ratification` and `case-authoring` can leave out the schedule and notices hooks.
- That seals cannot be made after the fact, based on R14's independent timestamps.
- That nothing in Action or import reads the route marker (I grepped specs 09, 13 and 02 only, not 16).
