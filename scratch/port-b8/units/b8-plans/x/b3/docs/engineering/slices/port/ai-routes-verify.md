# `slice/ai-accounts`, how an account connects: verification

22 December 2026, branch `claude/s-ai-routes`, commit a78f133. Read-only: no code was changed, and the package's own tests were not run. Probes ran in workerd over the package's own helpers, with stand-ins for every outside party.

**Result: 8 defects, 7 gaps, 2 departures from the standards.** Most come from two causes: a step remembers only one connecting of its account (V2, V3, V11), and a form's lapse is not kept (V1).

## What held

- No argument, answer, row or log of this package holds a key or a provider's token. The code from a provider's page passes through once, as `fleet/provider-programs` asks, and is not kept.
- The statement names nobody, and is due again after each connecting. Its being carried by several calls at once is stated in the contract.
- `limits_not_told` is refused for a key, a program and both of the keyholder's ways.
- One finishing another's sign-in connects nothing. A sign-in finished twice at once makes one account.
- Every citation's title is the entry's present one. No provider is named in the code; no `TODO`, old id or foreign SQL. Clock and randomness are passed in, and no state is kept between requests.

## Findings

### V1 (defect)

**Where:** `packages/slice/ai-accounts/src/places.ts:32-45,54-58; packages/slice/ai-accounts/src/connect.ts:206,643-644; packages/slice/ai-accounts/src/upkeep.ts:163-164`

A key typed into a form after its place was given up stays in the gateway's store for good, and no row names it. Removing the account, or having a second form, empties the first form's place at once and deletes its KEY_PLACE row, though that form can still be sent until it `lapses`. The upkeep then never looks at the place again. The form's `lapses` is not kept at all, and PLACE_GRACE is still described as a hand-over to the gateway.

**Evidence:** Probes P5 and P6: connect by `key`, remove the account (or reconnect by `key` twice), put the key at the first place while its form is open, let the upkeep run an hour and a day later: the key is still in the store.

**Breaks:** contract.ts, `connectAccount` ("a connecting cut short leaves no key that nothing knows of") and `startAiAccounts` ("it empties the key places ... of accounts removed ... and of what an account presented before"); p5p0rd; t6kyg6; 0aedg9.

### V2 (defect)

**Where:** `packages/slice/ai-accounts/src/calls.ts:145,163-169 with 263-275,299-300`

A late report about the old credential makes the newly connected account invalid. A step's hold carries one `generation`, which every `credential` call moves forward. When one call of the step went out on the old key and a second asked after the account was connected again, the first call's `credential_refused` is taken of the new key. The existing test covers only a hold that did not ask again. The same hold decides whose `no_credit`, `limit` and `down` it is.

**Evidence:** Probe P1: credential, reconnect and confirm, credential again under the same hold, `trouble(credential_refused)`: the account reads `refused`, and serves nothing until connected once more.

**Breaks:** tables.ts:44-45 ("what a provider said of an earlier one is not taken of the present"); pc2n6f (only what the provider does not honor is invalid).

### V3 (defect)

**Where:** `packages/slice/ai-accounts/src/calls.ts:238; packages/slice/ai-accounts/src/openings.ts:55-77`

By the same single `generation`, a statement carried on the old connecting is recorded as carried on the new one, with the old reply. `credential` then stops answering it, so if the new credential's call never went out, its AI is never told.

**Evidence:** Probe P2: credential, reconnect and confirm, credential again, then `count` the first call with its `opening`: the next `credential` answers `opening: null`, and the owner sees the old reply as the new one's.

**Breaks:** pc2n6f; contract.ts, `count` ("recorded once for each connecting") and `reconnectAccount` ("told anew").

### V4 (defect)

**Where:** `packages/slice/ai-accounts/src/openings.ts:72-76`

An objection can be shown with another call's words. Calls that go out together may each carry the statement. If the first reply is no objection and the second is, `reply` keeps the first and `objected` becomes true, so the owner is told that the AI objected with "Understood." The objection's own words are lost.

**Evidence:** Probe P3: two counts under one hold, "Understood." (no objection), then "I object to this." (objection): `aiAttention` answers an objection whose reply is "Understood."

**Breaks:** pc2n6f ("recorded, with any reply"; "An objection from the AI is shown to the account's owner"); contract.ts, `OpeningGiven`.

### V5 (defect)

