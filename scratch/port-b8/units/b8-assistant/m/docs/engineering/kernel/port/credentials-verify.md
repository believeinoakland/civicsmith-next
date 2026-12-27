# `kernel/credentials`: blind verification

Verified against the contract (`packages/kernel/credentials/contract.ts`), the canon entries the package implements and cites (a2h1hd, 12hc13, dv6jwe and their children, plus every key cited in `contract.ts`, `src/` and `test/`), the contracts of `kernel/ops`, `kernel/store`, `kernel/authority` and `found/signatures`, the standards groups 8d8r8x, t0er24, sb2bzx and emxdxn, the decisions in `docs/engineering/kernel/contracts/g4-authority-credentials-instance.md` and harvest map §6 items 203, 220, 227, 237, 249 and 255, the three open notices on a2h1hd, and the old code (`bio-plane/src/credentials`, `bio-plane/src/tokens.mjs`).

Checks: `pnpm turbo run typecheck test --filter=@civicsmith/kernel-credentials --force` passes (44 tests), and `npx biome check packages/kernel/credentials` is clean. Every citation's title matches its entry's current title.

I ran the probes as extra workerd cases outside the worktree (`/tmp/claude-0/s/828311530157/scratchpad/probe/probe.cases.ts`, using the package's own `test/workers/support.ts`).

Verified as holding, with no finding:
- Every secret is stored only as a digest and returned only once: session, AI secret, reset link and recovery codes.
- `liveToken` treats a blank or published token as not set. The digests match the old list.
- Sign-in runs exactly one PBKDF2 derivation for an unknown handle, a malformed handle, a wrong password and a right one. The probe counted `deriveBits` calls: 1, 1, 1, 1.
- Recovery gives one answer whatever does not match.
- Only an administrator issues or withdraws reset links.
- The resolver's five classes behave as the contract says. An AI credential never resolves as a session. The operator's token resolves to the operator's class, compared as a digest in constant time. Probes, and bearer tokens in a member's name, resolve as `credential_unknown`.
- `keyStanding` answers correctly for pending, revoked, inactive-member and unknown keys.
- The scheduler's credential admits only by identity.
- The clock and randomness are passed in. There is no module-level state other than V6, and no lost promises.
- No old ids, `TODO`s or old comments were brought over, and all SQL goes through the store's handle.

## Findings

### V1: defect. A reset link "withdrawn" by deactivation works again after reactivation
- Where: `packages/kernel/credentials/src/passwords.ts:103-116` (`liveLink`, line 115); test `test/workers/sessions.cases.ts:232-234`.
- What is wrong: deactivation does not withdraw the link. `liveLink` only hides it while the member is inactive, and the row stays `state = 'open'`. Once the member is reactivated, the link sets a new password and ends the member's sessions. `withdrawResetLink` also still finds it open.
- Evidence (probe P1):
  1. An administrator issues a link for `bob`, then deactivates `bob`.
  2. `resetPassword` answers `reset_withdrawn`.
  3. After `reactivateMember`, the same link answers `accepted`.
  4. Probe P4: after deactivation, `withdrawResetLink` for `bob` answers `accepted`, so the link was never withdrawn.
  5. The case at sessions.cases.ts:234 asserts "deactivation withdraws the member's link" but only checks while `bob` is inactive.
- Source: the contract's `ResetWithdrawn` ("The reset link was withdrawn") and 91cyry (a withdrawn link says so). It also contradicts the code's own comment at passwords.ts:103-104. The old code refused a link for an inactive member for good (harvest map §6 item 220).

### V2: defect. A deactivated member's sessions are renewed while refused, and resume on reactivation; so do their AI credentials
- Where: `packages/kernel/credentials/src/resolver.ts:249-256` (`renewSession` at line 255, before sight is asked); `resolver.ts:264-275`.
- What is wrong:
  - The resolver never asks whether the session's member is active. It renews the session's term (a write) every time it is presented, even while the member is deactivated and the sight producer refuses every call. When the member is reactivated, any session signed in before the deactivation is live again, including one that someone kept presenting during the deactivation.
  - The same holds for an AI credential minted before the deactivation.
  - The old code ended the member's sessions and revoked their AI credentials when the member was revoked.
- Evidence:
  - Probe P2: `bob` signed in, was deactivated, then presented the session every 11 hours four times. Each call was refused `sight_member_inactive`, yet `used_at` and `ends_at` moved forward (stored row `ends_at` 2026-12-23T17:30Z, 44 hours on). After `reactivateMember`, the old session resolved as `bob`.
  - Probe P3: an AI credential minted by `bob` was refused `sight_member_inactive` while he was inactive and resolved `ok` after reactivation.
- Source: szpcqh ("Deactivation ends access"); authority's `SightMemberInactive` ("deactivation ends access on the next call"). A sign-in from before the deactivation should not outlive it.
- Fix: at the least, do not renew, and end the session, when `cr.active(member)` is false. A complete fix needs a way to learn of a deactivation, which no contract item gives credentials today. If one is needed, raise it as a notice on `kernel/authority`.

### V3: defect. `registerOwnKey` does not tell every administrator
- Where: `packages/kernel/credentials/src/keys.ts:44-61` (the comment at line 44 says "every administrator reads it on the roster"); `contract.ts:297-298`.
- What is wrong: the contract promises "every administrator is told" for `registerOwnKey` and `registerMemberKey`. The code tells no one: an administrator only sees the key if they open the roster. `KeyEntry` carries no notified list, and no test covers the promise. The code comment quietly narrows the promise to something weaker.
- Source: the contract's `registerOwnKey` and `registerMemberKey`; gaf559 ("Every administrator is named in the registration's notified list; an item in their feed offers the revoke"); 3k91tn ("Every administrator is told of a self-registered key").
- Fix: if credentials cannot reach the feed from its tier, raise a flaw notice on its own contract so the promise says who tells administrators. Do not narrow it in a comment.

### V4: defect. A run over a question accepts any id that is not a project's, so the kind is never matched to the item
- Where: `packages/kernel/credentials/src/args.ts:131-148` (lines 145-147).
- What is wrong: `{ kind: "question", item }` is accepted for an id of any kind except `PROJ`, for example a finding's id. Nothing checks that the item is a question, or that the principal can see it.
- Evidence (probe P6): `openRun` with `{ kind: "question", item: "FIND-2026-abcdefgh12345678" }` was accepted and stored a run.
- Source: 388sqf ("The context kind a run names must equal the type of the item it names; a mismatch is refused, and an id the caller cannot see answers as absent"); the contract's `ContextAbsent`.
- Fix: the comment admits that no contract below credentials declares the question's id kind. That is a contract flaw to raise as a notice, not a reason to accept every other kind.

### V5: standard. The handle rule is copied from `kernel/authority` instead of using its contract item
- Where: `packages/kernel/credentials/src/args.ts:25-34` (`HANDLE`, `handleOf`).
- What is wrong: credentials keeps its own copy of authority's handle regex (`/^[a-z0-9][a-z0-9-]{1,40}$/`, the same text as `kernel/authority/src/values.ts:20`). Authority exports `parseHandle` in its contract. Using it, and treating `handle_reserved` as the founder's own handle, keeps one rule.
- Source: rzqj80 (every use of another package names an item of its contract); notice `nqbxv3m2r` ("judge handles by the same rule"). The copy will drift when authority's rule changes, and no notice would reach this code.

### V6: standard. `PUBLISHED_TOKENS` is a mutable module-level `Set`, and the tests change it
- Where: `packages/kernel/credentials/src/tokens.ts:6-10`; `test/tokens.test.ts:37-43`; `test/workers/resolver.cases.ts:74-85`.
- What is wrong:
  - The exported list is a plain `Set`, typed `ReadonlySet` only at compile time. With a cast, any code can `add` or `delete` a digest. Deleting one makes a published token live again for the rest of the isolate's life, across requests.
  - Two tests do exactly that cast and change the set inside workerd's and Node's module state.
- Source: kr2j97 ("No mutable module-level state outlives a request"); the contract's `PUBLISHED_TOKENS` (a list that can never authenticate).
- Fix: hold the list in a form that cannot be changed, for example a frozen array behind a `has` function. Test the rule with a digest that is already listed, or through a pure helper that takes the list as an argument.

### V7: gap. Nothing tests that a refusal costs what an acceptance does
- Where: `test/workers/sessions.cases.ts:26-47` (sign-in), `:298-335` (recovery); the code is `src/secrets.ts:218-226` and `src/passwords.ts:139-142`, `:260-269`.
- What is wrong: the cases check that every failure returns one code. No case checks that an unknown handle runs the same derivation as a wrong password, which is what keeps response timing from revealing whether a handle exists. Deleting the `NO_SALT` derivation in `matches` would still pass every test. Probe P5 shows the code holds today: one derivation in every case.
- Source: the contract's `SignInRefused` and `RecoveryRefused` ("the answer says none of which"); 2nzkzj (a test proves a promise the contract makes).
- Fix: count `deriveBits` calls (or the derivations made) for an unknown handle, an inactive member and a wrong password.

### V8: standard. A test's name hides what it proves, and a requirement goes uncited
- Where:
  - `test/workers/ai.cases.ts:139-156`: the test named for the AI-credential list also proves that `keyStanding` admits the assistant's class (lines 152-155). It is the only place that admission is proved, and `keys.cases.ts:202` leaves the assistant out of its loop over classes.
  - `test/workers/keys.cases.ts:128-156` proves that only an administrator restores a member's revoked key, but cites nothing. The code that enforces it (`src/keys.ts:51`, refusing to register a held key again) is also uncited.
- Source: c5whws (a test's name says in plain words what it shows; its citation sits above it); jjnbmj (a test cites the requirement it proves; code cites the entry whose change would change it): 3k91tn "Never let a member re-activate their own revoked key; only an administrator does".

### V9: gap. No op says how many recovery codes a member has left
- Where: `contract.ts:247-264` (recovery codes); `src/passwords.ts:237-253`.
- What is wrong: the Recovery codes screen shows "how many are left". Credentials keeps that count (`RECOVERY_CODES.spent_at`), but no op answers it, so no screen can show it.
- Source: btggfk. This is a contract omission, not a code defect: raise it as a flaw on the contract.

### V10: gap (minor). A non-administrator who names another member on the key roster gets an empty list
- Where: `packages/kernel/credentials/src/keys.ts:118-120`.
- What is wrong: the contract says the roster gives "the caller's own to anyone else". A non-administrator who names another member gets `[]`, not their own keys. That is defensible, since it reveals nothing, but the contract does not say so, and the test (`keys.cases.ts:184`) fixes behaviour the contract does not state.
- Source: the contract's `keyRoster`. Either change the code so the answer is the caller's own, or sharpen the contract's wording.
