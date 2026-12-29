# BELOW U4: `kernel/credentials`, sealed secrets and confirming a password

## Done

1. **Sealed secrets** (A K4, F B11). A package declares its purposes (`declareSecretPurpose`, naming the classes of caller in whose calls a secret may be opened) and is bound once by the composition root (`bindSecretsPackage`). Through its hold it calls `keepSecret`, `sealedSecrets` (never the secret, its length or digest), `openSecret` and `destroySecret`. `src/seal.ts` holds the cryptography, `src/sealed.ts` the rest, and the new table is `sealed_secrets`.
2. **Confirming a password** (F B12). `startCredentials` also returns `confirmPassword`, which the composition root gives to the packages whose acts ask for it. It answers for the caller's own session only and keeps nothing.

Unfilled defaults withhold, each with a test. No live key: `seal_key_missing`. A caller with no session: `not_a_session`. An undeclared purpose or class: refused.

## Tests

`pnpm turbo run typecheck test --filter=@civicsmith/kernel-credentials`: 88 pass, 0 fail. `biome check` on the package is clean. `canon stale` was not run (it needs `npm ci` in `tools/canon`); the new citations' titles were copied from `canon show`.

- Old `capture-sources/credentials.test.mjs`, 23 tests: the behaviour of 7 is kept, rewritten to the contract (never shown back or held in the clear, no key, withdrawal, bound to its row, revocation). The other 16 are dropped here: host matching, scopes, own hosts, who may supply or see, paging and purge by project are `intake/fetch`'s to port; the check tables and wording are old process.
- Old `ai-accounts`: the 3 sealing tests kept (sealed at rest, no key, the group key moved or under another secret). The rest is `slice/ai-accounts`'.
- Added: 17 cases in workerd (15 `sealed`, 2 `confirm`), the kept behaviour among them.

## Contract changes

No other package imports this contract today, so no notice is due and no dependent needed a type check.

- `startCredentials` takes an optional sixth argument, `sealKey`. `CredentialsStarted` gains `sealed` and `confirmPassword`.
- New: `PasswordConfirmer`; `SealedSecrets`, `SecretPurpose`, `SecretsHold`, `SealedSecretId`, `SealedSecret`, `SecretToKeep`, `OpenedSecret`, their functions and refusal codes.
- `Credentials.stillActive` (internal) now also destroys a deactivated member's own sealed secrets.

## What others must do

- **Composition root**: bind a Worker secret of at least 32 random characters as `sealKey`, set once and never replaced (`49xw68`); bind each keeping package; hand out `confirmPassword`.
- **`kernel/store`** (U2.2): when tables state an export class, `sealed_secrets` is "never", as are this package's other secret-bearing tables. Whichever branch merges second adds it.
- **The other change to this package** (U3): expect small overlaps in `contract.ts`, `src/start.ts`, `src/tables.ts`, `CLAUDE.md` and `test/workers/support.ts`. If an AI credential's principal moves out of `ai_credentials`, `callersOwn` in `src/sealed.ts` must follow.
- **Keeping packages** judge who may keep, see and destroy the team's secrets, and, where a purpose names the scheduler, whose work a member's own secret serves. A source login's purpose must not name the scheduler (`drdgpk`: never unattended).

## Notices

None were open for this package.

## Decisions (technical), with tradeoffs

1. **AES-256-GCM, key by HKDF-SHA-256 per keeping package**, a fresh random 96-bit nonce each time. Additional data: id, owner, purpose, member, subject, who kept it and when. A moved or altered row does not open; the entry can therefore never be edited, only destroyed and kept anew.
2. **A key under 32 characters counts as not set.** HKDF does not strengthen a weak key. The cost is that a short key shows up only as a refusal.
3. **Another key and tampering answer alike** (`secret_unreadable`), since the cipher cannot tell them apart.
4. **The kernel enforces whose a member's own secret is**, not only its owner: that member's session, or an AI credential minted for them. The scheduler acts for no one, so there the owner answers.
5. **`member: null` means the team's**, not the word "team", which could be read as a handle.
6. **Deactivation destroys a member's own secrets** (as the old code did); the entry stays. It happens when credentials next meets the member or the secret, since authority signals no deactivation.
7. **Keeping and destroying commit by themselves**, because encryption is asynchronous and a transaction is not. If the owner's own write then fails, an unreferenced secret remains; its owner finds it in the listing.
8. **`openSecret` answers a value with `reveal()`** that prints and serialises as nothing, so a stray log or answer does not carry the secret.
9. **`confirmPassword` is a function given by the composition root, not an op**, so it is not a password check offered at the door.

