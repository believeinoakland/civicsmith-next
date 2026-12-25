# Substrate follow-ups 13-21: the canon folds (21 December 2026)

Architecture role, under Bob's delegation (harvest map §6 items 208, 243). Each fold's JSON is in `folds/`. Every edit, move and unsource carries a note. Every touched entry has source rows for §6 item 283 and the follow-up, plus the governing ruling's row where one exists. All folds were applied (none touched a guarded branch).

| # | Change | Keys | What changed and what was checked |
|---|---|---|---|
| 13 | `c8h136tw4` | `dnkf6v` | `proceeding` added to the list of kinds that are legal subjects. Checked against `p3dmzw` and entities' `EntityKind`. Sources: l01 D2. |
| 14 | `c0qy4stx0`, `cxq2jb030` | `k36rq5` | "debt instrument" added to the kinds. The debt-service schedule is read over money facts of kind debt, as `zhr87p` and item 277 say. Sources: item 277. |
| 16 | `c3hth4tva` | `prmc39` | Organization: "an entity of kind institution, body or movement", matching organisations' D16. **`pm1rn5` was not moved** (see below). |
| 17 | `cpr0wr30n` | new group `0t8f32` under `2rxmp5`; moved `k1g17w`, `fn3v54`, `bjt473`, `rq3rct`; moved `3k3wbp` to `33dcq9`; edited `jhbw0m`, `qmwstj` | The determination entries now sit under Action › Determinations, which `slice/action` implements (item 273). They are out of the Shared core that `xcrk91` implements. `3k3wbp` sits under Questions and findings, which `slice/inquiry` implements. The two old groups' titles and preambles now point to the new places. |
| 18 | `ccmkzccfa`, `ctgxsjep9` | `cenxbq` (title and body), `jmqmm2`, `shee42` (title and body) | Six source kinds. The court source becomes "an order, decree or ruling of a court or an agency in a proceeding, held as a judgment". A recommendation is evidence cited from its report, never a norm, and reads "held as a recommendation". Sources: item 274; `17d` rule 23 (superseded). |
| 19 | `cb83pwj53` | new `smaexf` under `jmqmm2`; link `shee42` see `smaexf` | "An obligation under a contract's clause is read as held under the contract, with the contract's period beside it". It is `because` `dmshf0` and `kxdy96`. Sources: l45a D3/Q4, item 85. |
| 20 | `c50zmv7a3` | `t24bx4`, `0n8ye2` (title and body); link `0n8ye2` see `ztny68` | Exact wording is under item 21 below. `xmv4gf` and `4w0qyr` are unchanged: they already read as covering an agency (l45b Q5). |
| 21 | `cp33zhbbn` | `xh46j3`, `t24bx4`; link `xh46j3` see `b8a7g7` | A court's decision may be stayed pending appeal. The agency's four treatments are untouched. `b8a7g7` is unchanged: it already counts "a stay in effect on the date" for any decision. |
| 15 | `c8tmnh0hs` | `nm9mhv` | Settled by recency (see below). Body and acts rewritten. The old source row was unsourced and re-recorded as "screen grouprules (superseded)". |

