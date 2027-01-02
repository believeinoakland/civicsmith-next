# Unit 7: the two records, `substrate/norm-binding` (see common.md)
**Can begin now.** Built already: one body for a corrected office (3c, `readAs`), and "undetermined" as the default in place of "not binding". Nothing of the two records.

**Contract:** `git apply docs/engineering/slices/contracts/held-to/norm-binding-unit-7.diff` (49,007 to 54,551 bytes). It was cut from unit 8's on 29 December. The head says plainly that `binds` goes by neither record; unit 8 replaces that rule.

**Files:**
- src/tables.ts: tables for reliances and for offices outside (append-only, exported, index by norm and body; the second also by the body all of whose norms are meant); CHANGE takes the two kinds and that body. Teams' tables exist, so it is a new migration step, never step 1 rewritten. src/readings.ts
- src/facts.ts: `recordRelianceRun` (the norm's kind is policy or commitment; the passage lies in a document that an attestation of the decision cites, as `adoptionJudged` judges it for an event), `recordOutsideRun` (period inverted; a court's or an agency's decision; the office's own issue; office and body one by `readAs`), `relianceFrom`, `outsideFrom`; `namedBy`, `standingFacts`, `rowSeen`, `factSeen` and `withdrawBindingRun` take both kinds
- src/declare.ts: parsers, three ops (record a reliance, record an office outside, what an office is outside of), tables
- src/binding.ts: `whomOf` alone (the lists; a record for all of a body stands at each norm that body issued or adopted). `groundsOf` and `binds` stay
- src/removed.ts, src/expunged.ts (`CITING`), src/resting.ts, src/changes-seen.ts, src/feed.ts, src/start.ts
- edge/words, own lines: src/words/codes/substrate-norm-binding.ts, src/words/acts.ts (beside `record_norm_adoption`), test/unmet-types.ts for the two refusals while no page meets them
- app/plane: nothing expected, since the ops come with the package. The page owed/held-to.md

**Waits, not in this unit (ui/subjects, Port #32):** the lists on a norm's and an office's page, the two forms, withdrawing (`pex8b5`, `t780te`; notices nd2a8kndz and nsd1gjnzk). Only its fixture `WHOM` (test/subjects.test.ts:2122) may need the new empty lists, if it stops compiling.

**Canon:** `eznhp2`, `ynygee`, `3va9ag`, `t780te`, `vnn0g9`, `tnxf4b`, `72kdx3`, `p80hn5`.
**Must not touch:** `binds` and its basis (unit 8), slice/norm-answers, slice/determinations, slice/case-checks, found/jurisdictions, ui/subjects.

**Cases that prove something nothing else does:** a reliance on a law or a standard is refused; a passage in no document of the decision is refused; outside of a norm that the office issued is refused; outside of all of a body is listed at each norm that body issued or adopted, and at no other; whoever may not see the passage's document is told of neither; each withdrawn is told in the feed, and as withdrawn once its document is expunged; `binds` answers the same with both recorded. Some 7 cases, in facts, reads, feed and sight.

**Size:** some 450 lines of code, 300 of tests, 40 of words. **Risk:** middle: the migration of CHANGE, and expunging, which must take both.
**Who above is affected:** the feed's readers. `slice/determinations` (src/moves.ts, `is !== "benchmark"`) will work outcomes out again for a record that changes none yet, which costs little; a record of all of a body names no norm, and gives it nothing. `slice/norm-answers` and `slice/case-checks` take any change alike. By reading, all compile. In unit 8 a record of all of a body must reach them. ui/subjects and substrate/analysis (src/stated.ts) read whom a norm binds, and need no change.
**Notices closed:** nfdyt29y7 (`t780te`). The package's others (n72a0thfv, n0qebwezn, n825wgym1, nhkn2658n, neb1839tv, nzqfbvj6c, nm7gpxe3x) are unit 8's.

**Doubt:** none in the way. A record without effect until unit 8, which no page offers until ui/subjects does, is of little use by itself; so 8 should follow soon. **For Bob:** nothing.
