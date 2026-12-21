# substrate/traverse: blind verification

Verified against the canon entries the package implements (f8dq1n and the group jgk94y: rypd6q, fhtf5y, tmvq8b, em9qzk, b5a5re, 2t9rhc, 2ydqg7, y0f0b8), those its contract cites (tehk02, n3kccs, r6qz6p, rw0sg1), the contracts of kernel/dimension, kernel/ops, kernel/store, kernel/grammar and found/civil-time, and the standards groups 8d8r8x, t0er24, sb2bzx and emxdxn.

Checks: `pnpm turbo run typecheck test --filter=@civicsmith/substrate-traverse...` passes (16 tasks); the package's own suite, run uncached, passes 29 of 29; `pnpm exec biome check packages/substrate/traverse` is clean. No open notices for f8dq1n.

Probes (scratch scripts in /tmp/claude-0/s/888444826576/scratchpad/traverse, run against the contract and the package's own test support):

| Probe | Answer |
|---|---|
| End behind a hub (hub bound 2, end one hop past the hub) | `reached: false, level: "meaning"`, one hub, `truncated: null` |
| End behind a fan-out cut (1,001 of one kind) | `reached: false, level: "meaning"`, `truncated: fanout` |
| End past the 5,000-node bound | `reached: false, level: "meaning"`, `truncated: nodes` |
| Diamond A-B-D, A-C-D, D-E, walked to E | one path, `ab>bd>de`; `ac>cd>de` is not answered |
| Cycle A-B-C-A with a self-loop | ends, no repeat, self-loop skipped |
| `kinds: []` | no owner read, nothing answered; with an end it would state absence at "meaning" |
| Owner registered after `startTraverse`, before the first read | walked (kinds are read again for each walk) |
| `startTraverse` twice on one hold | `op_name_taken` |
| Undetermined letter against D | D path first, as rank 0 sorts below D |

## Findings

### V1 (defect): an end not reached is stated absent at "meaning" when the walk was truncated or met a hub
- Where: packages/substrate/traverse/src/walk.ts:167-171
- What: `reached` is `false` and `level` is `"meaning"` whenever the end was not met, including when the node bound stopped the walk, a fan-out cut left a kind unwalked, or a hub left a kind unexpanded. The probes show all three. The answer then says the end was looked for at the record's meaning and not found, when the look did not finish.
- Evidence: the three probes above. The old code (bio-plane/src/explore/reader.mjs:115 and walk.mjs:229-230) answered "looked, indeterminate" instead of "looked, absent" whenever a stop, hub, fan-out or refusal occurred. That distinction is gone. No test covers an end with a truncation or a hub.
- Breaks: 2t9rhc (past the bounds the answer is "truncated" and undetermined, never a partial answer shown as complete); r6qz6p (a statement of absence names the level it was *found at*, which the walk did not complete); the contract's `Walked` doc (contract.ts:150-156), whose level applies "where none does".

### V2 (gap): a walk to an end answers one path per last hop, not every shortest path, though the test and the comments promise every one
- Where: packages/substrate/traverse/src/walk.ts:138 (each path extends only the parent's best path); the comments at walk.ts:1-2 and the doc of `run` at walk.ts:94-96; test name test/walk.test.ts:80
- What: a node at level k gets one path for each relationship into it from level k-1, each extending only that parent's best path. In a diamond (A-B-D, A-C-D, D-E) the walk to E answers `ab>bd>de` only. The equal-length `ac>cd>de` is lost, even though both hops to D were seen. The file header says "every shortest path into each node reached found once", and the test name says "every shortest one". The test passes only because its fixture has two different middle nodes.
- Evidence: the diamond probe.
- Breaks: y0f0b8 ("Between two things the exploration lists every meaningful connection within its bounds"); the test name and comment overstate what is proved (c5whws, 253mer). The fix is either to keep every shortest path into each node (bounded) or to state the one-per-last-hop rule in the contract and correct the comment and test name.

### V3 (defect): a malformed derivation in a cited chain is answered as "undetermined" instead of refused as malformed
- Where: packages/substrate/traverse/src/chain.ts:48 (only checks that `method` and `asOf` are strings) and chain.ts:69 (every refusal from `rederive` becomes `undetermined: true`); test/ops.test.ts:152-162 makes this the expected result
- What: `ChainHop.derivation` is a `Derivation`, whose contract (kernel/dimension contract.ts:187-193) requires a method that is not blank, at most 512 characters, and an as-of that is a calendar date or an instant. A hop with a blank method or a garbage as-of passes `readHop`. The registry then refuses it with `ask_malformed`, and verifyChain reports the hop as one "the owner could not answer". That is a caller's malformed argument reported as an owner's failure.
- Breaks: the contract's `ArgumentsMalformed` ("An argument is missing or not of its type", contract.ts:176-177); `HopVerified`'s promise that `undetermined` means the owner could not answer (contract.ts:231-232).

### V4 (gap): walking no kind still answers, and with an end states absence
- Where: packages/substrate/traverse/src/walk.ts:60-65
- What: `kinds: []`, or a list of hunch kinds only, gives an empty walk. No owner is read, `visited` is 1, and with an end the answer is `reached: false, level: "meaning"`. That is an absence stated for a look that read nothing. The contract does not say whether an empty list is allowed. Only the hunch-only case is tested, and only without an end (walk.test.ts:251-252).
- Breaks: r6qz6p; the contract is silent on an empty `kinds`.

### V5 (gap): `from` equal to `to` answers `reached: true` with no path
- Where: packages/substrate/traverse/src/walk.ts:110 (`reached()` is true before any read) and 167; test/walk.test.ts:104-109
- What: the contract says `reached` is "whether any path reaches it". With `from === to` there is no path, yet `reached` is true. The test fixes a meaning ("a node reaches itself in no hop") that the contract does not state. Either the contract should state it, or the walk should refuse it as malformed.
- Breaks: contract.ts:150-156 (the promise is unstated).

### V6 (gap): the sight promise rests wholly on each owner, and no case covers a visible hop that cites hidden content, or a hub count
- Where: contract.ts:154-156; src/paths.ts:48 (`cites` passed through verbatim); src/read.ts:92,97 (hub `setSize` passed through); test/walk.test.ts:273-281
- What: traverse promises "A hop the call's sight withholds is not walked, and nothing in the answer counts or reveals it". It passes each owner's `cites` and hub `setSize` unchanged and cannot check either against sight (it holds no store). The only test hides a whole relationship by project. There is no case where an owner answers a relationship the caller may see that cites a bundle the caller may not. There is also none where a hub's size includes withheld relationships. The contract does not say the promise is the owner's (kernel/dimension's `NeighboursPage` "as the call's sight allows").
- Breaks: b5a5re and the contract promise above are unproven. Either state in the contract that sight is the owner's read's, or add the cases.

### V7 (standard): traverse mints the registry's refusal code as its own
- Where: packages/substrate/traverse/src/read.ts:29 (`"answer_nonconforming" as ForeignCode`), used at read.ts:56,58,62,65
- What: when an owner's pages together break the read's promise, traverse refuses with `answer_nonconforming`, cast to `ForeignCode`. The registry did not refuse; traverse did. `ForeignCode` (kernel/ops contract.ts:106-109) is for carrying another contract's code that the carrier cannot name, not for producing one. A refusal traverse itself decides is not in its contract's list.
- Breaks: 19f91f (an expected refusal carries a code its contract lists); xh1y8s (refusal codes listed once, in the item's type).

### V8 (standard): the package-wide entry is cited again on a declaration
- Where: packages/substrate/traverse/src/declare.ts:23 (`// canon:f8dq1n` above `TRAVERSE_PACKAGE`)
- What: f8dq1n governs the whole package and is cited in its CLAUDE.md, between the markers. It is cited again on `TRAVERSE_PACKAGE`.
- Breaks: s6cae3.

### V9 (gap): `startTraverse` lists a refusal that cannot occur, and one that can is untested
- Where: contract.ts:56; src/start.ts:23-58; test/ops.test.ts:72-81
- What: both ops are declared with `dryRun: false` and provided with no dry-run handler, so `DryRunMismatch` cannot arise. It is listed in the type anyway. `OpNameTaken` can arise: the probe shows `startTraverse` twice on one hold refuses `op_name_taken`. No test covers it, and only `op_not_owned` is tested.
- Breaks: xh1y8s (the listed codes should be the refusals the item makes); 2nzkzj (each contract promise proved).

### V10 (gap): contract items and cases untested
- Where: test/walk.test.ts, test/ops.test.ts
- What, each untested:
  - a cycle, and a relationship back into an earlier level. They are handled (cycle probe) but nothing proves it.
  - an owner registered after `startTraverse` and before the first read being walked. This works (probe) but is not proved.
  - a truncation by the node bound that also carries fan-out cuts (`bound: "nodes"` with a non-empty `cut`).
  - a path through an undetermined grade (letter `null`, rank 0) and its order against a D path.
  - verifyChain's `lead` through a hunch hop (only a declared hop is tested, ops.test.ts:166-176).
  - a derived hop cited between two hops by id, so that consecutive derived hops are not adjacent (chain.ts:90-96 checks only adjacent derived pairs).
- Breaks: 2nzkzj (each contract promise and cited requirement proved by a test).

### V11 (standard): a test proves behaviour the contract does not promise
- Where: test/walk.test.ts:444-448
- What: the test asserts that a handle not made by `startTraverse` throws a `TypeError`. The contract (contract.ts:47-48, 179-191) promises nothing about a foreign handle. This tests private workings (`TraverseState.of`).
- Breaks: 2nzkzj (a test of a package's private workings rather than its contract is unnecessary).

## Found sound

- Workers safety (kr2j97): the handle holds only the reader. There is no module-level mutable state, no clock or randomness, and each op handler returns its outcome without unawaited work.
- No table, no writes, no logging, no SQL. There are no old ids, TODOs or old comments in src/ or test/.
- The hunch kind is never walked, and a declared hop is presented at D and makes its path a lead (em9qzk, tehk02).
- A path's grade is its weakest hop's by `weakerGrade`, and the order is fewest hops, then strength, then start, then ids (tmvq8b, y0f0b8).
- Depth limits 1 to 10, default 8, and the 1,000 and 5,000 bounds hold to the contract (2t9rhc), apart from V1.
