# `substrate/policies`: blind verification

Verified against the canon: `w2ct9n` and `1p2h0t` with its groups (ep50bm, e1sk91, m84at6, 65y5rs, 79a6pa), every key cited in `contract.ts`, `src/` and `test/`, the contract of `substrate/norms` and the others policies uses, and the standards groups 8d8r8x, t0er24, sb2bzx and emxdxn. The code was judged only against those sources. The builder's port report was opened only after the probes below had run. It raises V1/V2 (its Q2) and V6 (its Q1) as open questions. They are kept here as findings because the code as it stands breaks the entries.

## Checks

- `pnpm turbo run typecheck test --filter=...@civicsmith/substrate-policies`: 27 tasks pass (cached; the policies suite has 46 cases, all passing).
- `pnpm exec biome check packages/substrate/policies`: clean (22 files).
- No TODOs, old ids, old comments or foreign SQL. Nothing reads `Date.now` or `Math.random`, no module-level mutable state, and no promise is left unawaited. The handle's state (`checks`, `served`, `hold`) is set at startup only.
- `canon stale --local` could not run: it needs `npm ci` in `tools/canon`. Instead, the titles of the 22 keys cited were compared by hand with `canon show`, and they match.
- Open notices on `w2ct9n`: none. The four open notices `canon notices` lists come from `substrate/norms`' contract (`Norm`, `NormUnknown`, `RelationEndsRefused`, `RegistrationMalformed`). Policies' code agrees with each of them as they now read.

The probes are in `/tmp/claude-0/s/637556212764/scratchpad/policies/workers/probe.cases.ts`. To run them: `node --test --no-warnings probe.test.ts` from `/tmp/claude-0/s/637556212764/scratchpad/policies`. They use this worktree's contract and test support.

## Findings

Severity: **defect** means the code breaks a canon entry or a contract promise. **gap** means something is missing or weakly tested. **standard** means a departure from the standards.

