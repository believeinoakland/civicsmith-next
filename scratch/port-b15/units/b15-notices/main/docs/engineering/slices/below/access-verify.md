# Access, second pass: verification

Commits `57ce2cb` and `713fb02`, read against the canon, the contracts and the task's rows. The packages' own tests were not run. Seven new probes ran in workerd and one in plain Node. The builder's report (`access-port.md`) was opened with the other files, so this check was not fully blind; each finding rests on the source it names, though V2 and V5 are also raised in that report.

## Findings

### V1 (defect) An open session still changes administrators without the member's password
- **Where:** `packages/kernel/credentials/src/passwords.ts:338-355` (`issueRecoveryCodes`); `contract.ts:329-336`.
- **What:** a session alone gets fresh recovery codes, with no password asked. One of them sets a new password through `recover`, and that password then confirms anything. No guess is needed, so the cap never applies. This was so before this change, but it defeats what the change is for.
- **Evidence:** probe: with fay's session only, `issueRecoveryCodes`, `recover` with a code and a new password, sign in, then `endorseAdministrator` with that password: accepted, and ann was added as an administrator.
- **Breaks:** `0ww3af`, whose reason is that a change of who administers "should never rest on a session left open"; and the purpose `PasswordConfirmer` states (`contract.ts:357-363`). Remedy: ask for the password, by `confirmOwn`, before issuing codes. `btggfk` does not mention a password, so a canon question goes with it.

### V2 (gap) One outsider can keep a member from confirming anything, for as long as they like
- **Where:** `packages/kernel/credentials/src/passwords.ts:85-86` (`confirmOwn` claims the same account count as `signIn`).
- **What:** whoever knows a handle can hold that member's account paused from one address with ten wrong sign-ins every ten minutes. Before the change that stopped new sign-ins only. Now it also stops an administrator who is signed in from voting a removal, endorsing or changing their password, and will stop publishing. The builder's report tells Bob "for ten minutes"; it is without end.
- **Evidence:** probe: 180 wrong sign-ins from one address over three hours; fay's right password, tried every minute in her open session, answered `sign_in_paused` 180 times of 180.
- **Breaks:** `87qk7q` (every design choice assumes attempts to disrupt). `f1tz9m` names signing in, recovery and reset links only, so neither the shared count nor the citation has the canon behind it yet. The row asks for the shared count, so this is for the coordinator to put to Bob with the true cost, not for the fixer to change.

### V3 (gap) `OwnerKeyReader` does not say that only projects that have published may be asked about
- **Where:** `packages/kernel/credentials/contract.ts:482-493`; `src/keys.ts:88-99`.
- **What:** `owners` answers for any project it is given, hidden and unpublished ones included. The contract neither says so nor puts the duty on the caller, though the doc comment says that the answer does not tell "of which project". `everyProjectReader` does state its holder's duty. `slice/public-read` states the rule on its own type only.
- **Evidence:** probe: a project that has published nothing, given alone, answers its owner's key.
- **Breaks:** `tsdy52` ("An owner whose projects have published nothing is left out, since the list would tell of a project nobody was told of"); `xh1y8s`.

### V4 (gap) No test shows that a wrong confirmation counts on the member's own account
- **Where:** `packages/kernel/credentials/test/workers/confirm.cases.ts:68-98` and `:100-116`.
- **What:** every attempt in both cases comes from a caller with no source, so the caller's count alone fills and causes each pause. `counted() === 20` shows that two rows are written for each attempt, not whose account the second is under. If `confirmOwn` counted under a wrong account, both cases would still pass, and guesses from changing addresses would be unlimited.
- **Evidence:** read from the cases. The code itself is right: in a probe, wrong `change_password` calls through the door, each from its own address, were paused from the eleventh, and so was a sign-in from another address.
- **Breaks:** `2nzkzj` (a promise the contract makes, `contract.ts:360-362`, left unproved). That probe is the missing case.