## Not verified

The hosting platform's and MDN's documentation could not be read (`developers.cloudflare.com` and `developer.mozilla.org` are outside this session's network). The calls were instead checked against the pinned `@cloudflare/workers-types` and by running them in the pinned workerd. How long the platform's own backups hold a destroyed secret's encryption was therefore not looked up; they would hold the encryption only, never the key.

## Questions (not raised; followed as recommended)

- **`f1tz9m`, for Bob** (it changes what a member is refused): should wrong passwords given at a confirmation count towards the pause? The entry names only signing in, recovery and reset links, so confirmation, like `changePassword` and authority's confirmation today, is not capped: someone holding an open session can try passwords without limit. Recommend counting all three under the same cap. Not done, because it needs the canon changed and a new refusal code.
- **`1yvbjm` against `b0zwn2`, technical**: the step says the account is kept sealed; the later rule says a provider key is never kept by the application. Recommend, as survey F Q4 does, that only a sign-in token is sealed here and the step is reworded. The contract names a sign-in token, not a provider key.

## Fixes

From the blind verifier's findings (`below-secrets-verify.md`): 10 fixed, 0 rejected. `pnpm turbo run typecheck test --filter=@civicsmith/kernel-credentials`: 94 pass, 0 fail.

- **V1, fixed as far as the canon allows.** The contract now says that a confirmation is neither counted nor stopped by the pause, and a case shows both. Counting it needs `f1tz9m` changed (see Questions above).
- **V2, fixed.** What the sealed secrets and a hold carry is private at run time and read only inside `src/sealed.ts`; a forged hold throws.
- **V3, fixed.** Binding a purpose that `declareSecretPurpose` did not make throws, as forged sealed secrets do; a class that is no class of caller is refused `secret_purpose_malformed`.
- **V4, fixed.** Secrets of a purpose the package no longer names are still listed and can be destroyed; they open to no one (`secret_class_refused`).
- **V5, fixed.** The entry and its row state `destroyedBy`, `null` where the member's deactivation destroyed it. What credentials ends for a deactivation (sessions, AI credentials and reset links too) is now written as `package:credentials`, not under the member's name (`mva30j`).
- **V6, fixed.** Confirming, keeping and opening a member's own ask, after their last wait, whether the session or AI credential still stands; confirming also asks whether the password was replaced.
- **V7, fixed.** The bounds count characters (code points), and the contract says that half of a surrogate pair is refused.
- **V8, fixed.** Cases added for (a) to (f); (a) now scans every table of the object, and inspects with hidden properties shown.
- **V9, fixed.** The four comments say what is now so.
- **V10, fixed.** `PasswordConfirmer` stands at the end of the sessions and passwords section.

Contract items changed (no package imports this contract today): `SealedSecret` gains `destroyedBy`; `sealedSecrets`, `destroySecret` and `openSecret` treat a dropped purpose as V4 says; `declareSecretPurpose` and `bindSecretsPackage` judge as V3 says; the bounds of `SecretToKeep` are counted as V7 says; `PasswordConfirmer` moved and answers as V6 says. Statements only: `SecretMalformed`, `SecretNotCallers`, `SecretAbsent`, `SecretClassRefused`, `SecretPurposeMalformed`.

For the merge with U3 (`claude/below-run`), whichever comes second: minting there answers no secret, so the cases in `test/workers/sealed.cases.ts` and `confirm.cases.ts` that present a minted credential must take a run's bearer; and `callersOwn` in `src/sealed.ts` can use the `live` test that branch adds to `src/ai.ts`.

Seen and left, as it was there before this change: `changePassword` does not ask again, after its derivations, whether the session still stands.