**Where:** `packages/slice/ai-accounts/src/attention.ts:69-71; packages/slice/ai-accounts/src/openings.ts:41-52`

An objection its owner has not seen vanishes when the account is connected again, because only the present connecting's opening is looked at. The same holds for an objection reported after the account was connected again. The row stays in OPENING, and nothing answers it.

**Evidence:** Probe P4: count an objection, reconnect and confirm, then `aiAttention`: empty, never marked seen.

**Breaks:** pc2n6f; contract.ts, `AiAttention` ("told once ... answered until the caller marks it seen").

### V6 (defect)

**Where:** `packages/slice/ai-accounts/src/calls.ts:236`

When the account is removed while the call carrying the statement is out, that it was sent, its reply and its objection are all dropped: `count` returns before `putOpening`, though it does count the call.

**Evidence:** Probe P9: credential, `removeAccount`, count with an `opening`: no table holds the reply.

**Breaks:** pc2n6f ("That it was sent is recorded, with any reply"); contract.ts, `count` (a late call counts though "its account removed").

### V7 (defect)

**Where:** `packages/slice/ai-accounts/contract.ts:607-613; packages/slice/ai-accounts/src/upkeep.ts:173-190; packages/slice/ai-accounts/src/outside.ts:183-197`

The contract says the upkeep ends the sign-ins in providers' programs of members who were deactivated. It cannot: deactivation destroys the sealed holder first, so the sign-in stays in the program for ever. The port report says so; the contract still promises the opposite, and the test that covers a member's leaving checks only the keyholder and the sealed secrets, not `programs.signIns`.

**Evidence:** Probe P13: a member signs in by `program`, is deactivated, and the upkeep runs twice: the program still holds the sign-in.

**Breaks:** contract.ts, `startAiAccounts`; t6kyg6; 2nzkzj. It needs fleet/provider-programs to end a sign-in without its holder, or this package to be told before the holder goes; until then the contract must say what is true.

### V8 (defect)

**Where:** `packages/slice/ai-accounts/src/ranking.ts:43-48`

A member who ranks only their own accounts moves them all ahead of a project's. An unranked project account goes to the end (or just before the team's), after every ranked one, though the usual order has it first. So putting one's own two accounts in order silently makes the member pay for project work. A project account connected later lands behind them too.

**Evidence:** Probe P8: a project's H, own A1 and A2, the team's T, `rankAccounts([A2, A1])`: in the project `paying` is "A2 A1 H T", not "H A2 A1 T".

**Breaks:** contract.ts:1187-1189 ("One left out, or connected later, stands where the usual order has it"); fhxaxx; mpg6yx. If the result is meant, the contract and the screen must say it.

### V9 (gap)

**Where:** `packages/slice/ai-accounts/src/calls.ts:86-90`

A run of another member's is given the keyholder's connection of a member's own subscription. `stillServes` compares the member only for a session, though the assistant's context names whom it acts for (`actsFor`). By a program the same call is refused, since `kernel/credentials` checks the run; before this change it checked every sign-in, so the keyholder's route lost a check. The contract leaves this to the holder of the seam, and says wrongly that the assistant's calls name no member.

**Evidence:** Probes Q5 and Q5b: Bob's run with a hold of Ann's: `hold_absent` by `program`; the connection is given by `keyholder`.

**Breaks:** g9d4dd; 1yvbjm; wrnn3d (either route is to be as safe).

### V10 (gap)

**Where:** `packages/slice/ai-accounts/src/account.ts:87; packages/slice/ai-accounts/src/connect.ts:526-536; packages/slice/ai-accounts/src/upkeep.ts:157-171`

An account whose sign-in the keyholder knows has ended is still answered `held`. The keyholder's `state` gives `ended` with why, and a renewal can fail while nobody works, but only a failed call changes the account. `confirm` also answers when an entered token ends (`endsAt`), and that is dropped, so its owner is never told a day.

**Evidence:** Probe P12: the keyholder no longer holds the connection; two daily upkeeps later `myAi` still says `held`, and `aiAttention` is empty.

**Breaks:** contract.ts:671-673, `Connection` ("or its sign-in ended, so it is invalid"); pc2n6f.

### V11 (gap)

**Where:** `packages/slice/ai-accounts/src/account.ts:275-285; packages/slice/ai-accounts/src/calls.ts:240-246`

