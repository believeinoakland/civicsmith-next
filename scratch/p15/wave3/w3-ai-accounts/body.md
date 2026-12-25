`slice/ai-accounts` stands by its own contract, wave 3 of the splits (harvest map §6 items 528, 529 and 557), but for what goes up to `slice/ai-use`, which the next units move.

**What it does**
- `connectAccount`, `reconnectAccount` and `beginSignIn` ask for the member's password at the door (`asksPassword`). `password` left their arguments, `PasswordWrong` and `SignInPaused` their codes, and `confirmPassword` the start.
- What changed while a sign-in was finished is judged again: a caller deactivated meanwhile connects nothing; a plan no longer offered is refused; a sign-in finished twice, or dropped meanwhile, connects nothing. A token the keyholder has already put in use is recorded whatever became of the sign-in's row, by the daily look if the finishing was cut short.
- A loan ends when its lender leaves the project or the team, and never stands again when they are back, whether or not anybody looked meanwhile. For that `kernel/authority` has a new reader, `joinedSinceReader`: since when a member has been joined without a break. `app/plane` passes it on.
- The built-in account, which nobody connected, stays so when it is connected again, so an outside account still goes before it.

**How it was checked**
- A blind check by another worker found seven faults, and all are mended here. The last, on a lender who left and rejoined, needed the reader in `kernel/authority` and was mended at landing, after the blind check, with one new case there and more steps in one here.
- `pnpm check packages/kernel/authority packages/slice/ai-accounts packages/app/plane` passes after `main` was merged in, without conflicts. `ci` runs the rest.
- The new cases were not run against the old code.

**Contract changes, and who must act**
- `slice/ai-accounts`, changed: `connectAccount`, `reconnectAccount`, `beginSignIn`, `ConnectCode`, `AiAccountsStart` (`confirmPassword` gone, `joinedSince` new). New: `JoinedSinceReader`. Must act: none. Nobody calls the three acts yet, `app/plane` is in step here, and `edge/words` has the door's refusals.
- `slice/ai-accounts`, comments alone: `AccountAbsent`, `AccountOrder`, `AiAccount`, `clearStop`, `MoneyNotMeasurable`, `removeAccount`, `RemovedAccount`, `setLimits`. Must act: none.
- `kernel/authority`, new: `JoinedSinceReader`, `joinedSinceReader`. Must act: none.
- `canon merged --dry-run`: the merge would raise no notice. What is owed is in `docs/engineering/slices/port/owed/w3-ai-accounts.md`.

**Technical decisions** (text for harvest map §6)

> **Connecting an AI account asks for the password at the door, and a loan ends of a lender who left, back or not** (25 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). It carries out items 528, 529 and 557 for `slice/ai-accounts`, but for what goes up to `slice/ai-use`. (1) `asksPassword` holds for every call of the three acts that connect, the built-in AI's too. *Reading* of `7gsw18`, by which connecting "always asks". *Tradeoff:* a password is asked where no secret is given, taken over an act that asks only at times. (2) Of two finishings of one sign-in, the later is told `sign_in_absent`. (3) A token the keyholder has put in use is recorded though the caller is then refused. *Tradeoff:* a refusal that leaves a change, taken over a record that names a connection no longer in use. (4) An administrator who connects the given built-in account again stands in its history, not in `connectedBy`. (5) `kernel/authority` answers since when a member has been joined, and a loan older than that is over. *Reading* of `qbsdjh`: whoever comes back lends anew. *Tradeoff:* one more reader beside `joinedReader`, taken over changing what that one answers its many users. A deactivation is no break in having joined; `slice/ai-accounts` judges it by itself.

**Left open**
- The words of the paper that wait for `slice/ai-use`'s code, listed in the unit's page.
- Questions for Bob: none.

**Known faults:** none known in what this changes.

**Notices**
- Met by this pull request: `n5k65h8yj` (`kernel/authority`, `JoinedReader`).
- Open, and passed by item 533, since the branch changes nothing they are about:
  - Item 556, the two kinds of a team's copy, which is a unit of its own: `n2ajsad55` and `npkpqvx27` (`app/plane`, where this adds one reader to what is composed), `nth26ce81` (`kernel/store`), `n3vnae3ns`, `ng9whkjat` and `nmdz5sztv` (`slice/export`), `neqnpx95g` and `nzk02016z` (`slice/restore`).
  - What a court order names: `njxj772mg` (`slice/public-read`), `ne355a6s9` (`slice/inquiry`), `n2vk7fsz0` (`slice/publication`), `nacsc5zn1` (`slice/case-document`).
  - Flaws, and one changed requirement, of packages that `app/plane` only composes: `n5jmgdzwd` (`found/civil-time`, whose `DueAnswer` nothing here uses), `n37hemscx` (`intake/capture`), `nsebscrpg` and `n67v3w6ae` (`slice/inquiry`), `n5maxxv4s` (`intake/fetch`, which `claude/w3-member-sign-ins` is changing), `n8a83rg7f` (`slice/publication`), `n1f8brdc2` (`substrate/obligations`).
  - The split of `substrate/organisations` on paper (pull request 521), whose entries are themselves unchanged: `nazrznpts`, `ngmkenz6e`, `nt0mpfpkd`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emDHMLoJeBT5yxNYfq