### V5 (gap) No package lets a member set a proposal aside
- **Where:** `packages/kernel/work/contract.ts:334-362`. Receivers: `packages/substrate/{money,time,ties,organisations,obligations,analysis,norms}`.
- **What:** work now has the shape and its parser, and no op uses them. The seven packages that receive proposals offer only the accepting act, so an unwanted proposal stays open. Five of them also describe `ProposalUnknown` without the case of one set aside.
- **Evidence:** `parseSettingAside` and `SettingAside` occur only in `kernel/work`.
- **Breaks:** the row ("one act to set any proposal aside", "for every package that receives them"), under a plan that puts off nothing found owing. A shape is the right form for work, as with `Acceptance`; the seven ops need an owner now.

### V6 (gap) `slice/ai-accounts` does not list the new refusal
- **Where:** `packages/slice/ai-accounts/contract.ts:738`, `:832`, `:1610`.
- **What:** its three ops take `PasswordConfirmer`, which may now answer `sign_in_paused`, but list `PasswordWrong` alone. Nothing fails today, because the package is only declared.
- **Breaks:** `xh1y8s` (refusal codes are listed in the item's type) and `19f91f` (words are bound over every code a contract declares).

### V7 (gap) A session past its term confirms nothing, which is neither promised nor tested
- **Where:** `packages/kernel/credentials/src/credentials.ts:133-138`, now also behind `sealed.ts:183`; `contract.ts:359-360`.
- **What:** `sessionLive` adds the session's term to what the old check asked, both for confirming and for a member's own sealed secrets. The confirmer's comment names signing out and deactivation only, and no confirmation case lets the term pass.
- **Evidence:** probe: a call admitted, 13 hours passed, the right password: `not_a_session`, nothing counted. The behaviour is sound; the promise and a test are missing.
- **Breaks:** `xh1y8s`, `2nzkzj`.

### V8 (gap) A reason's length is not counted in characters
- **Where:** `packages/kernel/work/src/envelopes.ts:67`; `contract.ts:359-361`.
- **What:** the contract promises "text of 1 to 2,000 characters", but the code counts UTF-16 units, so 1,001 emoji are refused. A lone surrogate and a zero-width space alone are accepted as reasons. Authority's remarks count the same way, so either the wording or both should change.
- **Evidence:** probe of `parseSettingAside`.
- **Breaks:** `parseSettingAside`'s own promise.

### V9 (standard) Comments left unwrapped
- **Where:** `packages/kernel/credentials/src/window.ts:2` and `src/tables.ts:110` (both well over 120 characters); `contract.ts:230-231` (a line broken after nine words).
- **What:** edited in place and not rewrapped. Biome does not wrap comments, so nothing reports it.
- **Breaks:** `vg78jc` in spirit only; cosmetic.

## Checked, nothing found

- **Guesses:** besides V1, every place a password is judged (`signIn`, `confirmPassword`, `secrets.confirm`, `changePassword`) claims the counts before it awaits, so attempts made at once are capped. Through the real `endorseAdministrator`, the eleventh wrong password and then a sign-in are both paused. A weak new password is refused before the current one is judged, so it tells nothing. A pause costs one derivation.
- **Not capped, and not asked for:** the founder's claim by its one-time password (raised as Q3 in the builder's report).
- **Sessions:** one signed out, ended with the others, past its term, or issued before a deactivation reads as not live, and so does an unknown id. Asking renews nothing.
- **Administrators:** standing is judged before and after the password. Two who step down at once: the second is refused as the last.
- **Readers:** `memberContributesReader`, `everyProjectReader`, `sessionReader` and `ownerKeyReader` fit the slots that `intake/fetch`, `slice/network` and `slice/public-read` declare. No op answers any of them. Keys come once each, sorted by their text; pending, revoked and deactivated members' keys are left out.
- **Projects' owners:** the row was already met by `projectReader`.
- **A proposal set aside by someone who may not see it:** the contract has it refused as one not held. There is no op yet to probe (V5).
- **Workers safety:** no state between requests, no lost promise; clock and randomness are the ones passed in.
- No old ids, old comments, TODOs or foreign SQL were brought in.
