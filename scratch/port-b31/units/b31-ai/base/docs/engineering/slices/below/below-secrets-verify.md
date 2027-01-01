# Blind verification: `kernel/credentials`, sealed secrets and confirming a password (BELOW U4)

Read: the contract, `src/`, `test/`, the canon entries the package implements and cites, the parts used of its dependencies' contracts, and the four standards groups. `below-secrets-port.md`, the builder's report, was read early on, so this verification was not wholly blind; it raises V1 itself as a question for Bob, and the other findings rest on the sources and probes alone. The package's tests were not run. The probes were eleven cases of my own in workerd, kept outside the repository.

**Counts.** 0 defects, 8 gaps, 2 standard findings.

**Held.** By probe: the secret and its key appear in no table or inspection tried, and a member deactivated and back while their secret is being sealed is refused with nothing kept. By reading the code: no refusal, thrown error or log line in `src/` carries either; encryptions swapped between rows, members or packages do not open, nor does anything sealed under another key (the existing tests show both); a secret destroyed while it is being opened is not handed over. Clock and randomness are passed in, no module-level state is mutable, and no promise is left unawaited. Every citation's title matches the canon. Nothing foreign was brought in: no old ids, `TODO`s or SQL outside the store's handle.

**Not verified.** Whether the platform's backups keep a destroyed secret's encryption. The platform's documentation was not consulted.

## V1 · gap · packages/kernel/credentials/src/sealed.ts:288-294; packages/kernel/credentials/contract.ts:191-200

The password confirmer has no cap on wrong guesses. It neither calls `claim` nor counts a refusal, and it answers while signing in to that account is paused. Whoever holds an open session can guess the member's password without limit, serially or in parallel, through any act that asks for a confirmation. Neither the doc comment nor a test states this. The settled scope rule names only signing in, recovery and reset links, so this is not a plain breach of it; `changePassword` and authority's own confirmation were already uncapped. Settling it needs Bob's ruling on f1tz9m; until then the contract should say that a confirmation is not counted.

**Evidence.** Probe: 25 wrong passwords one by one and 25 at once all answered `password_wrong`; the counted attempts stayed 0; the right password was then confirmed. After 11 refused sign-ins on ann the last answered `sign_in_paused`, and `confirmPassword` still answered ok.

**Breaks.** canon 6gywwn, f1tz9m, 87qk7q (designed to function under active opposition).

## V2 · gap · packages/kernel/credentials/src/sealed.ts:34-42, 59-68, 90-103

A package's hold carries the whole mechanism in public fields. `hold.sealed` is the `Sealed` object, with credentials' own store handle (`cr`), the seal and the set of bound packages. A keeping package that casts its hold can therefore bind itself as any other owner and open that owner's secrets, or read credentials' password rows. Only the type hides this. The contract says the hold "reaches no other package's". `kernel/instance` keeps such fields private at run time (`#store`), as this change does for the key and the opened text; ops' and dimension's holds use the same `instanceof` check.

**Evidence.** Probe: from fetch's hold, `hold.sealed.bound.delete(SAFETY)` then `bindSecretsPackage(hold.sealed, SAFETY, ...)` gave a hold that opened file safety's secret; `hold.sealed.cr.password("fay")` answered a row. It takes a deliberate cast. The key itself did not appear in any inspection of the hold.

**Breaks.** contract.ts:570-571 (`SecretsHold`); BELOW U4.1 ("only to the package that owns its purpose").

## V3 · gap · packages/kernel/credentials/src/sealed.ts:81-103

`bindSecretsPackage` does not check that a purpose was made by `declareSecretPurpose`, though the contract says it is made only there and the function does check the sealed secrets that way. An object literal binds with a malformed name, and its class list is not frozen, so it can be widened after binding. `declareSecretPurpose` also accepts a class that is not a caller class.

**Evidence.** Probe: `{ owner, name: "Bad Name", opensFor: ["stranger"] }` was bound, kept a secret and opened it for a stranger. `declareSecretPurpose(F, "x", ["wizard"])` answered ok.

**Breaks.** contract.ts:551-567 (`SecretPurpose`, `SecretPurposeMalformed`).

## V4 · gap · packages/kernel/credentials/src/sealed.ts:165-172, 220-228, 275-285; packages/kernel/credentials/contract.ts:648-650, 685-694

Secrets of a purpose the package no longer declares are stranded. Once a release drops or renames a purpose, its secrets are not listed and cannot be destroyed (`secret_absent`), while their encryption stays in the table. No contract item reaches them; only the deactivation of the member who owns one clears it, and a team secret is never cleared. The contract does not warn the keeping package to destroy a purpose's secrets before dropping it.

**Evidence.** Probe: a team secret kept under `source_login`, then a restart binding the same package with another purpose only: listing answered 0, `destroySecret` answered `secret_absent`, and the row's `sealed` was still not null.

**Breaks.** BELOW U4.1 ("destroy it"); drdgpk ("withdrawable").

