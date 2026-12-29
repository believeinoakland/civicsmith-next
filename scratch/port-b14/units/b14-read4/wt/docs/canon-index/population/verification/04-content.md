# Verification: docs/specs/04-content.md

Verdict: sound. All 152 rows were checked against `canon show` of their 142 keys. Every numbered rule (1 to 83, with 2a, 6a, 20a, 24a, 24b, 34a, 69a, 73a, 75a, 76a) and every section has a row. There are 4 findings, none severe: one dropped condition, two incomplete same-as rows, and one placement.

## Findings

1. **Condition dropped.** Row "Settled and open / open: workbook and speaker-notes units", key `trjac3`.
   - Source: "Rule 2a requires every part searchable; the alpha ships with its limits stated and the beta meets the rule."
   - Entry: "Every part of a document must be searchable; until it is, the limit is stated to members."
   - What is wrong: the spec commits to a date, "the beta meets the rule". The entry drops that commitment, so it reads as an open-ended deferral.

2. **Same-as row whose keys do not carry the unit.** Row "Settled and open / 16-17 Dec: how grades are reached", key `vfj8fz` only.
   - Source: Bob decided "that a hunch or bias may be part of an investigation, and 'is graded as true only when the evidence supports it through solid reasoning'; that 'a confidential source's grade in a published case cannot equal a named source's' (rule 69a)", and the Design Requirement 12 wording.
   - Entry `vfj8fz` carries only the last part: attestation, transcription, narrowing and choosing are authored acts, and the refusals are mechanical preconditions.
   - What is wrong: the first decision is already in the common ground as `wg4kft` ("A hunch or bias is graded as true only when the evidence supports it through solid reasoning"). The second is `qf5gjf`. Neither key is on the row, and the hunch decision is mapped nowhere in this map. Fix: add `wg4kft` and `qf5gjf` to the row's keys.

3. **Same-as row whose note over-states its key.** Row "Terms / term: Capture", key `91feyk`.
   - Source: "Bytes, a hash, an address, an authority, an instant and a grade. Never changed."
   - Entry `91feyk`: "A capture is a document's bytes taken into the store as obtained, hashed at receipt, with its provenance. Its identity is the SHA-256 of its raw bytes."
   - What is wrong: the map note says `91feyk` carries "never changed". It does not; nothing in that entry says a capture is never changed. The meaning is in the canon in `1tgwkr` ("Raw bytes are never rewritten"), which this worker entered for rule 7. Fix: add `1tgwkr` to the row's keys, or correct the note.

4. **Misplaced by the placement rules.** Row "rule 83", key `kgchn4`.
   - Source: "A goal may direct what is sought. It never filters what is recorded, kept or shown about what was found." This is under its own heading, "Goals and collection", not under what content is.
   - Entry: filed under Content › What content is.
   - What is wrong: the rule holds of every record, not of content alone. Its second sentence is the Foundation principle `zt1pmw` ("A goal never filters what is recorded, retained, or shown"). "What content is" is the wrong subject group. The entry belongs at the level of the record, or as a link to `zt1pmw`, with only the part about content left in the construct. This finding is inferred; see the last section.

## Checked and found sound (not defects)

- **Wording added by later workers.** Four entries carry sentences this spec does not state, but each came from a later fold for another spec, with that spec's own source row:
  - `7wxjyv` "Text read off it is separate content…" (spec 05 rule 102)
  - `cbkx1t` why (spec 05 rule 86)
  - `ksyp4z` "It claims no change" (spec 05 rule 38)
  - `ge2m5x` sentences on proposing re-anchoring (spec 06 rule 23a)
- **Whys.** Each why left on a spec-04 entry is stated in the source:
  - `a7xhap`, `xfrcb9` and `2aqnzs`
  - `fq1zhh`, `e9kdw0` and `t6wzfm`
  - `dszjns`, `6qe22n`, `rqrw41`, `takdxa`, `vvqztt`, `gfgrvv`, `j7dqx8` and `x3q34t`
- **Old ids, dates and attributions.** None appears in any entry's title, why or body. Bob's 14 September attribution was dropped from `1v4qxp` and `0hxwea`.
- **Rules 73 and 78.** These are raised as challenge qm4dpt7wj on `07z04q`, which is provisional. The challenge is open in `canon questions`.
- **Standings.** The open points are entered `open`. The five storage scopes (`yzbt2r`) are entered `open`, as a proposal.

## Inferred, not confirmed

- **Finding 4.** That rule 83 must leave the construct is my reading of placement rule 1. The worker's note treats "may direct what is sought" as specific to this construct.
- **Rule 58 (`gkmjxa`, settled).** The map settles it by recency on Bob's 26 September approval of connections R9 and R16. The latest wording is a builder's amendment of 26 October. In this copy, `build/requirements/connections.md` first appears in a 26 October commit, so I could not tell whether the clause "a choice never rewrites the connection's own pair" was in the version Bob approved. If it was added on 26 October, it is a builder's entry over Bob's 14 September ruling ("the pair is the on-point pair, chosen"), and the brief says to raise it rather than settle it.
- **Rule 7.** It holds for the record generally. I did not flag it, because it is linked `because` to `mzhjzh` and `see` to `3sxgpd`, and its subject is a capture's derived values.
