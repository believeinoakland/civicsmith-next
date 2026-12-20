# The architecture gap: four canon groups no package implements

Written 20 December 2026, read-only, for Bob. Population wave 5 left four groups with no `implements` link: Meaning › Themes (`714f6d`), Machine-proposed readings and connections (`kw4ngg`), Audit (`we5tkh`) and Members' ties (`pm1rn5`) (`../canon-index/population/reports/WAVE-5.md` line 25). The open entry `qwpc7p` is related. Everything below is a recommendation. Bob's words are quoted only from where they are recorded, and the harvest map's own text and `SPLIT-DESIGN.md` are treated as proposals unless a §6 item adopts them. **Inference** marks what I concluded rather than read.

**Ruled 20 December 2026** (harvest map §6 items 195-198): Bob adopted all four placements, the first three as recommended. For members' ties he answered in his own words: members are treated like anyone else as subjects, and their declared ties are stored as ordinary ties in `substrate/organisations`, on their handle. These are applied in the canon by change `ch74mca2z`. `qwpc7p` is settled by the same answer. (Numbered 195-198 because another session recorded item 194 first; the canon change's notes say 194-197.)

One finding covers all four. The map's §4 rows name old modules by a one-line note, and wave 5 linked packages from those notes. Three of the four groups were built in the old code inside modules that the map does place. The notes just do not mention them. So most of the gap comes from the notes, not from a missing design.

## 1. Meaning › Themes (`714f6d`)

**Canon.** The group is settled. A theme is declared by a member with its test (`gq7zq1`), never by a machine, and never anonymously (`xwvn6w`). Every reading of a theme shows the declarer's handle (`8989en`, §6 item 107). Placing material in a theme is an attributed member's act, graded as any connection is (`k29zr9`). A machine's proposed placement is a hunch, not membership (`zkyqpz`). A theme is never the basis of a claim, and the attempt is refused by name (`2swc10`, `gy0ky6`). A theme is not an entity (`qqtdmh`). Use case `trn60a`. Source: spec 06, "How it works: Themes".

**Old code.** Themes live in `connections`: `bio-plane/src/connections/themes.mjs` (321 lines) holds the class, and `schema.mjs:215-274` holds the tables `themes`, `theme_placements` and `theme_placement_acts`. The requirements are `build/requirements/connections.md` R39-R48 (lines 69-77). The Purpose line (line 11) reads "**Themes** (Framework §8.4): a connection through an idea… never the basis of a claim". The size note (line 5) puts themes at 528 lines, about 350 of them code. The map's §4 row is `connections`: 3,081 source lines, RESHAPE, wave 4, target `substrate/ties` (HARVEST-MAP.md line 664). Its note says only "Member-recorded connections between records". Spec 06's "In the new architecture" (line 296) already says: "Themes live in the old `connections` module; the map does not place them separately."

**One difference to carry.** The old code grades a machine's hunch `C` and a membership `D` (`connections.md` R40, R41; `themes.mjs` header). The canon now holds a hunch ungraded (`zkyqpz`; §6 item 110, "A hunch carries no grade"). A RESHAPE has to change that.

**Fit.** `substrate/ties` (`gsxg34`) already owns connections and their grade (`1ya74y`, `yths0w`). The case for placing themes there:
- A placement is "graded as any connection is" (`k29zr9`), so it uses ties' grade.
- A theme is team-wide. In the old code it is "not existence-private", and placements are gated per document (`themes.mjs` header). That matches the meaning scope where spec 06 puts connections ("Storage scope: meaning… team-wide"). The scope is `SPLIT-DESIGN.md`'s proposal. §6 item 22 ("The record is as global as it can be") is Bob's.