## V5 · gap · packages/kernel/credentials/src/sealed.ts:142-151, 153-162, 275-285; packages/kernel/credentials/contract.ts:599-611; packages/kernel/credentials/src/tables.ts:95-104

Who destroyed a secret is not stated. `destroySecret` takes the call's context, but neither the row nor the entry names the destroyer, while `keptBy` names the keeper and this package's reset links and AI credentials keep who closed or revoked them. The caller reaches only the store's commit row, which does not name the secret. A destruction caused by a deactivation (`settle`) is written there under the member's own name, though the member did nothing, and the entry cannot tell the two apart.

**Evidence.** Probe: fay destroyed ann's own secret; the entry answered shows `keptBy: "ann"` and an instant, and nothing of fay. `settle` calls `destroyRow(cr, member, ...)`.

**Breaks.** canon xx89t3 (every authored act is attributed).

## V6 · gap · packages/kernel/credentials/src/sealed.ts:130-140, 244-273, 288-294

Access that ended after the call was admitted is not asked again on two paths, although `keepSecret` asks again for exactly that reason. `confirmPassword` confirms for a member deactivated, or signed out everywhere, since admission, and confirms the old password when it was changed during the derivation. `openSecret` opens a member's own secret for an AI credential revoked since admission, because `callersOwn` reads the row but only its principal. The reach is one call's length.

**Evidence.** Probe: `confirmPassword` answered ok after `signOutEverywhere`, after `deactivateMember`, and with the old password when `changePassword` landed mid-derivation. `openSecret` with the context of an AI credential revoked by its member answered ok.

**Breaks.** canon szpcqh (deactivation ends access); contract.ts:191-194 (`PasswordConfirmer`).

## V7 · gap · packages/kernel/credentials/src/sealed.ts:174-176; packages/kernel/credentials/contract.ts:616-617

The bounds are counted in UTF-16 units, not characters, and text holding a lone surrogate is refused; the contract says only "text of 1 to 16,384 characters". A secret within the stated bound can be refused with `secret_malformed`. The subject's 500 characters are counted the same way.

**Evidence.** Probe: 8,192 key emoji were kept; 8,193 of them, half the stated bound in characters, were refused `secret_malformed`.

**Breaks.** contract.ts:616-617 (`SecretMalformed`), 622-624 (`SecretToKeep`).

## V8 · gap · packages/kernel/credentials/test/workers/sealed.cases.ts:84-106, 128-143, 242-259, 271-304; packages/kernel/credentials/test/workers/confirm.cases.ts:8-32

Promises no test shows: (a) that a planted secret reaches no table outside credentials' own and shows in no inspection (`everything()` reads this package's tables only, and the opened value is tried only with JSON and String); (b) that who kept a secret and when are bound to the encryption; (c) that a second purpose of the same name but wider classes is refused; (d) that a key of exactly 32 characters is accepted, only 31 being tried; (e) that a purpose without the assistant's class refuses an AI credential; (f) that destroying asks nothing about whose the secret is, as the contract says. Probes for (a), (b) and (c) passed and (f) held, so these are gaps in the tests, not in the code; (d) and (e) were read in the code only.

**Evidence.** Probe: all 45 tables of the object held neither the secret nor the key; `inspect` with hidden properties of the opened secret showed no secret, and of the hold and of what `startCredentials` returns showed no key; altering `kept_by` or `kept_at` gave `secret_unreadable`; the same-named purpose gave `secret_purpose_not_owned`.

**Breaks.** canon 2nzkzj; contract.ts (`startCredentials`, `OpenedSecret`, `SecretPurpose`, `destroySecret`); survey F's provider-credentials row (keep the scan for a planted secret).

## V9 · standard · packages/kernel/credentials/src/tables.ts:106-107, 24; packages/kernel/credentials/src/credentials.ts:109-112; packages/kernel/credentials/src/secrets.ts:6

Comments the change made untrue. The attempt key is no longer "the one secret held that no one was issued", now that outside secrets are held. "A credential is who may act, never the record's content" is given as the reason purge keeps every table, but a sealed secret is not who may act here and its subject is free text from its owner. `issuedBefore` lists sessions, AI credentials and reset links but now also judges sealed secrets. `secrets.ts` types WebCrypto "for the one derivation this package makes", and `seal.ts` makes a second.

**Evidence.** Read against `SEALED_SECRETS`, `settle` and `Seal.#derived`.

**Breaks.** canon 253mer (a comment says how and why, or a warning a reader would miss), rgtx4a (every change leaves a package conformant).

## V10 · standard · packages/kernel/credentials/contract.ts:191-203

`PasswordConfirmer` is declared in the section of refusal codes, between `password_wrong` and `reset_used`, with no blank line before `ResetUsed`. A function type two packages will read is placed where only codes are listed.

**Evidence.** Read: line 200 ends the type and line 201 begins the next code's doc comment.

**Breaks.** The contract's own style, which BELOW U4's task says to follow.
