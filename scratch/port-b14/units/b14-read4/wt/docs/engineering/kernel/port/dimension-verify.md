# `kernel/dimension`: blind verification

Verified against `m3hdz1`, `p3t6zb` and the entries `contract.ts` cites (`tx0bf8`, `8399w9`, `gngw25`, `4vcan1`, `6dyrxm`, `c5jc81`, `3h8fv8`, `dsw1m7`, `66ts9h`, `n3kccs`, `rw0sg1`, `3ztqd4`), the contracts of `kernel/grammar`, `kernel/store`, `kernel/ops` and `found/civil-time`, the decisions in `docs/engineering/kernel/contracts/g5-dimension-work-scheduler.md`, and the standards groups `8d8r8x`, `t0er24`, `sb2bzx` and `emxdxn`.

Checks: `pnpm turbo run typecheck test --filter=@civicsmith/kernel-dimension` passes (25 tests: 21 in Node, 3 cases in workerd, 1 suite); `npx biome check packages/kernel/dimension` is clean. A capture grade of D, a testimony grade with no author and an undetermined testimony grade each fail to compile; at run time a capture D, a connection E, an unknown scale, a testimony C, an undetermined testimony and a testimony with no author are each refused. Registering a kind or record type twice or by two owners is refused; binding or registering after the first read throws; the call's context reaches the owner's read unchanged. No old ids, TODOs, old comments or SQL in `src/`; the workers case's statements keep the store's rules (notice `n22anpdkj`).

Probes: `/tmp/claude-0/s/828311530157/scratchpad/probe.ts`, run from the package folder with `node --no-warnings`.

## Findings

### V1 — defect — `src/neighbours.ts:302-303`
**What.** A validity that states no zone is accepted unmarked whatever it says, even when it is out at the moment asked in every zone.
**Evidence.** `found/civil-time`'s `validAt` answers any zoneless validity `undetermined` with `zone_unstated` as its first reason, before it looks at the bounds. So `{from: "2026-01-01", to: "2026-03-31", precision: "day"}` asked at `2026-06-01T12:00:00Z` with `undeterminedAt: false` is accepted. So is one ending in 2025, or one whose `to` is before its `from`, or `to: null` (which is undetermined in every zone) left unmarked. The comment at lines 290-294 says "only what is certain is refused", but these are certain: no zone moves a bound by more than a day.
**Breaks.** The contract's `AnswerNonconforming` (`contract.ts:237-241`: "out at the moment asked ... refused whole"). The test at `test/neighbours.test.ts:311-315` only covers an in-range zoneless validity, so it hides this. A fix: when the zone is unstated, judge the bounds again with the widest offsets (for example in `Etc/GMT+14` and `Etc/GMT-14`, or by widening the moment by a day either way) and refuse an item that is out in both, and an unmarked one that is undetermined in both for a reason other than the zone.

### V2 — defect — `src/neighbours.ts:248-252` (and the comment at 231-232)
**What.** An item's shape is not fully checked: only `id` is checked to be a string and one end to equal the node. The other end can be missing or not a string.
**Evidence.** `relationship("r", "holds_seat", { to: undefined })` and `{ to: 42 }` are both accepted. The comment at lines 231-232 says "every part of the promise is checked, the shapes included".
**Breaks.** `Relationship` (`contract.ts:107-116`: `from` and `to` are `Id<string>`); `z4kz1j` ("Data from outside ... is checked where it enters"). Traversal would walk to `undefined`.

### V3 — defect — `src/neighbours.ts:282`
**What.** A testimony grade's author is checked only as a non-empty string, not as an `Actor`.
**Evidence.** `author: "  "` is accepted; `kernel/store`'s `parseActor("  ")` refuses it with `actor_unnamed`. The package already depends on `kernel/store`, so it can judge the author with `parseActor`.
**Breaks.** `Grade` (`contract.ts:63`: `author: Actor`); `4vcan1` and `c5jc81` (testimony is labeled with whose word it is).

### V4 — gap — `src/neighbours.ts:274-275`; `contract.ts:60-63`, `83-91`
**What.** A relationship graded on the capture scale is accepted. A relationship kind declares only whether it is graded, not on which scale.
**Evidence.** An item of `holds_seat` with `{ scale: "capture", letter: "A" }` is accepted.
**Breaks.** `c5jc81` grades a relationship on the connection scale (capture is "for a fact read from a document"), and `8399w9` says a capture grade "grades the copy, never the source and never the information". The contract does not promise this check, so this is a question for architecture: should `neighbours` refuse a relationship graded on capture (and perhaps `RelationshipKind` state its scale), or may a relationship carry a capture grade?

### V5 — gap — `src/neighbours.ts:220-221`
**What.** The owner's refusal code is passed on without any check. It can be one of the registry's own codes, or the empty string.
**Evidence.** A read answering `{ ok: false, code: "owner_unknown" }` reaches the caller as `owner_unknown`, which looks like the registry's own refusal; `{ ok: false, code: "" }` reaches the caller as code `""`.
**Breaks.** `NeighboursRead` (`contract.ts:145-148`: it refuses "with one of its own package's codes"); `19f91f` (a refusal carries a code its contract lists). As a minimum, refuse the registry's own four codes and a code that is not a lower-case code as `answer_nonconforming`.

### V6 — gap — `test/neighbours.test.ts:133-245`, `311-315`
**What.** Contract promises tested weakly or not at all: an item whose other end is missing or not an id (V2); a testimony author that is not an actor (V3); a zoneless validity that is out or has no end (V1); an owner's refusal that uses the registry's codes (V5); registration being closed after a first `neighbours` that refuses (for example `owner_unknown`) rather than succeeds (`test/registry.test.ts:334-347` only reads successfully).
**Breaks.** `2nzkzj`, `gjgwft`.

### V7 — standard — `src/neighbours.ts:219-223`; `test/neighbours.test.ts:247-251`
**What.** A read that returns a promise, against its synchronous type, gets `answer_nonconforming`, but the promise is dropped without being awaited or caught. If it rejects, the rejection goes unhandled.
**Breaks.** `kr2j97` ("Every promise is awaited or handed to `waitUntil`"). A fix: when the answer is thenable, attach a no-op rejection handler before refusing.

### V8 — standard — `contract.ts:80`, `contract.ts:209`
**What.** `m3hdz1` governs the whole package and is listed in `CLAUDE.md`, but it is also cited on `RelationshipKindName` and `registerDimension`.
**Breaks.** `s6cae3` (package-wide entries are cited once, in `CLAUDE.md`, not on each declaration).

### V9 — standard — `test/neighbours.test.ts:129-133`; `src/neighbours.ts:283`
**What.** Two citations are missing. The test that refuses a testimony grade naming no author does not cite `4vcan1`, which requires the author. The `default: return false`, which refuses a scale the record does not have, does not cite `tx0bf8`.
**Breaks.** `jjnbmj`, `c5whws`.

### V10 — standard — `contract.ts:24-25`, `contract.ts:29`
**What.** Doc comments restate the canon's meaning instead of the contract's promise: "A is the easiest for someone else to check, D rests on a person's word", and "since a member's own account is testimony".
**Breaks.** `7e3qd3` (comments never restate the canon).