**Item 16, pushback.** The task said to move `pm1rn5` (Members' ties) under Organizations and people. I did not move it:
- The dimensions branch is grouped by subject (`j245jj`, `a14czf`). Ownership is the package entry's `implements` link (`kfb2wy`), and `4c80v3` already implements `pm1rn5`.
- `9frqtq` (Lines) is also organisations' and also sits under Ties. Moving only Members' ties would split "ties" between two branches.
- The preambles of both `fm5fgr` and `dte1m0` already say members' ties are under Ties.

If the coordinator still wants the move, it is one `move` and two preamble edits.

**Item 21 wording, for the discussion session:**
- `xh46j3` body. Before: "…reversed, vacated, depublished, overruled or affirmed an earlier one, or, for an agency's decision, …". After: "…reversed, vacated, depublished, overruled or affirmed an earlier one, **or stayed a court's decision pending appeal,** or, for an agency's decision, granted rehearing of it, modified it on petition, stayed it, or annulled or set it aside on review, citing…". The title is unchanged.
- `t24bx4` body. Before: "reversed, vacated, depublished, overruled, affirmed." After: "reversed, vacated, depublished, overruled, affirmed, **or stayed pending appeal; and, to an agency's decision, rehearing granted, modified on petition, stayed, annulled or set aside on review.**" Item 20 added the agency clause and item 21 added the stay.
- `0n8ye2`. Title and body: "a decree paragraph or court order" became "a decree paragraph or **a court's or agency's order**".
- `b8a7g7`: no change.

**Item 15 evidence.**
- (a) `nm9mhv`, "applied only after a second member confirms it". The old screen registry (`registry.src.py`, `grouprules`) cites "Actions D8; local-facts R10 to R13". That is a builder's text from T45 (about 11-15 October 2026), implementing Action v0.2 rule 11 (Bob, 11 October 2026, K2780). A delegated session folded it into the canon on 19 December.
- (b) `vg80ra`, "governs … from the draft … never a condition". This is spec 16 rule 97 as rewritten on 17 December 2026 by a delegated reading (`CANON-READINGS.md` §8). That reading applies Design Requirement 12's new wording, which Bob approved on 17 December (§6 item 36) and which strikes the required confirmation. It also follows the local-facts pattern Bob approved on 1 October (K921).
- Decision: the later side is (b), and it rests on Bob's own later word, not a delegated override of his. So recency applies. Nothing members see changes beyond what `vg80ra` already states.

**Item 21 evidence.**
- Item 274 (Bob, 21 December) widened treatment to "the agency's own events", stay included. It says nothing of a court's stay.
- Spec 17e rules 137-138 (the old canon) had no stay at all.
- `b8a7g7` (delegated wording, 21 December) reads a stay for any decision.
- The old rulings (`build/rulings.md`, `rulings-product/`) do not mention a stay of a decision.
- Decision: decided under item 208. Recording a court's stay pending appeal is an ordinary legal fact, and the standing read already counts it. The coordinator relayed the discussion session's agreement.

**Population maps.**
- "Map and canon agree" for all nine maps that name the changed keys: `17g-contracts`, `07-declared-bias`, `17d-obligations`, `17b-organisations-and-people`, `08-intent-and-inquiry`, `harvest-map`, `17e-norms`, `wave7-s6oq`.
- `ux-frames-and-screens` (`nm9mhv`): agree (run with `OLD_REPO` set to the old repository's clone, which the check's default path misses from a worktree).

**Notices and citations owed by the builders.** The titles of `cenxbq`, `shee42` and `0n8ye2` changed, so their citations are now stale:
- `packages/substrate/obligations/contract.ts`: `cenxbq` twice, `shee42` once.
- `packages/substrate/judgments/contract.ts`: `0n8ye2` once.

The body edits raise requirement notices for the packages that cite these entries: entities, contracts, organisations, obligations and judgments.

## Draft for harvest map §6 item 283

283. **The canon folds the substrate's contracts owe: follow-ups 13-21** (decided by the session under Bob's delegation, items 208 and 243; `../engineering/substrate/follow-ups/canon-folds.md`).
- `dnkf6v` names the proceeding. `k36rq5` names the debt instrument (item 277). Organization is an entity of kind institution, body or movement. Members' ties stay under Ties, since placement follows subject and the package's `implements` link records the owner (item 198).
- The determination entries move to Action › Determinations (item 273), and one question per requirement moves to Questions and findings.
- An obligation's source kinds are six: a court's or agency's order is held as a judgment, and a grand jury's or audit's recommendation is evidence cited from its report (item 274). A clause's obligation is read "held under the contract", with the contract's period beside it.
- Treatment lists the agency's four events (item 274), and an agency's order may require a policy's portion.
- (15) "Your team's own rules" follows `vg80ra`: a member's sourced rule governs from the draft, and confirmations are shown, never a condition. *Tradeoff:* recency puts Design Requirement 12 (Bob, 17 December, item 36) over Action v0.2 rule 11 (Bob, 11 October). The other choice, keeping a second member's confirmation, would revive a gate that Requirement 12 struck.
- (21) A court's decision may be stayed pending appeal, recorded as a treatment and counted by the standing read. *Tradeoff:* one more recordable treatment, so a stayed ruling no longer reads "standing". The other choice leaves `b8a7g7`'s stay unreachable for courts. Item 274's agency events are unchanged.