Two constraints shape the contract:
- (a) **Declaring and placing are authored acts.** By §6 item 83, `kernel/work` "routes only work a package asks for, which returns a proposal", and an authored act is never routed. Only "propose a placement" is routable, and the receiving op stores it as a hunch.
- (b) **Refusal "by name" at every leg.** Each leg grammar must recognize a theme reference. That needs a theme id type in `kernel/grammar`, or a predicate that ties publishes. Inquiry and publication would read it, and the kernel gate would never import ties (§2 "Tiers", HARVEST-MAP.md lines 196-198).

**Alternatives.**
- (i) `slice/understanding` or `slice/bias`, beside the member's declared lens (§2's "Experience" row, line 173). Cost: a slice's tables lean toward project scope, while themes are team-wide. Placements would also need their own copy of connection grading.
- (ii) A new `slice/themes`. Cost: one more package for about 350 lines of code. This is **inference**; I found nothing ruling it out.

**Recommendation.** Widen `substrate/ties`. It gains the three tables, the declare, place, propose, withdraw and read ops, and a published `isThemeRef` read for the leg grammars. `substrate/traverse` and `slice/find` read themes through that published read. Confidence: high.

**Beta.** `sv77hc` does not name themes. They come with `connections` in wave 4, before inquiry, so carrying them costs little. **Inference:** themes belong before the beta because the old product built and showed them (spec 06 line 307: "themes, in the system and on a member screen"), but no named beta feature depends on them.

## 2. Machine-proposed readings and connections (`kw4ngg`)

**Canon.** This group holds four different things:
- A proposed reading carries an AI step, and its grade is computed (B or C, never A) and never offered by the caller (`ex1kd2`, provisional).
- A proposed reading is labeled as machine work and held apart, so that it never counts as extraction coverage (`hptb16`, provisional).
- An agenda item's membership in a file, derived from positional text, is labeled machine work and graded as inferred (`ypddrk`).
- An explicit link or textual reference is an earned connection of grade A or B, not a hunch (`fdx1z9`).

The group points to `f5jk3n` and Hunches (`dnrjc0`). Use case `bbzqh5`. Sources: spec 06 rules 71-74, the Content Framework §16 (lines 2128-2132), and `EXTRACTION-BREADTH-DESIGN.md` §4. That last one is "a draft of 14 September 2026, not reviewed by Bob" (`canon sources ex1kd2`), which is why the two rules above are provisional.

**Old code.** The work is spread over three modules:
- **Proposed readings.** The op is `run-productions` (`index.mjs:695`, `op=extractpropose`; table `proposed_readings`, `:845`; Purpose: "The EXTRACT role's production is a proposed reading… labelled machine work"). Its row: 2,239 lines, DEFER, assistant wave, `slice/assistant` (line 699). The chain and the grade ceiling are in `extraction` (`bio-plane/src/extractrun.mjs`, 429 lines; lines 51-60 give the reason for a separate table: writing a proposal into `readings` "would make the proposal count as coverage BY CONSTRUCTION"). Its row: RESHAPE, wave 3, `intake/acquisition` (line 653).
- **Agenda membership.** `connections` R49 (`connections.md` line 67) stores it as a system-asserted connection, re-derived on `extraction.onReading`. Target: `substrate/ties`.
- **Machine-proposed connections.** `f5jk3n` sits under `k45v2e`, which `kernel/work` (`y3drm9`) already implements.

**Constraints.**
- §6 item 83: "the op that receives a result decides whether it enters the record, as a labelled proposal."
- §6 item 19: "The machine may do the looking; the member does the concluding."
- `ex1kd2`: the grade is "never offered by the caller". So the package that owns readings and the text chain should compute the grade, not the assistant.
- `hptb16` is met by construction only if the proposals' table is not one that coverage reads (`extractrun.mjs:51-60`).

**Recommendation: split by entry, not by the group.**
- `ex1kd2` and `hptb16` go to `intake/acquisition` (`ptkff5`), widened. It gains a proposed-readings table of its own, apart from `readings`. It declares an "extract" kind of work with `kernel/work`, and it computes the grade through `found/text-chain`. The assistant does the run and returns the proposal.
- `ypddrk` and `fdx1z9` go to `substrate/ties`, which already implements Connections.
- `kw4ngg` itself gets `see` links rather than one owner.

