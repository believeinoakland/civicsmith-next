# br-6b2, B3: left (HEAD claude/br-6b2 91066ef40, pushed, tree clean)
B3 is done. slice/case-drafts, slice/case-evidence and slice/review-copies compile. Still not compiling: slice/case-checks (C3: chain 195, compose 185 `chosen`, feeds 168, moved 415, notices 303, slots 50), slice/success-records (D: for-cases 242, 315).
Not read by anybody but their writer: 8c8bf3c57, af6d3bbb4, 71002c0c6, 91066ef40 (titles alone).
## C3
- `ReachAsked.chosen` is given by whoever composes: the draft's (`parts.rules.words`, those not unseen) or the pins' of a prepared case.
- `evidence.facts.rulesLeftOut` is optional; leave it out, or `null`, wherever `determinations` is undrawn, `withoutMaterial` included.
- A test that a draft's chosen rule reaches the reader of `registerRuleEvidence` through an act of slice/case-evidence belongs in that world.
## D
- `unseen` is true too where a rule named in `leftOut` is of a determination that the call may not see.
- With `words_unread`, `words` is `null` and `heldIn` is empty, or the case is malformed.
## E
A draft begun before this has no row for the part `rules`. Nothing was built for it, on the footing that nothing is installed yet (not looked up).
canon package-keys --check still names packages/slice/norm-answers (D's).
