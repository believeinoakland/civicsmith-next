# `fleet/keyholder`: the blind verification

22 December 2026, on `7126be1`. Paths are under `packages/fleet/keyholder/`. The package's own tests were not run. "Probed" means a case of my own, run in workerd over `test/workers/world.ts`, or the bundled program run beside a small main program in Miniflare. "Read" means found by reading alone. The builder's note (`keyholder-port.md`) was opened by mistake with other files; every finding below rests on the code, the contract, the canon and the providers' pages.

**Held under probing:** the named entrypoint answers through a real service binding, and the public address answers 404 to its requests; sign-in, confirm, call and disconnect work across the two programs. No token reached the main program except by V6. No path to another host or another connection's token was found, and two renewals at once make one request. **Not judged:** `auth.openai.com` could not be reached, so its published configuration and keys were not read.

## Defects

**V1. A connection disconnected while its sign-in is being finished comes back, and its token is then never dropped, withdrawn or kept alive.** `src/connection.ts:133-151, 169-196, 387-399`
- *Wrong:* `finish` removes the ticket and then waits for the provider. A `disconnect` in that time erases everything, but `keep` afterwards stores the token without looking. `deleteAll` also took `name`, without which `alarm` returns at once.
- *Probed:* disconnected during the exchange, it answers `nothing-held`; the browser still brings a receipt and `state` is `awaited`. After the hour, and an alarm, `given` is still stored and nothing was withdrawn. Confirmed instead, it is `held`, and 16 days on the alarm has renewed nothing, so the sign-in lapses.
- *Breaks:* contract, `disconnect` ("Erases a connection, and all that was being done to make it"), `Disconnected` ("the keyholder holds nothing of it any more"), `confirm` ("dropped, and withdrawn"), `call` ("renewed in time by the keyholder itself"); `9wkf8f`.

**V2. A second sign-in overwrites a token that waits for its receipt, and the first is never withdrawn.** `src/connection.ts:143`
- *Probed:* two sign-ins finished and neither confirmed, nothing in use. After the lapse only the second's renewing token was withdrawn.
- *Breaks:* contract, `confirm` ("A token not confirmed within 15 minutes is dropped, and withdrawn with its provider where that can be done").

**V3. The receipt of an earlier connecting still serves after a later one is begun.** `src/connection.ts:281-321, 346-355`
- *Wrong:* `begin` replaces `awaited` and leaves `given`.
- *Probed:* sign-in one returned, sign-in two begun, receipt one confirmed: `held`.
- *Breaks:* contract, `begin` ("One begun earlier for the same connection lapses").

**V4. A connection can be given another provider's token.** `src/connection.ts:286-287, 346-355`
- *Wrong:* the provider is compared only when a connecting begins, against what is held then. `keep` and `confirm` do not compare.
- *Probed:* a ChatGPT sign-in returned but not confirmed, one for `openrouter` begun, the first confirmed, the second returned and confirmed: the connection now holds `openrouter`, and the ChatGPT token was overwritten without being withdrawn.
- *Breaks:* contract, `OtherProvider` ("Another account is another connection").

**V5. Someone who declines at OpenRouter is told the ticket is unknown.** `src/browser.ts:32`, `src/providers.ts:68-94`
- *Wrong:* the connection is found only by `state`. OpenRouter's page, which the row cites, says of `state`: "Not returned when the user denies access". So `declined` cannot be given for that row, and the connection is left out.
- *Probed:* a return with no `state`, with or without `error=access_denied`, gives `{ refused: "ticket-unknown" }`. The stand-in never leaves `state` out.
- *Breaks:* contract, `GiveCode` `declined`.

**V6. A token the provider repeats inside JSON with its characters escaped is given to the main program.** `src/withhold.ts:7-45`, `src/main-program.ts:122-129`
- *Wrong:* only the token's exact bytes are looked for. JSON may write `/` as `\/`, and must escape `"` and `\`. `isToken` takes every printable character, so an entered token may hold any of them.
- *Probed:* with `hf_ab/cd/ef+gh` entered and an error body quoting `hf_ab\/cd\/ef+gh`, the main program received it whole. It needs a provider that echoes tokens and escapes, and a token holding such a character.
- *Breaks:* `mwzw51`; contract, `ProviderAnswer` and `Keyholder` ("No answer of any holds a token").

**V7. A call's `headers` hold one that is not the provider's.** `src/main-program.ts:123`, `src/client.ts:193`
- *Wrong:* the keyholder's own `cache-control: no-store` is given on as if the provider had sent it.
- *Probed:* the provider sent `cache-control: private`, which no row names; the caller got `no-store`. `test/workers/call.cases.ts:48` takes the header out before comparing, so the test hides it.
- *Breaks:* contract, `ProviderAnswer` ("those of its headers the row names").

**V8. A failed reconnection withdraws its tokens beside the one in use.** `src/connection.ts:194, 244`
- *Wrong:* the alarm avoids this on purpose, since some providers "would end" the token in use with it (lines 404-406). `finishSignIn` and `renewNow` do not. Whether OpenAI ends one with the other was not found on its pages.
- *Probed:* a connection held, the same account signing in again, the provider's keys not answering: the person is told `provider-unavailable`, and the new sign-in's renewing token was withdrawn while the old one was in use.
- *Breaks:* contract, `begin` ("a token already held serves until the new one is confirmed").

