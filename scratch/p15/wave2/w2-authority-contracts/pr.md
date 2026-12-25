Documents alone. The contracts of the two pieces into which `kernel/authority` is split (wave 2; harvest map §6 items 525, 528, 529, 531 to 533; `ORDER.md`), written before any code moves:

- `kernel/members`: who the members are and what each may do.
- `kernel/authority`: projects, who takes part in them, and what a caller sees.

They stand in `docs/engineering/slices/splits/contracts/`. What each piece owes and is owed stands in `docs/engineering/slices/port/owed/w2-authority-contracts.md`, which the builders of the pieces read first. The drawing (`splits/authority.md`) and the splits' README are mended to match.

The papers are made from the contract of `claude/p14-feed-needs` (7d18c04f), which adds 22 items to `main`'s and isn't merged yet. If it changes there again, the papers must follow.

## How it was checked

- A script compared the papers with that contract: each of its 291 items stands in exactly one paper, 267 with the same text and 24 changed as listed. Authority passes on the 146 that moved.
- The two papers were type-checked together, against the contracts beneath them.
- A second reader read them against today's contract and the canon. Its findings are all mended, but for the member's own cover, which is asked of Bob.
- After that reading, `p14-feed-needs` changed its contract, and the papers were made again from it by the same scripts: three items more (`OwnerAdditionBallot`, its reader and the reader's type), seven comments, and a fourth argument of `tallyOf`. The second reader hasn't seen these.
- No test applies and none was run. `main` was merged in without conflict.

| Piece | Paper, bytes | Bound to its code, bytes (estimated) | Checkers |
|---|---|---|---|
| `kernel/members` | 75,672 | 79,570 | two |
| `kernel/authority` | 71,336 | 74,650 | one |

## Contract changes, and who must act

No contract on `main` changes, so nobody must act now. `canon merged --dry-run` says that the merge raises no contract notice. When the code lands, these change:

- 14 items of members take `MembersRoot` in place of `AuthorityRoot`: `contributeReader`, `registerDemandKinds`, `custodyReader`, `founderReader`, `activeMemberReader`, `coverReader`, `memberContributesReader`, `registerPauseReader`, `registerConfidentialReader`, `registerMemberSecrets`, `registerAccessItems`, `installClaim`, `unconfirmedExpertiseReader`, `administratorBallotsReader`. `app/plane` acts, the tests that start authority, and `ui/feed` for the last two.
- `startAuthority` takes `members: MembersAsked`: `app/plane` and the tests of eight packages act.
- `WordsItem`, `expungeWords` and `authorityWordsExpungedUnderHold` lose the words about a member, which `expungeMemberWords` and `memberWordsExpungedUnderHold` take: `slice/action` acts, and `ui/settings` as it is built.
- `MEMBERS_EXPOSURE` belongs to `kernel/members`: `kernel/credentials` names `MEMBERS_PACKAGE` in `dependsOn`.
- Comments alone, which ask nothing: `MEMBERS_EXPOSURE`, `ContributeReader`, `PauseReader`, `MemberSecrets`, `AccessItemKinds`, `ACCESS_ITEMS`.
- New in members: `MEMBERS_PACKAGE`, `MEMBERS_READINGS`, `MembersRoot`, `MembersStarted`, `startMembers`, `MemberStanding`, `MemberRostered`, `MembersAsked`, `tallyOf`, `expungeMemberWords`, `memberWordsExpungedUnderHold`, `MemberWordsExpungedPosition`, `DepartureWatcher`, `registerDepartureWatcher`, `LastDepartureReader`, `lastDepartureReader`, `hostingHolder`, `waysToJoin`, `membership`, `membersByHandle`, and their types.
- New in authority: `lifecycleReader`, `ownProjects`, `projectOrigin`, and their types.

The owed page says what each user does.

## Technical decisions (text for a harvest map §6 item)

**How the contracts of `kernel/members` and `kernel/authority` are cut.** 24 December 2026, decided by the session under Bob's delegation; none of it Bob's words.
(1) Authority asks members through one narrow value, `MembersAsked`, not the root, and reads no table of theirs. *Tradeoff:* one more thing for the composition root to hand over.
(2) Members judges the whole ground of an expunging, and alone works out a ballot's tally (`tallyOf`).
(3) Authority passes on every item it has today that moved, and no new one. *Tradeoff:* users of the new reads name both packages.
(4) A departure is told after the deactivation is committed, since a transaction is joined within one scope alone (`fxd85v`). `lastDepartureReader` lets `intake/fetch` catch a word that failed. *Tradeoff:* sign-ins may outlive the deactivation until fetch next looks.
(5) `projectOrigin` answers `null` alike for no clone and for an original out of the caller's sight. *Tradeoff:* a member may read `null` of a clone whose original the directory shows them.
(6) *Reading* of `t9bwdt`: `membersByHandle` gives every member the handles of the active ones. *Tradeoff:* whoever is let in can read who the others are.
(7) `membership` is one op for the member and for administrators. *Tradeoff:* "since" isn't on the roster.
(8) Each feed of words expunged under a hold has a position type of its own. Only plumbing stands in both packages.

## Left open

- **For Bob, `qdsff45df`** (on `0mywrp`): may a member see their own cover on Your account before it is published together with their handle? Until he answers, the paper keeps the rule as written, and they don't. A yes changes `memberFacts`, `ownFacts` and the wording of `0mywrp`.
- `kernel/authority` stands 350 bytes under the 75,000 that one checker reads. Anything added asks for a second.
- `intake/fetch` owes a form of `forgetMemberSignIns` that opens its own transaction and arms its alarm. The papers don't wait for it.
- The tests of ten packages and of `tools/world` change with the pieces, which bears on how many packages the landing touches.
- For the canon, before the first piece lands: `xr1qja` reworded and the entry of `kernel/members`, in the words of `wave2-canon.md` on `claude/p14-wave2-canon`.

## Known faults

None in the papers. The unit met two flaws in the code of `main` and raised each as a notice (item 531); documents alone mend neither:

- `nfgy0khx9`, `kernel/authority` `expungeWords`: `p14-feed-needs` mends it, and whoever lands that closes it.
- `nawca5hs2`, `slice/looks` `WordsExpungedPosition`: for the next job on that package, before `slice/action` reads both feeds.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emDHMLoJeBT5yxNYfq