### V1: defect: a target's definition can carry a hidden project's passage on a team-wide policy, and it is answered to everyone
`src/detail.ts:193-199` (`definition.cites` is checked only by `seenPassage`, which tests the declarer's sight). Then `src/reads.ts:45-48` (`readPolicy`, `policiesInFamily`) and `src/reads.ts:158` (`targetsOf`) answer `norm.detail` as it is held.
- The core refuses a team-wide declaration whose own passages lie in a hidden project's material (`RestrictionRefused`, §6 item 297 (d)), but it never reads into the detail. Policies does not apply that rule to the passages its detail names.
- Probe P1: Ann declares a team-wide policy over an open document, with a target whose definition cites `DOC-2026-0002`, restricted to `PRJ-2026-0001`. The declaration is accepted. Bo, who may not see the project, then gets `{"cites":{"document":"DOC-2026-0002",…}}` from `readPolicy` and from `targetsOf(…, bo, null)`.
- Breaks: jppjc8 and hkb7fs (project-confidential material made team-wide), norms' `RestrictionRefused` promise ("a member never makes project-confidential material team-wide by declaring or attaching it"), and contract.ts `PoliciesDetailCode` ("a definition in a document the caller may not see"), which is upheld only for the declarer and not for any later reader.

### V2: defect: a discretion's criteria can carry a hidden project's passage on a team-wide policy, and `discretionOf` answers it to everyone
`src/detail.ts:290-296` (criteria are checked only for the recording member's sight) and `src/reads.ts:190-192` (`discretionOf` answers `force.detail` as it is held).
- Probe P2: on a team-wide policy, Ann records a discretionary force whose criteria are `[whole(DOC-2026-0002)]`, a document of PRJ-2026-0001. It is accepted. `discretionOf(…, bo, …)` then answers `{"criteria":[{"document":"DOC-2026-0002",…}],"holder":"ENT-2026-0001"}`.
- Probe P8: the core's `readNorm` gives Bo the same detail.
- Breaks: jppjc8, hkb7fs, and norms' `RestrictionRefused` promise for a force ("a force's citation … lies in a document held in … a hidden project").

### V3: defect: a policy's portion may override another portion of the same policy
`src/acts.ts:125-136`. The only check of the two ends is the core's `relation_self` (same norm and same portion).
- Probe P4: `recordOverride` from `{norm: P, path: "1"}` over `{norm: P, path: "2"}` is accepted.
- Breaks: nx4h7x ("A portion may override a portion of another policy") and the contract's own `recordOverride` doc ("the portion of another policy it overrides").

### V4: defect: a discretion's holder may be an entity of any kind
`src/detail.ts:288`. `heldEntity` checks only that the entity exists and is visible.
- Probe P7: a `contract` entity is accepted as the holder. A parcel or a fund would be accepted the same way.
- Breaks: d0epzv ("the office or body that holds the discretion is named") and contract.ts `DiscretionDetail` ("the office or body that holds the discretion"). Holding to `office`, `body` or `institution` would fit the entry. Which kinds count is a technical decision.

### V5: defect: a policy's detail with fewer than its four fields is accepted
`src/detail.ts:259-262`. `keysAre(given, [], [...four])` makes every field optional, and a missing field reads `null`.
- Probe P6: detail `{}` is accepted and held as the four fields.
- Breaks: contract.ts `PoliciesDetailCode` doc: "a detail of another shape (a policy's not of the four fields …)" is `detail_malformed`. Either require the four keys (a `null` detail aside), or change the contract to say that absent fields read `null`.

### V6: gap: a commitment held cited by a member's own account is admitted
`src/detail.ts:235`. A commitment with no text passes, because `DeclarationJudged` does not carry `citedBy`.
- Probe P5: a commitment held `cited` with `citedBy` = a document the `member_account` check answers for is accepted.
- Breaks: the intent of a78c7q and fdzy70. A spoken commitment known only from a member's "as heard" account becomes a held norm. The fix needs the core to show the citing passage (or the search answer) to the validator, so it is a contract notice to `substrate/norms`.

### V7: gap: `text_origin_unreadable` is never asserted
`test/workers/start.cases.ts:113-131`. With fewer than both checks registered, the case asserts only the op's `detail_refused`. It never shows the validator's code, unlike every other `PoliciesDetailCode` case.
- A regression that refused with `heard_only` or `detail_malformed` would still pass.
- The contract promises this code (`registerTextOriginCheck`, `PoliciesDetailCode`).

### V8: gap: the sight of policies' acts and of the reads above the core is barely tested
`test/workers/acts.cases.ts` and `test/workers/forces.cases.ts` have no case for any of these:
- an override by a restricted policy, read through the in-force answer (time's slot) by a viewer who may not see it. Probe P3: the core answers Bo `in_force` and Ann `overridden`, which is right but unproven here;
- `recordOverride` or `recordImplements` by a caller who may not see one end. Probe P3: `norm_unknown` both ways;
- a detail passage in hidden material (V1, V2).

jppjc8 ("to others is answered as absent, and counted nowhere") is the package's main sight promise. Its tests cover only `readPolicy`, `policiesInFamily`, `targetsOf`, `policyDetail`, `discretionOf` and `releasePolicy`.

### V9: gap: `targetsOf` and `policiesInFamily` read every held policy within one request
- `src/reads.ts:148`: `targetsOf` lists with `limit = Number.MAX_SAFE_INTEGER`.
- `src/reads.ts:70-94`: `policiesInFamily` may scan every policy and commitment held to fill one page of a rare family.

Neither has a bound, so the work grows with the team's whole policy set within a single Workers request (kr2j97's isolate limits). `targetsOf` also answers every version, superseded ones included, with no paging in the contract. This is a recorded tradeoff, but nothing bounds it and nothing tests it at size.

### V10: standard: the tests reach the package's private workings
- `test/workers/detail.cases.ts:11-12,37`, `test/workers/commitments.cases.ts:8-9,24,87-90` and `test/workers/forces.cases.ts:10-13` import `src/detail.ts` and `src/state.ts`.
- They call `judgeNorm` and `judgeForce` directly.
- `commitments.cases.ts:88-90` overwrites a registered check through `state.checks.set`, which bypasses the slot that the contract closes (`slot_closed`).

Breaks: z0v3vz and 2nzkzj (test the contract, not the private workings), and pg6v0z (the contract is the only export). The layer codes are unreachable through the contract because an op's refusal carries no detail. Two ways out: the core's item answers with `layerCode` where it has a detail, or the contract says how the codes are observed.

### V11: standard: `PoliciesDetailCode`'s codes are enumerated in the type's prose and have no declarations of their own
`contract.ts:176-198`. The meaning of each of the ten codes is given in one paragraph on the union.
- Breaks: xh1y8s ("each code's meaning is a doc comment on that code's own declaration, and the item's doc comment does not enumerate them"). Compare `NotAPolicy` and `SlotClosed`, which follow it.

### V12: standard: loose casts in place of types
- `src/start.ts:90-94` provides each op with its run cast `as never`, so the compiler checks no run against its op's argument, value or code types.
- `src/detail.ts:219` passes `document as never` to a check typed for `DocumentId`.

Breaks: z4kz1j (strict TypeScript), in the spirit of rzqj80 (no casts around a handle). A typed `Run<A, T, Codes>` per op would remove the casts.

### V13: standard: two test citations name an entry the test does not prove
- `test/workers/start.cases.ts:93`: a78c7q sits above "a check is registered once under each name", which proves the slot (`slot_closed`), not a78c7q.
- `test/workers/commitments.cases.ts:75`: fdzy70 sits above "a policy is not judged by where its text came from", which proves the opposite case, a policy outside fdzy70. If the contract's limit to commitments is the requirement, the contract item is what that test proves.

Breaks: c5whws and jjnbmj ("a test cites the requirement it proves").
