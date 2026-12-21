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
