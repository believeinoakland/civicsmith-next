# Verification: spec 17f (Analysis), map 17f-analysis.tsv

**Verdict:** faithful on nearly every unit; all 115 numbered rules (with lettered ones) have rows, the check prints "map and canon agree", but 5 defects: one contradiction entered settled instead of raised, one over-claim in a group preamble, and three same-as/reference rows whose keys or reason do not hold.

## Findings

**1. Contradiction not raised: patterns switched off per project, against detectors off until switched on.**
- Map line 108 (rule 77), key `m659tj`.
- Source: "Each result is labelled the machine's, placed in the hypothesis layer, shown as "Noticed", and can be switched off per project."
- Entry: same wording, standing **settled**. No challenge.
- What is wrong: money's `wj61f9` (provisional, under challenge `q47g39ny0`) says a detector "is off for a project until a member who takes part in that project switches it on". The map note says this is "NOT a contradiction on the same construct", but the canon treats them as one construct. Money's Detectors group `btm1tg` calls detectors "Data-defined patterns the machine runs on its own", the same gate (`4ehffh`, 20% on a gold set) applies to both, and the worker's own group `95t0wp` says "Money's detectors are its patterns over money". By the map note's dates, the earlier side is Bob's (C8, 5 Oct) and the later side is a delegated reading (6 Oct). That is the case the brief says to raise: "a later delegated or builder's entry overrides an earlier ruling of Bob's". So `m659tj` should be provisional with a challenge, or at least tied to `q47g39ny0`, not settled.

**2. Over-claim in a group preamble.**
- Map line 106 (rules 75-77, group `95t0wp` The machine's patterns).
- Source: nothing in 17f says money's detectors are analysis's patterns.
- Entry (`95t0wp` body): "... Money's detectors are its patterns over money."
- What is wrong: this claim is not in the source. It also contradicts the map's own note on rule 77 (finding 1). Either drop it or raise the contradiction. It cannot both stand and the contradiction be denied.

**3. Same-as key does not carry the unit: pattern results never cited, never moving a grade.**
- Map line 110 (rule 79), key `93ykcq`. The term Signal (line 22, keys `1e657q`, `93ykcq`) has the same gap.
- Source, rule 79: "A result is never a fact, never cited by a claim, and never moves a grade or a finding." Term Signal: "A machine's judgement-like output. Labelled, kept apart, never cited."
- Entries:
  - `93ykcq`: "A score standing for a judgment is a signal, never a fact. It is shown only after a false-alarm test, is never cited by a claim, never moves a grade or a finding ..."
  - `1e657q`: "A signal is the machine's own judgement of how a find bears on a question. Labelled, never a grade."
- What is wrong: the map note says `93ykcq` "says the same of every signal". It does not. `93ykcq` binds only a score standing for a judgment. A pattern's result (a data-defined computation with a denominator) is not stated anywhere to be such a score. No key here says that a pattern's result, or a signal in general, is never cited and never moves a grade or a finding. `1e657q` is also narrower than the spec's term ("of how a find bears on a question"), and it drops "kept apart, never cited". Rule 79 needs its own entry under `95t0wp`, or a key that actually states it.

**4. Disposition reason does not hold: "budget and financial-report readers are not written".**
- Map line 172 (Settled and open), disp `reference`, no key.
- Source: "Budget and financial-report readers are not written."
- Note: "build state, which the canon does not hold (organizing rule 2n2x2v)".
- What is wrong: the canon does hold this gap, as an open entry. It is `r41vrc` (open, The work › Content and extraction › Document profile and extraction › Content types and readings): "Content types for a budget or dataset and for a financial report are counted and have no reader." The row should be `same-as r41vrc`.

**5. Same-as key does not carry the clause "within a budget".**
- Map line 157 (Who does what, the system), key `rw0sg1`.
- Source: "runs shipped patterns within a budget and holds them behind their gate".
- Entry `rw0sg1`: "Nothing in a dimension may slow members' everyday reads and acts. Heavy or paid work runs in the background."
- What is wrong: `rw0sg1` says nothing of a budget. Of the analysis keys, only `qeqmja` ("When a pattern's gathering stops at its bound ...") touches a bound. No mapped key states that shipped patterns run within a budget, so the clause is lost.

## Inferred, not confirmed

- The dates and authors on both sides of finding 1 come from the map note: rule 77 from Bob's C8 (5 Oct), and `wj61f9` from a delegated reading (6 Oct). I did not check them against `build/rulings.md` or the calculations requirement.
- Rule 62 is `same-as 6sesx5`, which says "never copied into lines". I took "lines" to be the canon's word for "the record of who held what", so I raised no finding.
- I accepted these without a finding:
  - `vq7txc` (the assistant's suggestions off by default) is placed in analysis. Searches found no common-ground entry for it, and the worker flagged the placement.
  - `7y6k7x` adds "and is not designed" to "their form is the design stream's".
  - `q2dre3` adds "what it becomes ... is not decided".
  - Both are read as the framing of an open entry.
- The spec has no "**Every dimension**" heading, so map 17-shared.tsv gives no keys to check against.
