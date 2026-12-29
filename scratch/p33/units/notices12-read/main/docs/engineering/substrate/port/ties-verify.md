# substrate/ties: blind verification

Verified against the canon entries the package implements (gsxg34, ypddrk, fdx1z9, 1ya74y, yths0w, r6r9fr, p3t6zb, 714f6d, s35r6s and their members) and those cited in `contract.ts`. Also against the contracts of its dependencies and the standards groups 8d8r8x, t0er24, sb2bzx and emxdxn. Probes were run in workerd from the scratchpad (`/tmp/claude-0/s/888444826576/scratchpad/ties/probe/`). No package file was changed.

Checks: `pnpm turbo run typecheck test --filter=...@civicsmith/substrate-ties` passes (16 tasks, 48 cases). `pnpm exec biome check packages/substrate/ties` passes.

Workers safety: no finding. No module-level mutable state; the handle's state is startup state. Every handler's promise is returned or awaited. The clock comes through `TiesStart.clock`. No randomness is drawn (ids are sequential through the store).

| id | severity | where | what |
|----|----------|-------|------|
| V1 | defect | src/evidenced.ts:54-60, 96-120 | A shared identifier earns B from values no capture is checked to hold |
| V2 | defect | src/state.ts:140-149; src/asserting.ts:62 | A member's connection may name a theme as an end, and is walked as evidence |
| V3 | defect | src/derive.ts:96-151; src/asserting.ts:150-156 | A derivation under a narrower sight rewrites the cut flag and leaves pairs past the bound |
| V4 | gap | src/asserting.ts:96-117; src/start.ts:331-339, 382-388; contract.ts:318-324, 458-464 | Any member withdraws another member's connection or attached source |
| V5 | defect | src/neighbours.ts:143-144 | A hub's size is the sum of every kind's set |
| V6 | defect | src/overlaps.ts:266-268 | An overlap's shared-set size counts the two people when the node is a hub |
| V7 | gap | src/evidenced.ts:254-282; contract.ts:487-506 | A membership's judgments are never read, so "the latest stands" holds nowhere |
| V8 | gap | src/evidenced.ts:160; contract.ts:161, 446-449 | An attached source's grade is fixed at C, which the contract does not state |
| V9 | gap | (notice) | The open notice n1ygwtvjq on `found/id-spaces.PairJudgment` is not taken |
| V10 | gap | test/workers/* | Contract promises and refusals untested or tested weakly |
| V11 | standard | contract.ts:510; src/asserting.ts:39; src/shapes.ts:8 | Comments justify code by "the old record" |
| V12 | standard | contract.ts:189, 381, 393; src/declare.ts:312, 318; src/rules.ts:315, 334; src/tables.ts:58; src/derive.ts:157; test/workers/evidenced.cases.ts:34; test/workers/derive.cases.ts:257 | v82hmg is cited on a closed list of rules it does not govern |
| V13 | gap | src/themes.ts:47-56; contract.ts:518-530 | `Theme.declarer` repeats the handle; no member id or cover reaches an administrator |

## V1 (defect): a shared identifier earns B from values no capture is checked to hold

`sharedEnd` (evidenced.ts:54-60) takes `{ document, value }` from the caller. `judgeSharedRun` checks only that the document is visible and the value is recognized in the space. It never checks that the value is written in that document's captured content. Where `judgePair` answers `shared`, it writes a `shared_identifier` connection at B with `cites: []` (lines 109-119). A probe captured two documents whose text holds no identifier, set different origins, and judged `{value: "C99999"}` on both ends. The answer was a connection graded `{scale: "connection", letter: "B"}` with `cites: []`. The case at test/workers/evidenced.cases.ts:87-113 has the same shape: the values are not in either capture.

Breaks: 4c74gj (B is "an identifier the source uses, matched exactly in captured content at both ends"), 4r3bz2 and dsw1m7 (a grade is earned from its basis, and no caller offers one), and fdx1z9. It also breaks the contract's `SharedEnd` ("the value as it is written there", contract.ts:409). Anyone admitted to the op can join any two documents at B. The connection also cites no passage at either end, so nothing lets a reader check it (9rb81p: a connection keeps the reference that determined it on each side).

## V2 (defect): a member's connection may name a theme as an end, and is walked as evidence

`TiesState.sees` answers true for any held theme (state.ts:146). `assertRun` takes its ends through `sees` (asserting.ts:62). A probe asserted `{from: document, to: THEME-…, nature: "referential"}`. It was accepted. A walk over `asserted_referential` then reached the theme from the document, presented `graded` at testimony D. This is an `evidenced` kind, outside `theme_member` and `theme_hunch`. Two such assertions join two documents through a theme. A leg citing that chain cites `tie-N` ids, which the `theme_leg` check (start.ts:242-246, which reads only an edge whose target is a theme id) never sees. The placement also never appears in `readTheme`.

Breaks: 2swc10 (no leg may rest on a theme or on membership of one), qqtdmh (a theme is not an entity, nor an end of a connection between things), and k29zr9 and zkyqpz (placing material in a theme is a placement, held and shown as one). The contract's `EndUnknown` says an end is "a document or record". A theme is registered as a row kind only so that an edge naming it is refused (contract.ts:127-129).

## V3 (defect): a derivation under a narrower sight rewrites the cut flag and leaves pairs past the bound

`deriveEntity` reads the entity's documents under the caller's sight. It deletes only the pairs the caller sees, then upserts the single `derivation` row for the entity with that caller's counts and `truncated` (derive.ts:99-148). `connectionsOfRun` reads `truncated` from that row for every caller (asserting.ts:150-156). A probe gave three documents resolving to one person, one hidden from Bo. Ann derived at bound 1: two documents, one pair, `truncated: true`. Bo then derived at bound 1: `truncated: false`. Ann's `connectionsOf` then answered two connections through the entity under a bound of one pair, with `truncated: false`, though the third document's pairs were never derived. The reverse also happens: Bo reads `truncated: true` from Ann's derivation, which counted a document he may not see.

Breaks: 3hshqg (pairwise derivation is bounded), the contract's `Derived` ("every connection through it says so and none is shown as complete", contract.ts:333-341), 2t9rhc (never a partial answer shown as complete), and ckmj2n (sight applied by each scope). The case at test/workers/derive.cases.ts:313-325 checks only the counts of items, never the flag.

## V4 (gap): any member withdraws another member's connection or attached source

`withdrawRun` checks that the caller is a member and that the connection stands and is visible. It never checks that the caller asserted or attached it (asserting.ts:96-117, used for `withdraw_connection` and `withdraw_step_source`). A probe had Ann and Bo each assert the same tie. That gave two attributed connections, `tie-1` by Ann and `tie-2` by Bo, which is correct. Bo then withdrew Ann's `tie-1`, which was accepted. Bo also withdrew a source Ann attached, which was accepted. `withdrawFromTheme` keeps a membership to its placer or an administrator (themes.ts:250, `not_the_placer`). The contract states no such limit for these two acts, and lists no code for it.

Breaks: w669qr and xx89t3 (an authored act is attributed, and its author is who claims it), and a76azx (a D connection is labeled by its author, not discounted). The contract is silent, so this goes to architecture if the open withdrawal is meant.

## V5 (defect): a hub's size is the sum of every kind's set

`neighboursOf` answers a hub when any one kind's set passes `HUB_BOUND`. Its `setSize` is the sum of all the kinds' sets asked (neighbours.ts:143-144). `kernel/dimension`'s `NeighboursPage` promises "when the node is a hub for a kind asked, the size of its set". A walk over several kinds reports an inflated size against one kind.

Breaks: n3kccs (a hub is named by its measured size) and the `NeighboursPage` promise.

## V6 (defect): an overlap's shared-set size counts the two people when the node is a hub

When the shared node is not a hub, `setSize` counts the holders less the two people (overlaps.ts:268). When it is a hub, `setSize` is `hub.setSize`, which counts both people. The contract's `Overlap.setSize` is "how many others hold a hop of that kind to that node". No case reaches the hub branch.

Breaks: bb7se1 ("with 5,000 others held") and the contract's `Overlap` doc (contract.ts:668-670).

## V7 (gap): a membership's judgments are never read, so "the latest stands" holds nowhere

`judgeFileRun` appends each judgment to `file_judgment`. No read, op, field of `Connection` or walk reads that table. A rejected membership is answered and walked exactly as a confirmed one. The contract promises "The latest stands" (contract.ts:487-488). The case at test/workers/evidenced.cases.ts:316-347 can only check the act's own answer.

Breaks: the contract's `MembershipJudgment` promise, and ypddrk taken with ab57jr (machine words are labeled as the machine's until a member keeps them): a member's keeping or refusing is never shown.

## V8 (gap): an attached source's grade is fixed at C, which the contract does not state

`attachRun` writes every `step_source` at connection C (evidenced.ts:160) with no citation. The contract says only "graded in its own right" (contract.ts:446-449) and "evidenced" (contract.ts:161). Under 4c74gj, C is correspondence, not identity. A passage that states the relation is neither shown to be C nor judged to earn more.

Breaks: tehk02 and 4r3bz2 (the grade is the one the record earns). Also xh1y8s: the promise is not stated in the contract. This is a question for architecture.

## V9 (gap): the open notice n1ygwtvjq on found/id-spaces.PairJudgment is not taken

`canon notices gsxg34` lists n1ygwtvjq (open): the fund space reads the caller's referent only where the fund's names differ. Ties holds `PairJudgment` as given and labels the caller's reading (contract.ts:426-429). The shape is unchanged, but the notice has not been taken, nor has its effect on `judgeSharedIdentifier`'s doc been judged.

Breaks: the building process (take the open notices on the package).

## V10 (gap): contract promises and refusals untested or tested weakly

- `overlaps`: the hub branch, where a hub is named by its size and not walked, and its `setSize` (V6). Also its `ForeignCode` refusal, and `undetermined: false`.
- `startTies`: the consumer derives "at most a batch a firing" (`DERIVE_BATCH`). Also `registration_refused` from the record check and from the scheduler.
- `acceptThemeProposal`: the `ForeignCode` from `judgeUptake`. Also an acceptance of a hunch already rejected.
- `editSystemRule`: "Connections already asserted keep the version they name" is untested for a kept connection (`shared_identifier`, `file_member`).
- `withdrawConnection` and `withdrawStepSource` by a member who is not the author (V4).
- `judgeFileMembership`: "the latest stands" (V7).
- `deriveThrough` under two sights: the `truncated` flag (V3).
- `judgeSharedIdentifier`: a value absent from the capture (V1). Also the `end_not_in_space` answered from `judgePair`'s refusal (evidenced.ts:91-92).
- The case title "refused, writing nothing, in the contract's order" (asserting.cases.ts:59) is not what the code does: `hypotheses_unreadable` is checked before `end_unknown` (asserting.ts:60-63), and the case never reaches that order.

Breaks: 2nzkzj (a test proves each promise its contract makes).

## V11 (standard): comments justify code by "the old record"

contract.ts:510 ("the old record's form"), asserting.ts:39 ("as the old record bounded it") and shapes.ts:8 ("as the old record bounded a stated basis") give history as the reason. They give no reason the canon or the platform governs.

Breaks: 253mer (a comment never carries process) and pz5jfw (ported code is recommented).

## V12 (standard): v82hmg is cited on a closed list of rules it does not govern

v82hmg ("Adding a kind is one row of data and no code", group k02hen) is implemented by `substrate/time`'s connection table, as gsxg34's last change records. Ties' `SystemRuleKey` is a closed list of three. Adding a rule is code, so ties cannot meet the entry it cites. The member-editable rule ties does hold is w669qr's, which it also cites.

Breaks: jjnbmj (cite a key where a change to that entry would require a change to this code). The citations sit on the declarations, rules, tables and cases listed in the table.

## V13 (gap): Theme.declarer repeats the handle

`themeOf` sets `declarerHandle` and, for an administrator, `declarer` to the same `Actor` (themes.ts:47-56). 8989en shows every reader the handle and keeps "member id and cover" for administrators alone. With `Actor` as the handle (`kernel/authority`'s `parseHandle`), the admin-only field adds nothing, and no cover reaches an administrator. The contract (contract.ts:518-519) promises a member id the package does not hold.

Breaks: 8989en and the contract's `Theme` doc. This is a question for architecture: where a member id and cover come from.
