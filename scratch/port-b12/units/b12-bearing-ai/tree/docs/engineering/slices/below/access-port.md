# Access, second pass: what the published record and the level 0 settlements ask of authority, credentials and work

Branch `claude/below4-access`. The first pass is `below3-access-port.md` (renamed with its verification, because this report was to have their name; the one reference to them is updated).

## Rows

| Row | Where |
|---|---|
| authority: does this member contribute, whoever calls | **Added:** `memberContributesReader`. Fits fetch's `memberContributes` |
| authority: a project's owners | **Already met:** `projectReader` (below2) fits `kernel/record`'s slot and `PublicationStart.projects`. "Until then every signature is refused" is over once the composition root gives it |
| authority: every project's id without a context | **Added:** `everyProjectReader`. Fits network's `ProjectsReader` |
| authority with credentials: owners' accepted keys, no names; whether a key is revoked | **Added:** `ownerKeyReader(root, projectReader)` in credentials. Fits public-read's `OwnerKeyReader` |
| credentials: is this session live | **Added:** `sessionReader`, for `slice/assistant`'s `directsLogin` |
| credentials: a wrong password at any confirmation counts towards the pause | **Done** for all three places: the password confirmer, `changePassword`, and authority's three acts that change administrators |
| work: one act to set any proposal aside | **Added:** `SettingAside`, `ProposalSetAside`, `parseSettingAside`. The receiving packages must each offer it (below) |

Each fit was type-checked against the slices' contracts in a throwaway file.

Also closed, from `integration-below.md`: `changePassword` asks again, after its derivations, whether the session stands and the password is the one confirmed. A reset link used meanwhile is no longer overwritten. The same is done for authority: an administrator removed while their password was being confirmed is refused.

## Tests

The old tests on these rows, in `test/m/credentials`: the two on asking a password again (R66, R71) prove a five-minute window after a confirmation and a session's lock, neither of which the canon asks for, so they are dropped. What they and the change of password (R3) show of the count (a wrong password refused, and paused under the sign-in window) is in the new cases. The other rows had no old counterpart. No case of this package was dropped.

