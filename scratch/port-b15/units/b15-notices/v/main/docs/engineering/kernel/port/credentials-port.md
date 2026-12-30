# Port report: `kernel/credentials` (level 4)

RESHAPE of `bio-plane/src/credentials` (index.mjs, schema.mjs, checks.mjs) and the published-token list and live-token test of `bio-plane/src/tokens.mjs` (harvest map §6 item 237). Code under `packages/kernel/credentials/src/`, bound in `contract.ts`.

## What was ported

- **Passwords and sessions** (`passwords.ts`): PBKDF2-SHA-256 at 100,000 iterations (the Workers limit), salt from the randomness given; a refusal derives against a fixed salt, so it costs what an acceptance does. Sign-in by handle, one refusal for every arm. Sessions kept by digest, ended rows kept, so the resolver tells revoked from unknown. Password change ends the other sessions. Reset links (`csr_…`) say used, expired or withdrawn; issuing one withdraws the earlier one. Ten recovery codes, 100 bits each, read without regard to case, spaces or hyphens. The member-secrets seam is registered with authority.
- **Keys** (`keys.ts`): `normalizeKey` from `found/signatures` reads a key (a dependency added for this). A key is held once and never rebound. Roster and standing come from one predicate: an approved key whose member is active.
- **AI credentials and runs** (`ai.ts`): mint, revoke, list. The caller is `ai:<id>`. A project run asks authority's `projectStanding` under the call's own context.
- **Resolver** (`resolver.ts`): stranger; scheduler (a frozen object only the root holds); operator (live token, held as a digest); `css_` session; `csa_` AI credential. Any other text is `credential_unknown`. A non-string, empty text or a broken `cs?_` form is `credential_malformed`.
- **Tokens** (`tokens.ts`): the three old digests, unchanged. The retired instance Claude-account services, `instanceAiCredential` and `unattendedCredential`, are not brought.

## Tests

- **Shown passing on the old code**: 79 tests in 10 old credentials files (`node --import ./test/platform-sqlite.mjs --test …`: signin, t35-signin, t37, t47-signin, keys, own-keys, converts, ai, t35-misc, k5148-clock), 79/79. Also runtime-limits R10–R12 (liveToken), 3/3. The other 24 old files were not run, because every test in them was dropped.
- **Kept and ported (38)**. Tokens R10–R12. Sign-in R4 and R67 (×2). Sessions R39 (×2) and R40. Password change R3 (×2). Reset link R69 (×3). Recovery R46/R68 (×2), R47 (×2) and R67. Pinned clock k5148 R65. Keys R6, R7, R8/R11/R19, R19, R8-origin, R9 (×4), R10 and converts. AI credentials R12–R15 and R42 (×2). Where the contract changed the answer, the new code is asserted: a missing argument is `arguments_malformed`; a key starts `pending`; a held key, even the member's own, is `key_held`; reset "look" became `resetPassword`'s codes.
- **Dropped**:
  - Sign-in window R38 (×8), tally R44/R45/R49 and constant-time timing R41: not in the contract.
  - Devices, locks and re-auth R65/R66 (×10): left out by the contract decision.
  - Migrations R40/R42, rows and words R30/R48/R53, routes, bootstrap and claim R1/R2/R74–R78: authority's, or old process.
  - Grants, keyed services, ai-accounts, run-segment credentials (t47 R63, t50), signer-known R83, timings C51, status_at R21, seam R16/R17.
- **Now 44 tests**: 3 in Node (`test/tokens.test.ts`) and 41 workerd cases (sessions 13, resolver 6, keys 7, ai 11). Every contract item is covered, and every refusal code but `not_a_session` and `dry_run_mismatch`. `not_a_session` cannot be reached through ops, since this resolver gives every interface caller a session. `dry_run_mismatch` cannot be reached because no op declares a dry run.
- `tools/workers-test` lacked nothing.

## Contract changes

