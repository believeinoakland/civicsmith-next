# Open notices on credentials, dimension, provenance, scheduler, work and passages

Bob's approved plan (harvest map §6 items 200-202, 272, 276, 278, 280, 281): the open notices on six packages, taken
in one change on `claude/notices`. Mode: notices; no old code was needed.

## What was done

The notices come from merges 064500ea3bc7 (kernel/ops caller sources, kernel/authority deactivation instant) and
3f9850afbb56 (kernel/record sight and restrictions), plus the newly cited package entry of `found/passages`. Those
merges already brought each dependent's code and tests along (typecheck and tests passed before this change), so each
notice was checked against how the package uses the changed item. One test was strengthened; no source or contract
changed.

## Notices taken (the coordinator closes them after the merge)

| Package | Notice | Item | Result | Why |
|---|---|---|---|---|
| kernel/credentials (a2h1hd) | n5tg3jd7q | ops.CallContext | confirmed | `src/window.ts` counts refused attempts per `ctx.source` (none counted together), as `SignInPaused` promises; `window.cases.ts` tests it |
| | nfjgjtpay | ops.DoorRequest | confirmed | tests reach sign-in through `serve` with and without `source` (`test/workers/support.ts` `door`) |
| | nrg39jmcv | authority.MEMBERS_EXPOSURE | confirmed | `src/credentials.ts` reads `deactivated_at` to refuse what was issued before the latest deactivation; `reactivation.cases.ts` covers sessions, AI credentials, reset links and the same-millisecond edge |
| | nv0x45me6 | ops.serve | confirmed | test support registers the key of caller sources before serving; credentials makes no context itself |
| kernel/dimension (m3hdz1) | nwyjpy5dy | ops.CallContext | confirmed | contexts are only passed through to neighbour and rederive reads; tests make them by `admitCaller`, never by hand |
| kernel/provenance (7fkkct) | nmxb484ec | ops.CallContext | confirmed | reads `caller`, `class`, `sight` only; `source` is not provenance's concern |
| | np4ckx31v | record.CheckSpec | confirmed | its three checks close over provenance's handle and read only its own tables (corpus), the published check declaring `readsAcross: ["corpus"]` |
| | nd61kjkw7 | record.createRecord | confirmed | test support passes the randomness (`crypto.getRandomValues`) |
| | nnjzhnb4v | record.promote | confirmed | provenance does not call `promote` in src; its tests promote under member contexts that see what they write, and it never retires a bundle |
| | nvk5yvye3 | record.RECORD_PACKAGE | confirmed | bound only in tests through `bindEveryScope`, whatever its tables |
| | nx3cx1d25 | record.auditPage | confirmed | `checks.cases.ts` audits under the scheduler's context, which sees every project |
| kernel/scheduler (q64nkj) | n1w5bkn79 | ops.AdmissionUnready | confirmed | the scheduler admits by `admitPackageCaller`, not the door, so the key of caller sources is not waited for; `FiringReport.admission` still carries the code unchanged |
| | nxqg7sa37 | ops.CallContext | changed | `firing.cases.ts` now asserts the consumer's context carries `source: null` (it came through no door) in a world with no source key registered |
| kernel/work (y3drm9) | nr1qs79q2 | ops.CallContext | confirmed | reads `ctx.class` only and passes contexts on as they are; tests admit by `admitCaller` |
| found/passages (fptxxv) | n743mr101 | requirement fptxxv | confirmed | contract-only package; its CLAUDE.md and contract already state what the entry says (extent grammar, instrument shapes, nothing stored, the resolve check in `slice/content`) |

## Tests

Kept: all. Dropped: none. Added: none; one assertion strengthened (scheduler, consumer context carries no source).
Old tests on old code: not applicable (notices mode). Scheduler tests 73 pass.

## Contract changes

None.

## Decisions

- A notice whose dependent was already brought along by the same merge is confirmed, with the site that shows it,
  rather than re-edited.

## Questions

None.

## Checks

`pnpm turbo run typecheck test` over the six packages and their dependents: 32 tasks successful.
`pnpm exec biome check packages/kernel/credentials packages/kernel/scheduler`: clean.