**Alternative.** Keep the table in `slice/assistant`, as the old code did. Cost: the assistant would compute a grade about record data, and acquisition's readers would have to exclude that table by rule instead of by construction. Confidence: medium-high. `ptkff5` is itself provisional (§6 item 42, "leaning").

**Beta.** Yes. Spec 11 rule 6a (Bob, 27 October 2026) puts extracting in the beta behind its bar, "only when a member asks", and the assistant is in the beta (§6 item 24). Agenda membership comes with ties in wave 4.

## 3. Audit (`we5tkh`)

**Canon.** Two rules are settled:
- Why the team has something is always answerable from the record's own state (`w31zh2`).
- What the audit finds reaches members as a Noticed item, for example a register entry whose bytes cannot be found (`cne6jn`).

The rest is open: "the audit pass is not designed in any source" (`fhybxm`). `ftnt87` makes the audit one of only two places where a missing large file is caught: "a claim about bytes that exist nowhere can sit in the working record until publication or an audit."

**Old code.** The pass existed across modules:
- `record-core`: `auditPass` (requirements R18-R19, lines 99-104) and the registration seams `registerAuditCheck`, `registerAuditFinding` and `registerAuditContext` (R59, R68-R69; `index.mjs:1244-1272`), plus `op=audit` (R73).
- `provenance`: `registerAudit` (R8-R9, `index.mjs:1011`), which classifies register rows as `unbacked` or `mismatched`.
- Twelve modules register checks, among them `tasks`, `bias`, `monitoring`, `promotion` and `membership` (from a search for `registerAuditCheck`).
- `NOTIFICATIONS.md` line 264 lists "`op=audit` finding on the record".

Map rows: `record-core` goes to `kernel/store`, REDESIGN, wave 1 (line 625). `promotion` goes to `kernel/record` (line 630). `provenance` goes to `kernel/provenance` (line 637). No row mentions the audit. Spec 14's "In the new architecture" (line 292): "Audit: the map does not place it."

**Not to be confused** with §6 items 95 and 96. Those concern a build-conformance audit session ("an optional construct that runs at my direction"), which is unrelated.

**Fit.** The old pass re-ran the write gate's catalogue and the registered checks over stored bundles. In the target, the check gate with its registration seam is `kernel/record`'s (`3va2xz`). **Inference:** placing the pass there reuses one catalogue instead of exposing it. `kernel/provenance` would contribute the register check through the same seam. `kernel/scheduler` would set the pace. `ui/feed` would register a Noticed producer that reads the audit's published findings. That keeps imports pointing down (the edges tier may read the kernel; §2 "Edges"; item 113 names "Noticed").

**Alternatives.**
- (i) A new `slice/audit`. The kernel stays smaller, but `kernel/record` must expose its check catalogue as interface, which item 5 asks to be justified.
- (ii) `slice/operations` (`4ktzmr`). It is named for standing intake, a different purpose.

**Recommendation.** Widen `kernel/record` with an audit pass and its findings read. Add a register check from `kernel/provenance` and a Noticed producer in `ui/feed`. Raise `fhybxm` for design first. Confidence: medium, because the pass is undesigned.