None to any signature or promise. `export declare` items are now bound (`export const x: T = xImpl`) as grammar's layout has it. `package.json` adds `found/signatures` and the workers-test devDependencies. The package `CLAUDE.md` changed two lines: the implementation now exists, and the new dependency.

## Decisions (technical, open in the canon)

1. **Machine callers' names hold a colon** (`class:stranger`, `class:scheduler`, `class:operator`, `ai:<id>`) so they can never collide with a handle (pnz6j9). Tradeoff: the names are less plain in receipts.
2. **Ids**: sessions, links, AI credentials and runs use 16 random hex characters, not grammar id kinds. They are not record bundles. Tradeoff: no ledger entry.
3. **Session term**: a session ends 12 hours after its last use, renewed at most once a minute, and at most 30 days after sign-in. Tradeoff: one write a minute per active session.
4. **Reset links** lapse after 7 days. A link whose member has been deactivated answers `reset_withdrawn`. `issueResetLink` for an inactive member answers `member_absent`, the only code the contract gives.
5. **Order of checks**: in `resetPassword`, the link is checked before the password's strength. In `recover` and `changePassword`, strength is checked first, as the old code did.
6. **Roster**: a non-administrator who asks about another member gets `[]`. A key's own status is named before its member's inactivity.
7. **Question context**: any well-formed id that is not a project's is read as a question's.
8. **A team run** is read and closed only by the credential that opened it. No member's session is the team's.
9. `keep` for a handle a member already holds throws, because it is a defect in the caller.
10. **AI credential term**: 1 to 365 days, as in the old code. Scope: 1 to 500 characters after trimming.

## Questions (not raised; followed as recommended)

- **a2h1hd, for Bob** (changes what members are refused): the shortest password. Recommend 12 characters, the old rule; in use. Authority's stand-in in its tests uses 8.
- **a2h1hd, for Bob**: rate-limiting sign-in, recovery and reset (the old R38 window). No entry exists, and the contract has no code for a pause. Recommend the old window with its own refusal code. Not followed meanwhile, because it needs a contract change.
- **gaf559 / t9ncqh, technical**: "every administrator is told" of a self-registered key. Credentials cannot list administrators, since `MEMBERS_EXPOSURE` has no administrator column. Recommend that the feed derives the item from pending keys on `keyRoster`. Meanwhile, every administrator reads them there.
- **388sqf, technical**: whether a question's id names a question the principal can see cannot be checked in the kernel. Recommend a context-check seam that the question's owner registers at composition.
- **r5nsz0, for Bob**: who besides the credential drives a run whose principal is the team. Recommend the credential only, which is what is in use.
- **a2h1hd, technical** (§6 item 237): whether the three old published digests still belong on the list. Recommend keeping them, because listing costs nothing; they are kept.

## Notices

`ncejzxrcr` (store), `n586mp41z` (ops) and `nqbxv3m2r` (authority) are written to. Every op is provided in `startCredentials` with a weight. Statements follow the store's rules. Handles are judged by authority's rule. Assistant sight comes from authority's producer. `keep` runs inside enrollment's hold. Checks: `pnpm turbo run typecheck test --filter=@civicsmith/kernel-credentials` passes 44/44; `npx biome check packages/kernel/credentials` is clean; `canon stale --local` reports none.

## Fixes

From the blind verifier's findings (`credentials-verify.md`). The checks now pass 50/50, and biome is clean.

