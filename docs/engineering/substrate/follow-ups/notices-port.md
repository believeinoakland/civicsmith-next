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

## Fixes

From the blind verification (`notices-verify.md`). Each finding was checked against the sources; the probe's three
results were reproduced by the new provenance cases before the fix (5 of 6 failed on the old `src/`). Notices
nnjzhnb4v, nmxb484ec, np4ckx31v and nx3cx1d25 are now **changed**, not confirmed. No contract changed.

| Finding | Result | Why |
|---|---|---|
| V1 | fixed | `homeOf` answers `{ home: "held", document: null }` for a home restricted to projects the caller does not see; `home_unresolved` only when the caller may see the row and its document does not resolve (provenance `Homed`, e7qaa1, jppjc8) |
| V2 | fixed in part | the register, receipts and determinations record the document's restriction (`restricted_to`, migration step 2); every read (`homeOf`, `receiptsOf`, `receiptsAt`, `awaitingDetermination`, `weightOf`'s authority and corroboration, an unpacked capture's container chain) keeps a restricted row only for a caller who sees one of its projects or may read the document now (so a release, or a writer who saw only some of its projects, is honoured); pages fill past unseen rows. `determine.ts` needed nothing: it reads the document through the record first. Not changed: `undeterminedRaised` (`AuthorityRaised.project` null for a restricted document), since who sees the task is not provenance's (`qxqtgv`, open); question to the coordinator |
| V3 | fixed | `register_one_home` judges a home whose sight is limited (a project, or a restriction) `home_held` whatever the reader resolves, so the gate under the writer's sight and the audit get the same answer (ta5ckm) and a second home is refused, never named, as `registerBytes` already refuses it (jar177, ep3cxn); record `Creation`'s "nor is a write refused on its account" reads otherwise, a question to the coordinator |
| V4 | fixed | `test/workers/restriction.cases.ts`: six cases on a restricted home, its receipts, waits, weight, corroboration, paging, the gate, and the release |
| V5 | fixed | `window.cases.ts`: ten refused source-less attempts pause the next source-less one on another account; addresses `""`, `42` and `null` count with them; an addressed caller goes on |
| V6 | fixed | `firing.cases.ts`: the prose moved into the case, so the citation sits directly above it |

Checks after the fixes: `pnpm turbo run typecheck test` over the six packages and their dependents, 32 tasks
successful, 1045 tests, none failing; `pnpm exec biome check` on credentials, provenance and scheduler, clean.
