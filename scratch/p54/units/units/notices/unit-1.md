# Unit 1: the founder and an open vote (items 1083, 1084), with the old titles

**B. Free now, first: it stops people from being voted out or reasons from being lost against Bob's word.** Packages: `kernel/members`, `kernel/authority`, `ui/settings`, `ui/projects`, `ui/home`, `ui/feed`, `edge/words`. The full text of each flaw: raw/kernel_members.json, raw/kernel_authority.json (`detail`).

1. `kernel/members` `voteAdministratorRemoval` (src/administrators.ts, src/access.ts): refuse where the one named is the founder, by a code of its own that names the remedy (the hosting account); an open vote on the founder never carries. The founder still counts, votes and may step down (1083's readings). No administrator can deactivate them.
2. `kernel/members` `expungeMemberWords` (src/expunge.ts:68): `member === caller.member && ownVoteOpen(...)` becomes the check for every caller, on all four grounds. All words about a member go in that one act: say in the refusal that the older ones wait too, or leave the vote's reasons out.
3. `kernel/authority` `expungeWords` (src/expunge.ts:156): the same, where the item is the votes on an owner.
4. The code `own_removal_vote_open` is no longer about one's own vote: rename it (e.g. `removal_vote_open`) and word it anew in `edge/words` (src/words/refusals.ts:897, "wait until the vote is over", no longer "ask another who votes").
5. Screens: `ui/settings`, `ui/home`, `ui/feed` don't offer the vote on the founder; `ui/projects` (src/project-removing.ts) and `ui/settings` offer nobody the removal of a reason meanwhile. `ui/home` and `ui/feed` cite only the item of an open vote: if they offer neither, their two notices close with a line.
6. `edge/words` src/words/screens.ts, three of the four sentences of `nebxk0z4n` that are wrong today: `screen.case.left-out-silence` (:11440), `screen.case.stated-as-help` (:11573), and `sentence_unsupported` (codes/slice-case-judging.ts:81, "cites nothing"). `screen.publish.owners-say` stays true until unit 14, which closes that notice.

**With it, the old titles** (second list below): the contracts of these two packages are beneath nearly everything, so ci runs most suites anyway; the titles in the same pull request cost no second run. By a script: in each package listed, each `canon:<key> — <title>` whose title isn't the entry's current one is rewritten (`canon stale <package>` says which; old titles of other keys met on the way too), comments only (`substrate/time`, 99,960 bytes, `slice/contradiction`, 100,054, and `substrate/norms`, 99,929, need a comment shortened to stay under 100,000), and then `canon package-keys` for `found/rule-questions`, `slice/case-drafts`, `slice/review-copies`, `substrate/datasets`, `ui/matter`. Not in the packages that units in work hold (titles-held.md), nor Port B's. The next open units merge main in: comment lines only.

Tests: one case each for 1 to 3. Must act: whoever words or matches the renamed code.

## Notices it closes: 16

- **flaw `expungeMemberWords`**
  - `n2ekz55f1` kernel/members
- **flaw `expungeWords`**
  - `n20wfp028` kernel/authority
- **flaw `voteAdministratorRemoval`**
  - `n2y17jcqj` kernel/members
- **requirement `6gpj97`** "Removing an administrator takes a majority of all administrators": the founder is never removed by a vote
  - `nk4tx04k2` kernel/members: contract.ts:1025, contract.ts:1042, contract.ts:1105
  - `n58gh3ykv` ui/settings: src/one-member.ts:197
- **requirement `9vk4q9`** "Expunging is a named member's act on one of four grounds": src/project-removing.ts offers the removal of a reason to nobody meanwhile
  - `n4kvgxfwk` ui/projects: src/project-removing.ts:36
- **requirement `9vk4q9`** "Expunging is a named member's act on one of four grounds": the check for every caller while the vote is open
  - `n62pk2y2p` kernel/authority: contract.ts:1344, contract.ts:1371, contract.ts:1391
  - `n5hp2mhcp` kernel/members: contract.ts:160, contract.ts:279, contract.ts:335
- **requirement `qhktnd`** "While a vote to remove an owner is open, every owner sees who began it, the reason given and who has voted": cites the removal vote as an item; check that nothing there offers the removal of a reason, else close
  - `ny6q0jcak` ui/feed: contract.ts:821, src/items.ts:307
- **requirement `qhktnd`** "While a vote to remove an owner is open, every owner sees who began it, the reason given and who has voted": nobody removes a reason of an open vote; the screen offers it to nobody
  - `nsnnjvrar` kernel/authority: contract.ts:932, contract.ts:948, contract.ts:1173
  - `n685bhcc7` ui/home: src/item.ts:63
  - `nhjgm6qnj` ui/projects: src/dashboard-steps.ts:315, src/parts.ts:184, src/project-people.ts:185
- **requirement `yf9zdg`** "While a vote to remove an administrator is open, every administrator sees who began it, the reason given and w": cites the removal vote as an item; check that nothing there offers the removal of a reason, else close
  - `n6vx2geqp` ui/feed: contract.ts:822, src/items.ts:308
- **requirement `yf9zdg`** "While a vote to remove an administrator is open, every administrator sees who began it, the reason given and w": nobody removes a reason of an open vote; the screen offers it to nobody
  - `nb6wnecv4` kernel/members: contract.ts:1107, contract.ts:1125, contract.ts:1136
  - `nq57mjhp9` ui/home: src/item.ts:64
  - `n0gnx69sw` ui/settings: src/members.ts:154, src/one-member.ts:213

## Old titles alone: 64, closed once the titles are in

- **`72kdx3`**, now "A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later": sight is asked of the record at each read (no package keeps the list of projects but kernel/provenance for a removal); that material can be shared further is U6, which raises its own notices
  - `nmtyvwdqy` e2e/journeys (1), `nfd819a5n` intake/capture (30), `nk4fmhfn7` intake/file-safety (7), `n0sac2xdr` intake/gathering (9), `nnfn912kh` intake/inbox (8), `n9br3bcqh` intake/review (7), `n9kg4cy3d` intake/sources (24), `n2pfymrsf` kernel/passages (14), `n3xhvf144` kernel/provenance (19), `npyk547xt` slice/case-drafts (3), `ns4n8rteb` slice/content (4), `n741zfhyk` slice/contradiction (4), `nbs5nhnye` slice/docket (4), `nq46tc4nz` slice/follow-readings (4), `nkr0nqsrt` slice/following (1), `nfxf005ep` slice/import-keeping (3), `nyrc5eh6z` slice/litigation-holds (3), `n8bz7vntj` slice/operations (11), `n7nxz5mpj` slice/project-stances (1), `nvbgpcz6h` slice/public-docket (3), `nxg6xqjxr` slice/publication (3), `nes394ep5` slice/question-keeping (1), `nymedtjsg` slice/question-reading (3), `nnyx4c631` slice/register-imports (3), `n1b6s0cy5` slice/register-list (3), `nng3qmt1w` slice/registers (3), `nfea001gk` slice/renditions (1), `nwmhx7nrf` slice/review-copies (4), `nxb75xx2q` slice/run-web (2), `ntdw6kr01` slice/standing-acts (4), `nrrcpwwfe` slice/steps (4), `n2bn1m55v` slice/sweeps (2), `n6taz70fc` slice/understanding (3), `ndb7acg2j` substrate/calendar (4), `nw9yfk1ny` substrate/contracts (3), `nk98r98v0` substrate/datasets (12), `n7ccndrna` substrate/entities (3), `nvykms4ft` substrate/judgments (3), `nx0yyjk3q` substrate/money-sums (5), `nph3hxyy4` substrate/money (11), `n0kd3pb8d` substrate/norm-binding (4), `nmqw9pvtv` substrate/norms (6), `ngw26r1s6` substrate/obligations (10), `nt6txxtz7` substrate/organisations (8), `nx8998dyk` substrate/people (9), `n11h80ytp` substrate/ties (6), `nqq2dzr5d` substrate/time (8)
- **`vkn739`**, now "No import bulk-copies home addresses or phone numbers, and none of a person's is ever published": built by 886 (item 881); old title in contract.ts:239
  - `nkjg7pywc` found/readers-civic (25)
- **`5871np`**, now "A team's copy is complete with an administrator's signature, and a reduced one without": built by 940 and 952 (item 936); an old title at src/tables.ts:108
  - `nmvcvawjb` intake/capture (1)
- **`c02xkd`**, now "A member's own words never say whether an office or an official followed a rule": built by 6a; retitled at one site
  - `n5rpnymdq` slice/publication (2)
- **`vf1wqe`**, now "The machine looks, finds, proposes and prepares; a member declares, adopts, concludes, files and sends": one word fewer ("determines"); no such package holds an act by which a member determines (searched)
  - `n1qj2rnn7` substrate/calendar (1), `n6v3vb74b` substrate/contracts (1), `n73epesh2` substrate/datasets (1), `nw327hag1` substrate/interest-checks (1), `ngedtkc6a` substrate/judgments (1), `nj9fvqa0z` substrate/money (5), `n31y03zm1` substrate/norm-binding (3), `ny75tfatq` substrate/norms (1), `n9hjw9sg2` substrate/obligations (4), `nv6c0sp13` substrate/organisations (6), `nzhfp1s3t` substrate/patterns (1), `nr5q838d5` substrate/people (1), `nkdd4pcra` substrate/time (4)
- **`dwfzth`**, now "An AI's comparison of an act against a norm settles nothing: that the norm was broken or followed is only a proposal": retitled at 2 sites; nothing else, the proposal of 1125 waits
  - `ng37yd101` ui/matter (2)