**Beta.** **Inference:** yes, in a minimal form (the register check plus the gate's checks). Capture and publication are in the first spine. `ftnt87` relies on an audit, and `sv77hc` says the beta "also holds whatever those features rest on".

## 4. Members' ties (`pm1rn5`), with `qwpc7p`

**Canon.** All four rules are settled and rest on Bob's ruling K1490 (`build/rulings.md` line 1492, Bob: "C7: A."):
- Each member declares only their own ties (`0acjgk`, `yd7a3e`).
- A member's ties are seen by that member and by administrators, at their own narrowest visibility (`ttfbje`).
- A case concerning the tied entity discloses the tie at the attribution level the member chooses (`1ttscf`).
- Each publishing member attests that they have no undeclared tie, vendors in the money included (`ebenw9`).

**Old code.** The table and ops are in `people`:
- Table: `member_ties` (`schema.mjs:82-94`).
- Ops: `op=membertie`, `op=membertiewithdraw` and `op=memberties` (requirements R20, lines 46-47; `index.mjs:1437-1480`).
- `tiesConcerning` (`:1476`) is read by `case-disclosures`, whose `tieAttestationJudged` is at `index.mjs:1033`.
- The attestation is part of the signing act in `case-authoring` (`index.mjs:213-215`, `:811`; K3041 "joins the signing act").
- The export class is `never` (K1510, K1632).

Map rows: `people` goes to `substrate/organisations`, RESHAPE, S2 (line 672). `case-disclosures` and `case-authoring` go to `slice/publication` (lines 737, 740). Spec 17b's "In the new architecture" (line 367) already lists "members' ties" under `substrate/organisations`, as the spec writer's reading of the map.

**Why the canon showed a gap.** The canon files the group under the Ties dimension. `gsxg34` implements the whole `fm5fgr` (Ties), and `4c80v3` implements `9frqtq` (Lines) inside it. So `pm1rn5` is nominally covered by `substrate/ties` while the evidence points to organisations, and wave 5 flagged it.

**`qwpc7p`.** `f85s4t` (settled) gives "Posts, careers, memberships, education, credentials, interests, ties" to **Lines**, and `4c80v3` implements Lines. The map says "people's ties are held in `lines` today" (line 213). **Inference:** that answers `qwpc7p` as `substrate/organisations`. `substrate/ties` keeps connections between records and ties by shared identifiers. Note that `qwpc7p` concerns the ties of the people the record is about. Members' ties are a different thing: a member's declaration with no citation and no grade.

**Recommendation.** Widen `substrate/organisations` with `member_ties` and its three ops, plus a `tiesConcerning(entities)` read that only `slice/publication` uses for disclosure and attestation. Sight comes from `kernel/authority` (`220rgy`). Narrow `gsxg34`'s link from `fm5fgr` to the entries it owns.

**Alternatives.**
- (i) `substrate/ties`, following the canon's tree. Cost: ties would gain a second, ungraded kind of record unlike its own, and would need the entity reads that organisations already makes.
- (ii) `slice/bias`, which is the declared-lens and disclosure family. Cost: a tie names an entity, and spec 17b and the old code put it with people.
- (iii) `kernel/authority`. Refused by the tier rule: validating an entity would import upward.

The dimension contract ("cites content… with a grade") does not fit an uncited declaration. **Inference:** the contract needs a stated exception for it, whichever package holds it. Confidence: medium-high.

**Beta.** Yes. Publication is in the first spine, and the attestation is inside its signing act (K1490, K3041).

## Summary

| Group | Recommended home | New or widened | Before or after the beta | Confidence |
|---|---|---|---|---|
| Themes `714f6d` | `substrate/ties` (from old `connections`), plus a theme-reference read for the leg grammars | Widened | Before (wave 4, with connections); no beta feature names it | High |
| Machine-proposed `kw4ngg` | Split: proposed readings in `intake/acquisition`; agenda membership and explicit links in `substrate/ties`; `f5jk3n` already in `kernel/work` | Widened (two packages) | Before (spec 11 rule 6a: extracting when a member asks) | Medium-high |
| Audit `we5tkh` | `kernel/record` pass over registered checks; `kernel/provenance` register check; Noticed producer in `ui/feed`; design `fhybxm` first | Widened | Before, minimal (inference from `ftnt87`) | Medium |
| Members' ties `pm1rn5` (+ `qwpc7p`) | `substrate/organisations` (from old `people`); `slice/publication` reads `tiesConcerning`; `qwpc7p` answered organisations by `f85s4t` | Widened | Before (attestation is in the signing act) | Medium-high |
