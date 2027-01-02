# The founder is never voted out, and nobody removes the reasons in an open vote

Items 1083 and 1084 (Bob, 27 December 2026).

## What changed

- `kernel/members`: `voteAdministratorRemoval` refuses the founder, with a code of its own, `founder_not_removable`, whose words name the remedy (stepping down, or whoever holds the hosting account). The founder still counts, votes on others and may step down.
- `kernel/members`: `expungeMemberWords` leaves the reasons of an open vote to remove an administrator, whoever asks and on any of the four grounds.
- `kernel/authority`: `expungeWords` does the same for the reasons of an open vote to remove an owner.
- The code `own_removal_vote_open` is `removal_vote_open` (type `RemovalVoteOpen`), worded anew.
- `ui/settings` offers no vote on the founder and says why; `ui/projects` offers nobody the reasons of an open vote. `ui/home` and `ui/feed` needed no change: they offer a vote only from the open ballots, of which the founder has none, and offer no removal of a reason.
- `edge/words`: three sentences on a case, each checked against today's code: what a case left out; what an opinion is; and `sentence_unsupported`, in the program that checks a case too, where the same sentence stood.
- In a commit of its own, made by a script: old titles of canon entries in 44 packages, comment lines alone (345 of them), and the key list of `substrate/datasets`. After it, the head comments of five contracts are shortened, so that each stays under 100,000 bytes.

## Decisions (by the session, none of them Bob's words)

1. **A vote on the founder that was open when this lands is over.** It is told to nobody, never carries, and its reasons can be removed for good like any others. It is judged so at each reading (`openVotes`), where a vote on the last administrator is left out too; no row is rewritten. Otherwise it would stay open for good, and its reasons could never go.
2. **While a vote to remove an administrator is open, older words about them can still go.** `9vk4q9` holds back only the reasons given in that vote, so the act takes the rest and answers `waiting: true`; where nothing else is held it is refused with `removal_vote_open`. Holding back the older words too would keep, with no time limit, what the law says must go, which Bob was not asked about.
3. **The founder is refused before the last administrator is.** A founder who is the only administrator is told that no vote removes them, since adding another administrator would not change that.
4. **A vote whose reason was removed before this still counts,** and still reads as removed.
5. **The vote of one who has since stepped down is no part of the open vote,** as before: it counts no more and is shown to nobody. So its reason isn't held back: in a team it can be removed with the older words, and in a project it is gone already, since an owner's votes go when their ownership ends.
6. **A vote the last administrator once cast on themself is not open while they are the last.** Its reason can be removed then; the vote counts again once there is another administrator, as before.

## For the canon

Nothing to fold: `6gpj97`, `9vk4q9`, `yf9zdg` and `qhktnd` read so already.

## Must act

Nobody (`docs/engineering/slices/port/owed/sm-b10-founder.md`).

## Tests

One new case, on the founder and a vote that was open; changed expectations in the cases on expunging, on the last administrator, and in `ui/settings` and `ui/projects`.

## Notices it closes

The work (16): `nk4tx04k2` kernel/members, `n58gh3ykv` ui/settings, `n4kvgxfwk` ui/projects, `n62pk2y2p` kernel/authority, `n5hp2mhcp` kernel/members, `ny6q0jcak` ui/feed, `nsnnjvrar` kernel/authority, `n685bhcc7` ui/home, `nhjgm6qnj` ui/projects, `n6vx2geqp` ui/feed, `nb6wnecv4` kernel/members, `nq57mjhp9` ui/home, `n0gnx69sw` ui/settings, `n2ekz55f1` kernel/members, `n20wfp028` kernel/authority, `n2y17jcqj` kernel/members.

With a line, since the change asks nothing there: `nzfc24xja` app/plane (it cites `9vk4q9` only for the kinds of lawful demand and for the copies of a project's stake).

Old titles alone (49): `nmtyvwdqy` e2e/journeys, `n0sac2xdr` intake/gathering, `nnfn912kh` intake/inbox, `n2pfymrsf` kernel/passages, `ns4n8rteb` slice/content, `n741zfhyk` slice/contradiction, `nbs5nhnye` slice/docket, `nq46tc4nz` slice/follow-readings, `nkr0nqsrt` slice/following, `nfxf005ep` slice/import-keeping, `nyrc5eh6z` slice/litigation-holds, `n8bz7vntj` slice/operations, `nvbgpcz6h` slice/public-docket, `nes394ep5` slice/question-keeping, `nnyx4c631` slice/register-imports, `n1b6s0cy5` slice/register-list, `nng3qmt1w` slice/registers, `nfea001gk` slice/renditions, `nxb75xx2q` slice/run-web, `ntdw6kr01` slice/standing-acts, `nrrcpwwfe` slice/steps, `n2bn1m55v` slice/sweeps, `n6taz70fc` slice/understanding, `ndb7acg2j` substrate/calendar, `nw9yfk1ny` substrate/contracts, `nk98r98v0` substrate/datasets, `n7ccndrna` substrate/entities, `nvykms4ft` substrate/judgments, `nx0yyjk3q` substrate/money-sums, `nph3hxyy4` substrate/money, `n0kd3pb8d` substrate/norm-binding, `nt6txxtz7` substrate/organisations, `nx8998dyk` substrate/people, `n11h80ytp` substrate/ties, `nqq2dzr5d` substrate/time, `nkjg7pywc` found/readers-civic, `nmvcvawjb` intake/capture, `n1qj2rnn7` substrate/calendar, `n6v3vb74b` substrate/contracts, `n73epesh2` substrate/datasets, `nw327hag1` substrate/interest-checks, `ngedtkc6a` substrate/judgments, `nj9fvqa0z` substrate/money, `n31y03zm1` substrate/norm-binding, `ny75tfatq` substrate/norms, `nv6c0sp13` substrate/organisations, `nzhfp1s3t` substrate/patterns, `nr5q838d5` substrate/people, `nkdd4pcra` substrate/time.

It leaves `nebxk0z4n` (`edge/words`) open: three of its four sentences are mended here, and `screen.publish.owners-say` waits for every owner's agreement to a case.

**Closed with it by number alone (214):** notices of changed entries that ask nothing of their packages and that no pull request built. A worker who didn't sort them held each against the code and the canon.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