Added 9: authority 3 (two readers; the seam's pause, and a voter removed meanwhile), credentials 4 net (one case that showed a confirmation was *not* counted is replaced by two showing it is; a change of password overtaken; a session's life; owners' keys), work 2. The case on the seam's `confirm` follows its new signature. Run once when finished: authority 109, credentials 111, work 48, all pass. Every dependent type-checks; Biome is clean. A doc comment was rewrapped after the run.

## Contract changes

| Item | Change | Users |
|---|---|---|
| authority `MemberSecrets.confirm` | Takes the call's context, not a member, and answers an outcome, not a boolean: the caller's source is needed for the count, and a pause is not a wrong password | credentials alone (changed here) |
| authority `endorseAdministrator`, `voteAdministratorRemoval`, `stepDown` | May answer `sign_in_paused` (`SignInPaused`) | none yet; the edge words the code |
| credentials `PasswordConfirmer` | May answer `sign_in_paused` | **`slice/ai-accounts`**: its three ops that answer `PasswordWrong` must add `SignInPaused` before its code |
| credentials `changePassword` | May answer `sign_in_paused` | none yet |
| authority `EveryProjectReader`, `MemberContributesReader`; credentials `SessionReader`, `OwnerKeyReader`; and their makers | Added | network, fetch, the assistant, public-read, through the composition root |
| work `SettingAside`, `ProposalSetAside`, `parseSettingAside`; `Acceptance` (comment) | Added | the receivers |

**What receivers owe.** An authored op in work's shape, beside each accepting op: money, time, ties, organisations, obligations, analysis and norms, whose code exists, and the contracts of bias and guides. It means columns beside the uptake (who, when, why), the open read leaving it out, and the accepting op refusing it. In ties, which holds one proposal of the same thing, ties must say whether a placement set aside may be proposed again; I recommend not, or each run brings it back. Not done here: they are other packages.

No table changed. No notice is open on the three packages, so none was taken.

## Decisions

1. **Confirmations share the sign-in counts whole:** counted under the member and the caller, and refused while either is full, at one derivation. *Tradeoff:* see Q1.
2. **A right password takes its count back; a paused one is not judged; the session stays open.** Only acts that ask for the password are refused.
3. **Setting aside is one shape, not one op,** as accepting is (item 231), since work holds no table. *Tradeoff:* each receiver writes its own.
4. **It is final,** and the proposal is kept. *Tradeoff:* a member who changes their mind writes their own or has it proposed again.
5. **A reason is optional but must be stated,** `null` for none; at most 2,000 characters, as authority's remarks.
6. **Owners' keys come in the order of the keys' text,** so the order tells nothing. `revoked` answers `null` for a key nobody registered; a deactivated member's key is not accepted, and is not "revoked".
7. **`everyProjectReader` answers all ids at once,** as network's slot asks. *Tradeoff:* one row read for each project at each use, against pages.
8. **`sessionReader` answers for a session's id alone,** renews nothing and writes nothing. Whoever keeps the id with the member answers for their belonging together.

## Questions

- **Q1, `f1tz9m`** (its words change what members are refused, so Bob should be told; the coordinator decided the row). It names signing in, recovery and reset links only. *Recommend* the fold: "and giving a password again to confirm an act or to change it". The rule it was drawn from (the old credentials R38) already covered a change of password. *What to tell him:* ten wrong sign-ins on a member's handle, by anyone, now also stop that member from confirming for ten minutes, and whoever repeats them every ten minutes stops it for as long as they like, from one address. While it lasts the member cannot publish, change administrators or their password, or get recovery codes, and an administrator cannot issue a reset link. The other way gives confirmations a count of their own, which an outsider cannot fill, at twice the guesses for someone at an open session. I recommend the shared count, as the old code had it.
- **Q2, `b386fv`** (technical). No entry says that a member may set a proposal aside. *Recommend* adding it there or beside it: an act of the member's, one shape for every kind, final, the proposal kept.
- **Q3, `f1tz9m`** (technical). The old window also covered the founder's claim, by its one-time password; here the claim is not capped and no entry asks for it. *Recommend* adding the claim to the same fold, then the code.

## Fixes

After the verification (`access-verify.md`): 7 fixed, 2 not changed here (V2, V5), both for the coordinator.

- **V1, fixed, and one more way closed.** `issueRecoveryCodes` asks for the caller's password, under the same counts and pause. `issueResetLink` had the same hole and asks too: an administrator's open session could issue a link for itself, or for another administrator, and set the password that confirms. Each asks again, in the transaction that writes, whether the session and the password still stand. Case: "a session left open issues no recovery codes and no reset link without its member's password".
- **V2, not changed.** True, and the row asks for the shared count, so it is a decision, not a defect of the code. Q1 above now states the true cost: without end, not ten minutes.
- **V3, fixed.** `OwnerKeyReader` says that it answers for any project it is given, and that its holder gives only projects that have published. The code cannot judge it: credentials does not know what published. A case shows it for a hidden project.
- **V4, fixed.** New case: ten wrong changes of password through the door, each from its own address, pause the eleventh and that member's sign-in, and no other member's.
- **V5, not changed.** True, but the ops, their columns and their tests belong to seven other packages (`substrate/{money,time,ties,organisations,obligations,analysis,norms}`), outside this task's. What each owes is under "What receivers owe".
- **V6, fixed.** `slice/ai-accounts` lists `SignInPaused` on `ConnectCode`, `beginSignIn` and `startTest`.
- **V7, fixed.** `PasswordConfirmer` names the session's term, and a case passes it.
- **V8, fixed, in the code.** `parseSettingAside`, and authority's texts (remarks, stakes, covers, names, labels), count Unicode code points, as the other packages do, and refuse a text that shows nothing or holds half of a surrogate pair. A case in each package.
- **V9, fixed.** The three comments are rewrapped.

Contract changes:

| Item | Change | Users |
|---|---|---|
| credentials `issueRecoveryCodes` | Takes `password`; may answer `arguments_malformed`, `password_wrong`, `sign_in_paused` (V1) | none |
| credentials `issueResetLink` | Takes `password` beside `member`; may answer `password_wrong`, `sign_in_paused` (V1) | none |
| credentials `OwnerKeyReader`, `PasswordConfirmer`, `SignInPaused` | Comments only (V3, V7, V9) | `slice/ai-accounts` uses the second |
| `slice/ai-accounts` `ConnectCode`, `beginSignIn`, `startTest` | May answer `sign_in_paused` (V6) | none |
| work `parseSettingAside`; authority `Remark`, `Stake` | Comments say what a character is; the code follows (V8) | no type changed |

Tests: authority 110 and work 48 pass. In credentials' run (114) two new assertions were wrong, the cases' own set-up and not the code; corrected, their two files were run again alone and pass. The four packages type-check.

**Q4, `btggfk` and `91cyry`** (they change what a member is asked, so Bob should be told). Neither says that getting recovery codes, or issuing a reset link, asks for the member's password. *Recommend* the fold beside `0ww3af`: whatever sets a new password from an open session asks for the present one. *Tradeoff:* a member who forgot their password while still signed in can no longer get new codes; they use a code they already hold, or an administrator's link, and an only administrator with no code left has neither.

**Left as it is.** An administrator removed in the moment their password is being derived still has that one reset link issued: credentials reads standing from the call's sight, and authority exposes no fresher word of who administers.