**V9. A bad client secret is reported as a bad registration.** `src/settings.ts:18, 38-39`
- *Probed:* `CLIENT_SECRETS` `{"huggingface":5}` with a good registration gives `not-installed` with `REGISTRATIONS`. With no registration it is accepted unnoticed.
- *Breaks:* contract, `Unanswered` `not-installed` ("installed without this setting, or with one it cannot use").

## Gaps

**V10. A client id kept from before is used again even when it cannot serve.** `src/connection.ts:275-276, 286, 295`
- *Probed:* (a) with the registration changed from `client` to `self`, the next sign-in sends the team's `oaiapp_team` with the return address `127.0.0.1`, not registered for it. (b) In `self`, once the provider refuses the issued client (`invalid_client`), every new sign-in uses it again and gives `registration-refused`. Only disconnecting frees the connection, and no code says so.
- *Breaks:* contract, `Registration` `self` ("each person's sign-in registers the installation") and `RegistrationRefused` ("the installation's to mend, not the person's"), which is not so here.

**V11. An issued client id is lost when the sign-in fails after registration.** `src/connection.ts:178-195`
- *Probed:* the callback brought `issued-1` and the exchange answered 503; the next page asks for `dynamic_agent_client` again, leaving one more registration in the person's account.
- *Breaks:* OpenAI's sign-in page ("start a fresh authorization with the issued client ID retained for this attempt"); the code's own comment at line 275.

**V12. After a sign-in has ended, the same connection takes another account.** `src/connection.ts:60, 213-215, 260`
- *Wrong:* `Ended` drops the account's id, so `prove` has nothing to compare. The comment on `Ended` says it keeps "enough to make it again as the same one". With the sealing key changed the comparison is passed over too (read).
- *Probed:* `account-1` ended by `invalid_grant`, then `account-2` signed in on the same connection: held.
- *Breaks:* contract, `ConnectionName` ("new for each account connected") and `OtherProvider` ("Another account is another connection"). For `openrouter` and `huggingface`, whose rows name no identity, an account is never compared; the contract does not say so.

**V13. The token replaced by a confirmed one is dropped without being withdrawn, and nobody is told.** `src/connection.ts:346-355`
- *Probed:* the same ChatGPT account connected twice: no withdrawal. For `openrouter` each reconnecting leaves a lasting key in the person's account.
- *Breaks:* `confirm` says only "in place of any held before". Withdraw it where that is safe, or say in the contract and the answer that it stays with the provider.

**V14. An oversized form leaves the person on an empty page.** `src/browser.ts:36-37, 51`
- *Probed:* 33,000 characters given with a good ticket answer 400 with no address to go on to. `test/workers/worker.cases.ts` holds this as right.
- *Breaks:* contract, `Begun` ("Each way ends with the browser sent on to the main program's own address") and `token-malformed`.

**V15. A connection whose token can never open again is told as `held`, and wakes every hour for good.** `src/connection.ts:357-361, 408-416`
- *Probed:* under another sealing key `state` answers `held`; the idle renewal gives `token-unreadable` and is set again an hour on, each time. `registration-refused` does the same (read).
- *Breaks:* contract, `ConnectionState` ("the token held no longer serves ... to be connected again") and `token-unreadable` ("The account is to be connected again").

**V16. A header that repeats the token is left out, where the contract says `***` stands in its place.** `src/main-program.ts:126`
- *Read; `call.cases.ts:71` tests the leaving out.* Say it in `ProviderAnswer`.

**V17. Contract promises untested or tested weakly.** `test/`
- `world.ts:157` hands a signal that never fires, so the wait limit on a provider's sign-in (`SIGN_IN_WAIT_MS`) is unproved.
- `request-unknown` is tested on the raw binding only; the client's reading of it, with `field` and `build`, is not.
- Two calls refused with 401 at once sharing one renewal; only the near-its-end case is tested.
- A receipt of another connection (`ReceiptUnknown`); `other-account` after an end (V12); a renewing `huggingface` sign-in, since the stand-in gives it no renewing token; `ES256`.
- No case disconnects while the code is exchanged, or leaves a token waiting while another comes (V1 to V4).

## Standard

**V18. The public address stands against `e5y0g4` as written.** `src/worker.ts:89-91`, `test/workers/worker.cases.ts`
- `e5y0g4`: a fleet member "is reached only through the main program's binding to it". `rkzt3a` and `wrnn3d` need the browser to reach the keyholder. The code cites `e5y0g4` as met. It is the canon's to settle, not the code's.

**V19. A comment carries a date and how the rows were chosen.** `src/providers.ts:1-3`
- "read 22 December 2026"; "neither has one whose published words stand against this use". *Breaks:* `253mer`.

**V20. The ids are plain text, so one passes for another.** `contract.ts` (`ConnectionName`, and the `receipt`, `provider` and `route` parameters)
- `confirm({ connection: receipt, receipt: connection })` compiles. *Breaks:* `z4kz1j` ("Ids have distinct types"). `found/jurisdictions` and others brand theirs.

**V21. A citation stands above the doc comment, not directly above its declaration.** `src/worker.ts:39-41`
- *Breaks:* `n51h7f`. The rest of the package puts it between the two.

**V22. `token-malformed` is told short of what is refused.** `contract.ts` (`GiveCode`), `src/sign-in.ts:29-30`
- The contract says length and spaces; the code also refuses every character outside printable ASCII, and a test holds it to that. *Breaks:* `xh1y8s`.
