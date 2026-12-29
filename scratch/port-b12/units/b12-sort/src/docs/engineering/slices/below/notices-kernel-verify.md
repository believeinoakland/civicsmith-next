# The kernel notices, verified blind

Commit 3b7488ab on `claude/s-notices-kernel`. It changes one file, the builder's report; no code. The report has a row for each of the 48 open notices. Each notice was read against its package's contract and code. **45 of the 46 "changes nothing" rows hold; `ncpda5y6k` does not (V2).** The record's rows hold, but the reading of `kernel/grammar` beside them missed a defect (V1). The two left open are fairly left.

No existing test was run. Two probes were run in workerd, over the packages' own test worlds.

## Defects

**V1. A state change whose reason front matter can't carry throws, or is kept altered.**
`packages/kernel/record/src/state.ts:59` and `:90`, `src/words.ts:32` (`isOneSentence`).
`changeState` writes the member's reason into `state_history` in the front matter. It checks only that the reason is one line of at most 500 characters. `kernel/grammar` now offers `frontMatterCarries` for exactly this: "whoever takes a text from a member refuses one it cannot before anything is written, where `writeDocument` would throw". The report read that change and dismissed it as "an addition that raised no notice here". The fault is older than this branch; the task asked for each user to be checked against that change.
*Probe:*
- The reason `"a # b" and 'c # d' # e` throws `RangeError: front matter cannot carry this value`. It should be refused.
- A reason holding half of a surrogate pair is accepted, and reads back from the bundle and its history with replacement characters in its place.

*Breaks:* `19f91f` (an expected refusal is a code; an exception means a defect); `mht3h3` (each entry keeps its sentence); the promise of `frontMatterCarries`. `ReasonMissing`'s comment (`contract.ts:1427`) doesn't name this case, so the contract changes first, with a test for each text.

## Gaps

**V2. `ncpda5y6k`: the claim's counter writes under a member away.**
`packages/kernel/credentials/src/passwords.ts:139` (`claiming`), `src/window.ts:58` (`claim`).
The row, and the report's list of what must refuse such a context, name only the four functions of sealed secrets and `confirmPassword`. `MemberSecrets.claiming` also takes a context outside an op and writes for it, and never looks at `away`.
*Probe:* under an away context made by `awayCredentials`, ten calls were each counted (20 rows kept) and the eleventh answered `sign_in_paused`. The founder's claim is then paused for everybody. `confirmPassword` answered `not_a_session` and counted nothing, as the report says; no test shows that with a member away.
*Reach:* low. Only authority holds the seam, and it calls it inside its `claim` op, which refuses one away first (`authority/src/members.ts:374`).
*Breaks:* `CallContext` in `packages/kernel/ops/contract.ts:99` ("any other package that keeps, changes or destroys something for a call must itself refuse one that is `away`"); `xrdpye`.

**V3. The question on `72kdx3` is only in the report.**
`docs/engineering/slices/below/notices-kernel-port.md`, last section.
It is said to be for Bob, but `canon questions` shows none on `72kdx3`. The `building` skill has a question raised on its entry and left open. The report also leaves out that the record has already met this conflict once and settled it the other way: a retirement whose only live citers the caller can't see is not refused, and those citers are flagged (`packages/kernel/record/contract.ts`, `Creation`; `src/state.ts:65`). Bob, or whoever decides, should see that beside the recommendation.
*Breaks:* the `building` skill, "While building".

## Standard

**V4. The report misstates who reads the caller's country.**
`docs/engineering/slices/below/notices-kernel-port.md`, "Smaller ones": "which no package here but ops reads". `kernel/credentials` reads it at every counted attempt (`packages/kernel/credentials/src/window.ts:71` and `:81`) and keeps it in its security tally. Its use is right, so only the sentence needs mending.

## What was checked and holds
- Every write of the record goes through `writeReach`, which throws under a member away. `judge`, `classifyDivergence` and the other reads write nothing.
- Every check in the ten packages that asks for the interface's class was read. Each also asks for a session, or comes after a refusal of one away.
- `work`, `dimension`, `notice`, `scheduler`, `instance` and `authority` keep nothing for a context outside an op.
- `91cyry` and `4bdaaa`: `../contracts/browser.md` gives credentials nothing new to keep.
- The two left open: `expungeHistory` and the store's `expunge` both refuse the published scope; `restrictions` and `releases` are append-only with one row a bundle; provenance's `openNow` takes a row written with no limit as open for good.