What was found of the old credential is said of the new. `tested` stays through connecting again, so a key never tried shows `worked: true`. A test begun on the old key and counted afterwards is written as the new one's, and any late answer from the old key clears the new one's `no_credit`.

**Evidence:** Probes P10, P11 and P14.

**Breaks:** contract.ts, `AiAccount.tested` and `trouble`; 7gsw18 (test, then turn on); tables.ts:44-45.

### V12 (gap)

**Where:** `packages/slice/ai-accounts/src/outside.ts:138-156`

Removing an account whose key was entered but not confirmed answers `atProvider: "nothing"`, so the person is not told that the key may still be good with the provider. The branch for a due place reports as if nothing had been given.

**Evidence:** Probe P7: `connectAccount` by key, key put in the store, `removeAccount`: `nothing`; expected `may_stay`.

**Breaks:** contract.ts, `AtProvider` ("it may still be good there until its owner ends it with the provider, as a key always is"); 0aedg9.

### V13 (gap)

**Where:** `packages/slice/ai-accounts/src/account.ts:88`

A federated account that the deployment stopped naming is told to its owner as broken since the day it was connected, a time at which it worked.

**Evidence:** Probe Q2: connected at 18:00, unnamed at a later start: `reconnect` with `since` 18:00.

**Breaks:** contract.ts, `AiAttention` `reconnect`, `since`. The deployment gives no instant, so the first look that found it gone would have to be kept, or `since` allowed to be unknown.

### V14 (gap)

**Where:** `packages/slice/ai-accounts/src/openings.ts:14-24`

The statement leaves out two uses. It says the account serves questions and work people ask for, and such work while they are away. An account also pays by default for suggestions nobody asked for (once a member has them on), and may be set to explore.

**Evidence:** Read `WHOM` against `AccountUses` (`suggestion` on for a new account) and `Exploring`.

**Breaks:** pc2n6f ("how Civicsmith will use it"). The words are Bob's to change; the port report already plans to show him them.

### V15 (gap)

**Where:** `packages/slice/ai-accounts/test/workers/connecting.cases.ts:120-128,285-307; packages/slice/ai-accounts/test/workers/signing-in.cases.ts`

Promises and codes with no test. (a) Two finishing one sign-in at once (`sign_in_waiting` by the claim); probe Q1 shows it works. (b) `reconnectAccount`'s `way_not_offered`, `key_store_unavailable`, `reference_unreachable`, `federation_absent` and `federation_taken`. (c) `confirmKeyEntered`'s `key_store_unavailable`. (d) `beginSignIn`'s `plan_not_offered`. (e) An account removed while its sign-in is being finished; probe Q4 shows it is undone. (f) The keyholder's `not-installed`, `request-unknown` and `answer-unreadable`, which all become `route_not_installed` by a default branch.

**Evidence:** Searched the cases for each code and act.

**Breaks:** 2nzkzj (a contract's promise is tested); gjgwft.

### V16 (standard)

**Where:** `packages/slice/ai-accounts/test/workers/signing-in.cases.ts ("a member who left has their connection undone, and on return connects the account again"; "a team's subscription is signed in to for the team, and any of its administrators' work opens it")`

Two tests are named for what they do not show. The first ends before any return. The second is run by Ann, who is no administrator; what it shows is that any member's work opens the team's.

**Evidence:** Read the cases.

**Breaks:** c5whws (a test's name says in plain words what it shows).

### V17 (standard)

**Where:** `packages/slice/ai-accounts/src/outside.ts:102-108,115; packages/slice/ai-accounts/src/places.ts:11-12`

Two comments are no longer true. "Where it cannot be opened, nothing here can end it any more" is wrong for a session that ended meanwhile (`not_the_calls`): the upkeep's scheduler context could open the secret, and the code destroys it first, which leaves the sign-in in the program. PLACE_GRACE's "longer than a hand-over to the gateway takes" describes the hand-over this change removed (see V1).

**Evidence:** Read against kernel/credentials/src/sealed.ts:191-201, where the scheduler's class may open any member's secret. No probe.

**Breaks:** 253mer; xh1y8s.

## Probes

P1 to P16 and Q1 to Q9 are not kept in the repository; each finding gives its steps, enough to write the test that proves the fix. One more probe (Q3) left a pending connection with the stand-in keyholder when an account was removed while a sign-in on it was being begun. The real keyholder drops an unconfirmed one by itself, so it is not a finding.
