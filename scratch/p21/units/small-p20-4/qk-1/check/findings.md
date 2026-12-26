V1 (defect) packages/slice/question-keeping/src/acts.ts:117-127 (movesSeen), with contract.ts:1239-1252
  A flag set by a replay has the replay's instant, not the instant the cascade was set off: kernel/record's replayCascade
  gives a flag its own clock's time. act_on keeps the instant of the meaning scope's feed alone, so for anything held in
  another scope (a project's conclusion: slice/project-stances lives in a project's scope) the lookup by set_off finds no
  row, and "no row" is answered "seen". Probe (probe2.cases.ts, "a dependent in another scope"): bo cites a leg limited
  to MINE at 09:30:01.000; the meaning feed is replayed into the corpus at 09:30:06.000 onto a bundle that rests on the
  question; flagOn(...).setAt is 06.000; movesSeen(held, ann, question, [06.000]) = ["seen"], though the same act over a
  question in the meaning scope is "withheld". Also, with the consumer: a deletion at 01.000 is flagged at 06.000. This
  is the very case of nhz76abt1 (readStance). An instant it knows nothing of is answered "seen" (fails open).
  Breaks: contract of movesSeen "wherever what is flagged is held"; m3nb22, aqdamk; nhz76abt1.
V2 (gap) contract.ts HeldQuestion.structure (about :745) / src/state.ts:460
  After bo groups two legs, both limited, ann's heldQuestion has structure = {by: bo, at: 00.003} where it was null, while
  linesSeen withholds the line legs_grouped of 00.003 from her: she learns who acted and when. No contract item lets
  whoever answers a caller judge it, and slice/question-reading's page passes structure on (QuestionShown.structure).
  Breaks: m3nb22, aqdamk, linesSeen's "neither what was done nor when".
V3 (gap) src/acts.ts:109 (ACTS has no row for expunged, so "seen"), src/expunge.ts:280
  Expunging the note of a limited leg (a divided question) writes a line "expunged" with who, when, ground and the member's
  reason, and names no leg; linesSeen answers "seen" to ann. By linesSeen's own words, an act that names none and was on some
  of the legs alone is seen by whoever sees one of them. The same for the statement of a set whose every leg is limited.
  (It also empties the reasons of all past acts; if it is therefore meant to be on the question itself, the contract doesn't say so.)
  Breaks: contract of linesSeen; m3nb22.
V4 (gap) contract.ts:361-366 (Seen), src/state.ts:478-505 (stampOf)
  "an act on a leg or a document withheld from them leaves it as it was" does not hold: leg_narrowed on a limited leg in an
  account changes ann's stamp by the new version, though its line is withheld from her; and the first limited leg cited, or the last one
  withdrawn, flips `withheld`. Probe: stamps before and after differ in both. HeldQuestion's comment says the second, Seen's denies it.
  Breaks: the contract of Seen; xh1y8s.
