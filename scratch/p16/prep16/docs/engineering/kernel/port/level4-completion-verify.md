# Level 4 completion: blind verification

Branch `claude/kernel-level4`, `git diff 70edc54` (commits 1ca6a32, a075719). Read-only for code; the probes ran in a scratch copy of the worktree (`/tmp/claude-0/s/991876535917/scratchpad/l4/level4`, probe cases kept in `/tmp/claude-0/s/991876535917/scratchpad/l4/level4/packages/kernel/credentials/test/workers/probe.cases.ts` and `/tmp/claude-0/s/991876535917/scratchpad/probes/authority-probe.cases.ts`).

Checks: `turbo run typecheck test --filter=./packages/kernel/* --force`: 27 tasks pass (credentials 64, authority 68, ops 59, record 86, provenance 56, others pass). `biome check packages/kernel`: clean. No `Date.now`, `new Date(`, `Math.random` or direct `crypto` added in source; the clock and randomness are passed in.

Confirmed by probe (no finding): the account pause and the caller pause, each over exactly ten minutes (`at > now - 10m`); a pause answers `{ok:false, code:"sign_in_paused"}` alone; a handle nobody holds is paused alike, and case variants of an absent handle behave as those of a held one; the rows hold keyed digests only; reactivation refuses a session, an AI credential minted for the member and a reset link issued before, and accepts those issued after; a hidden project with only unaccepted invitations is `rescue_barred`, and is rescuable once any invitee joins (even after the creator's deactivation), as is one joined through a granted request while discoverable and later hidden; one never joined, made hidden later, is barred; every hidden project admits invitations; `own_project` and the superseded "own kind" are gone; 11-character passwords are refused on change, recovery and reset, 12 accepted; a team run is read and closed only by its opening credential (another team credential, the minter's own credential and the minter's session all get `run_absent`). D5, D7, D8, D9, D10, D11: wording as decided, no code change needed.

## Findings

### V1 · defect · packages/kernel/credentials/src/passwords.ts:165-171 (also 263-267, 318-331; window.ts:42)
**What.** The cap is checked before the password derivation and counted after it, with an `await` between, so concurrent attempts all pass the check before any is counted: the ten-in-ten-minutes cap does not hold against parallel guessing.
**Evidence.** Probe P8: 40 concurrent `sign_in` requests through the door, one account, one caller, wrong passwords: `{"sign_in_refused":40}`, not one `sign_in_paused`. In a Durable Object, `crypto.subtle.deriveBits` is not storage I/O, so the input gate lets other requests run during it.
**Source.** 6gywwn ("When ten attempts have been refused ... the next attempt is paused"); D1. The old R38 counted "in the same transaction as the refusal". One fix: write a provisional count before the derivation and remove it on acceptance.

### V2 · gap · packages/kernel/ops/src/door.ts:46-48; ops/contract.ts:92
**What.** `CallerSource` is an unkeyed `sha256` of the address. Anyone who holds it gets the address back by trying every IPv4 address, yet the contract calls it "opaque" and it goes in every `CallContext` to every package.
**Evidence.** `sha256(\`caller-source\u0000${address}\`)`, with no secret. The old doorbell R12 says the fingerprint is "a keyed digest ... (never an unkeyed hash, which can be reversed by trying every address)".
**Source.** D1 ("the caller's address never stored"); civicsmith-copy build/requirements/doorbell.md R12, credentials.md R38 ("keyed fingerprint").

### V3 · gap · packages/kernel/credentials/src/window.ts:57; tables.ts:87
**What.** Expired attempt rows are deleted only when a later refusal is counted. If no refusal follows, the rows stay for good. That contradicts the table's comment ("kept only while it can still count"), and it leaves address-derived digests at rest with their key in the same store (see V2).
**Evidence.** Probe P2: one refused sign-in, a day passes, an accepted sign-in: both rows are still there.
**Source.** tables.ts doc comment; D1; commenting standard (a comment states what the code does).

### V4 · gap · packages/kernel/credentials/src/passwords.ts:150-153, 264; contract.ts:172
**What.** A paused `resetPassword` spends one password derivation, but a refused reset link spends none. So a paused reset does not take as long as other refused reset attempts, and the contract's "costs what judging would" is wrong for reset links.
**Evidence.** Probe P3: a refused reset takes 0 derivations, a paused reset 1, an accepted reset 1.
**Source.** vb18n4 ("It takes as long as any other refused attempt"); SignInPaused doc.

### V5 · gap · packages/kernel/credentials/src/credentials.ts:108-110
**What.** `issuedBefore` uses a strict `<` on millisecond instants. A session issued in the same millisecond as the deactivation survives the reactivation.
**Evidence.** Probe P4, with the clock not advanced: sign in, deactivate, reactivate. The old session is ACCEPTED. In Workers, the clock does not advance within an event.
**Source.** D6 ("must not honour a session ... issued before a member's latest deactivation"); flaw ny6pdnqfq. Compare with `<=`, or with a deactivation sequence number.

### V6 · gap · packages/kernel/authority/src/tables.ts:61-64
**What.** Migration step 2 backfills `active_at = joined_at` for every member already kept. For a member deactivated and then reactivated before the step, credentials issued before that deactivation stay honoured. `MEMBER_EVENTS` holds the latest `deactivated`/`reactivated` instant to backfill from.
**Evidence.** The migration statement; the comment ("A member kept before this step takes their enrollment's instant").
**Source.** D6. This matters only if data exists before step 2.

### V7 · standard · packages/kernel/authority/contract.ts:980; src/participation.ts:55,64; src/tables.ts:210; test/workers/participation.cases.ts:338,348,359
**What.** Seven citations of wg6fqw carry its superseded title. The port doc claims the canon "still carries that superseded reading" and that the earlier title matches the ruling, and that is false.
**Evidence.** `canon show wg6fqw`: the title is now "A member's own hidden project is one nobody but its creator has ever joined, and it is never rescued" (change cn2rt4c6c, 2026-12-21). The code cites "... is never rescued: when its member is revoked it stays ownerless and unreadable". `canon stale --local` failed with an internal error for authority, so this was checked by hand with `canon cites wg6fqw`.
**Source.** Commenting standard (a citation carries the entry's current title); docs/engineering/kernel/port/authority-port.md:96.