- **V1, fixed in part.** A deactivated member's open reset link is now withdrawn for good the first time credentials finds the member inactive (`Credentials.stillActive`, from `resetPassword` and `withdrawResetLink`). It stays withdrawn after reactivation, and `withdrawResetLink` answers `reset_absent`. A link nobody touches while the member is inactive cannot be caught without a deactivation signal; flaw `ny6pdnqfq` is raised on authority.
- **V2, fixed in part.** The resolver no longer renews a deactivated member's session. It ends all of that member's sessions and revokes the AI credentials minted for them, then resolves this once so that sight still refuses `sight_member_inactive`. After reactivation they answer `credential_revoked`. The residual gap is the same as V1's, under the same notice `ny6pdnqfq`.
- **V3, fixed as a flaw.** Credentials cannot list administrators or reach the feed from its tier. Flaw `nw1snd24z` is raised on this contract. The code comment no longer narrows the promise.
- **V4, fixed as a flaw.** No contract at or below credentials declares a question's id kind or its sight. Flaw `nqwyxr2d0` is raised on this contract. The comment states the gap.
- **V5, fixed.** `handleOf` now uses authority's `parseHandle`, and reads `handle_reserved` as the founder's handle. A new case has the founder holding `admin`.
- **V6, fixed.** `PUBLISHED_TOKENS` is now a frozen set with no way to change it. The rule is tested through `liveAgainst` (a pure helper that takes the list), and in workerd through `startJudgingTokens`. A new test shows that the list cannot be changed.
- **V7, fixed.** A new case counts `deriveBits` calls: one each for an unknown handle, a malformed handle, an inactive member, a wrong password and a right one, at sign-in and at recovery. It fails if the `NO_SALT` derivation is removed.
- **V8, fixed.** The assistant's admission to `keyStanding` moved into the standing case's loop over classes. The restore test and the `key_held` check in `register` cite 3k91tn.
- **V9, fixed (contract addition).** The new op `recoveryCodesLeft` (a look, admitted to a session) answers how many of the caller's codes are unspent, for btggfk. No other package's contract uses credentials.
- **V10, fixed (contract wording).** `keyRoster`'s doc comment now states that a non-administrator who names another member is answered no keys. No other package's contract uses it.

## Completion

Level 4's completion, under the decisions recorded for it (harvest map §6 items 200-202, 207, 261, 268).

What changed:

- **Sign-in caps (D1; 6gywwn, f1tz9m, vb18n4).** Refused attempts to sign in, recover with a code or use a reset link are counted per account and per caller (new `src/window.ts`, new tables `attempts` and `attempt_key`). Ten refused on one account, or from one caller, in any ten minutes pause the next attempt: `sign_in_paused`, which spends one password derivation as a judged attempt does, says neither which count was full nor for how long, and is given alike whether the handle exists. The counts are kept under keyed digests, never a handle or a caller's source. A paused attempt is not counted, and an accepted one empties neither. The caller is the call's `CallerSource`, which `kernel/ops`' door derives as a digest of the request's address.
- **Password minimum (D2; xg0af9).** It was already 12 (`PASSWORD_LEAST`); the citation is added and a case checks it wherever a password is chosen. Authority's test stand-in now follows it (12, was 8).
- **Team runs (D3; r5nsz0).** The code already let only the opening credential drive a team's run. The contract now says so, and the case also checks another of the team's credentials.
- **Deactivation (D6; flaw ny6pdnqfq).** A session, an AI credential minted for a member, or a reset link issued at or before the member's latest deactivation (authority's new `deactivated_at` on `MEMBERS_EXPOSURE`) is refused (`credential_revoked`, `reset_withdrawn`), whether or not it was presented while the member was inactive. `withdrawResetLink` no longer counts such a link as open.
- **Key registration (D7; flaw nw1snd24z).** `registerOwnKey` and `registerMemberKey` now say that the task feed tells every administrator by reading the pending keys on `keyRoster`, and that credentials only records the key as pending.
- **A question run's item (D8; flaw nqwyxr2d0).** `QuestionContext` states the limit: until the package that owns questions registers a check, `openRun` accepts any well-formed id that is not a project's.

Contract changes:

- credentials: new `SignInPaused` on `signIn`, `recover` and `resetPassword` (D1). Wording only: `CredentialRevoked`, `ResetWithdrawn`, `resolveCaller` (D6); `registerOwnKey`, `registerMemberKey` (D7); `QuestionContext` (D8); `RunAbsent`, `runOf`, `closeRun` (D3). No other package's contract uses credentials.
- kernel/ops (additive, for D1): `CallContext` gains `source: CallerSource | null`; new `CallerSource`; `DoorRequest` gains an optional `source` (the address the platform reports, read only to derive the digest and never kept); `serve`'s doc says so. `CallContext` is used by the contracts of dimension, provenance, record, scheduler and work; contexts are made only by ops, so none of them changes. `DoorRequest` is ops' own; the composition root passes the address.
- kernel/authority (additive, for D6): `MEMBERS_EXPOSURE` gains `deactivated_at`. Used by credentials alone.
- kernel/record (wording, for D9): `CheckSpec` says that a check may read its own package's tables through its owner's handle, that the gate and the audit run the same check through the same handle and so feed it the same input, and that such reads stay in the owner's scope when the scopes are split (ta5ckm). `kernel/provenance` keeps reading its register that way; no code changed.

Tests added (credentials now 64; each fails without its change, shown by running the cases against the code before it): `window.cases.ts` (8 cases, through the door with a caller's address), `reactivation.cases.ts` (3), and in `sessions.cases.ts` the twelve-character case. Two existing cases now also count the refusals they make, and the team-run case checks another team credential. Ops gains one door test (the source is a digest, never the address). `pnpm turbo run typecheck test` and `npx biome check packages` pass.

## Completion fixes

The blind verification of the completion (`level4-completion-verify.md`), each finding checked against the sources.

- **V1, fixed.** An attempt now claims the counts in one transaction before anything is awaited (`claim` in `src/window.ts`): paused if either is full, else counted as refused at once and taken back only on acceptance. New case: 40 sign-ins at once on one account from one caller give 10 `sign_in_refused` and 30 `sign_in_paused` (it gave 40 refused).
- **V2, fixed (contract change, kernel/ops).** The door's `CallerSource` is now a digest keyed by a secret the composition root registers (`registerSourceKey`, at least 32 characters, once); `serve` refuses `admission_unready` until it is registered. New tests: the source matches no unkeyed digest of the address, another key gives another, and the key is checked.
- **V3, fixed.** Every attempt judged drops the rows that can no longer count, accepted ones included, and the table's comment now says that, rather than "kept only while it can still count". Rows can outlast their window until the next attempt: there is no scheduled consumer at this level. New case: a day after one refusal, an accepted sign-in leaves no row.
- **V4, fixed.** A paused reset link spends no derivation, as a refused link spends none (vb18n4: as long as any other refused attempt); `SignInPaused` says which kind spends what. New case counts the derivations.
- **V5, fixed (contract change, kernel/authority).** The exposure now gives `deactivated_at` (the latest deactivation; `null` for a member never deactivated; kept through a reactivation) in place of `active_at`, and credentials refuses what was issued at or before it. Nothing is issued to an inactive member, so the same millisecond can only be before. New case: sign in, deactivate and reactivate in one millisecond, then the session, AI credential and reset link are refused.
- **V6, fixed.** Migration step 2 takes each kept member's latest `deactivated` event from `member_events`, which the declaration now lists, and migrates, before `members`. New case binds the step-1 table with events, then the package, and reads the instants.
- **V7, fixed.** The seven wg6fqw citations carry the current title (change cn2rt4c6c), and the authority port doc no longer says the canon carries the superseded reading.

Contract changes: kernel/ops gains `registerSourceKey`, `SourceKeyRegistered` and `SourceKeyMalformed`, and the wording of `CallerSource`, `AdmissionUnready` and `serve` changes; its users that serve a door (the composition root; authority, credentials and instance tests) register a key. kernel/authority's `MEMBERS_EXPOSURE` gives `deactivated_at` for `active_at`. Credentials is its only user. Credentials' `SignInPaused` wording changes. No other package's contract uses it.

Tests after the fixes: credentials 68 (was 64), authority 69 (was 68), ops 61 (was 59). `pnpm turbo run typecheck test` (34 tasks) and `npx biome check packages` pass.
