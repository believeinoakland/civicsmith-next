# What the contract offers the screens (branch claude/sm-b6-votes; item 985)

`administratorBallots` (`kernel/members`, a look, op name `administrator_ballots`; arguments `{}`): every open ballot on who administers, oldest first, to every administrator alike, the one concerned too; anybody else is refused `not_an_administrator`. No screen asks it yet. Of kind `administrator_removal`:
- `member` (whom it is about), `by` and `at` (the first vote that still counts), `reason` (given with that vote; `null` = removed for good, never "none given": a reason is always asked);
- `tally`: `acted` (who has voted), `awaited` (who hasn't and can; where `acted.length >= needed` it is everyone, and any one of them carries it by voting again, whoever voted already included), `needed` (floor(n/2)+1), `eligible` (all administrators, the one concerned included).
- That others gave reasons too it doesn't say, and no screen should.
- None is open where there is one administrator.

`voteAdministratorRemoval`: also taken from the one concerned. `target_cannot_vote` is gone; the only administrator is refused `last_administrator`. `already_voted` as before. It answers `{ votes, needed, removed }`.

The queue's item (`ballot_open`, `administrator_removal`): already has the value `reason` and is already told to the one concerned while they are awaited: `ui/feed` needed no code. Only the contract's comment there is old (nec51mt2e's worker).

Still says or does the old rule:
- `ui/settings` `src/one-member.ts`: `votesFor` (`eligible: administrators - 1`), `votesSaid` (`votes-never` at two; now only at one), its comment ("not voting"); `administering`: whoever looks at their own row gets only `stepDown`: also the vote while one on them is open and awaits them (as `aboutYou` in `ui/projects` `src/project-people.ts`), and the open vote with who began it, reason, voted, awaited (as `waiting` there). It shows the vote only from this visit's memory (`memory.removals`).
- `ui/settings` `src/members.ts`, the table by size: at 1 "can't be removed by vote", at 2 it takes both. `test/settings.test.ts` holds the old rule.
- `ui/home` `src/item.ts` `writtenWith`: `isGone` is for `owner_removal` alone; add `administrator_removal`.
- `edge/words` `screens.ts`: `screen.members.votes`, `votes-never`, `votes-cannot`, `votes-of`, `votes-rule`. Changed here already: the act `vote_administrator_removal`, the refusal `administrator_needs_vote`.
- For words at the two like faults of 994: say "the reason of the first vote that still counts", never "the first reason given"; and name everybody who decided, the one concerned too.
- Who decided, once it is decided, no op answers: `member_events` is read by no screen, so nothing is to be shown there.

Cite `yf9zdg` (new), `6gpj97`, `x2qz0s` (title now "With two administrators, removing one takes both"), `2yqzb2`.
If the screens land in another pull request than this branch, name `ui/settings` and `ui/home` under "Must act" in `docs/engineering/slices/port/owed/b6-votes.md`; on this branch they need no line.
