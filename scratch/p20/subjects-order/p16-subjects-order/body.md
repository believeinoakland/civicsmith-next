"Hold an order as an obligation" is back on Proceeding, and How this date was worked out takes a day that a law or an order, a report or a contract states. This is item 2 under "Queued" of `docs/harvest/HANDOFF.md` (harvest map §6 items 531 and 533), on what 543 made `substrate/obligations` and `substrate/calendar` take.

- **Proceeding:** a member holds what a decision or a report requires, with the paragraph, the passage and the day. A decision's day is held as one that law sets, a report's as the report's. The form asks who made a report and, where an institution or a body has to do it, whom they act for and who can enforce it. A person can be chosen under a decision or an order, not under a report. What the office reported about it can be quoted, as many answers as it gave: each is one of the statuses that the team's places list, with the passage that says so. Choosing another kind of source clears them.
- **The statuses an office may report:** `kernel/instance` has a new look, `responseStatuses` (`response_statuses`), that lists those of the places chosen, with their words, their law and the kind of action each answers. Where the places word one differently, it says so with what each says, and the form doesn't offer it.
- **A duty's page** shows each answer the office gave, named as the places word it, with the office's own words beneath, and never graded. An answer that comes after the duty is held is quoted there (`revise_obligation`, with a reason), beside those quoted before.
- **How this date was worked out:** seven choices of what sets the date. Whose a stated day is comes from the answer's `statedBy`. Where another law or order than the duty's source states its day, that law is named and linked, with whether it was in force on that day.
- **An organization's page:** whom it acts for can be stated, a line that the duty of somebody outside government needs.
- **Remedies:** `declare_obligation` has its own next step for `amount_held` and `obligor_refused`.
- **A choice no longer offered is never sent,** here and in the package's other acts with the same mistake: the Timeline, Money trail, Standard and Person.

## How it was checked

- A first check of the branch found seven faults and one gap. Six were mended then, one half of another was rejected with its reason, and the last (what an office reported) was mended next. A second check of that mend found one defect and three gaps, all mended by the newest commits: answers kept for another source, the places' wording called the office's own, laws without their place's name, and only one answer taken, at the start alone.
- `pnpm check packages/kernel/instance packages/ui/subjects packages/edge/words` passed (144 tasks); after the second check's mends, `pnpm check packages/ui/subjects packages/edge/words` passed too (143 tasks), with `main` of e5e45535c merged in.
- Two tests were extended: a decision no longer offered isn't sent, the report's maker is sent, and another law's day is named. The other mends of that check have no test of their own.
- For the statuses, `kernel/instance` has two new tests (all places as listed; two places that word one differently), and two tests of `ui/subjects` now also cover sending several, clearing them for another source, naming each law's place, and showing one with the office's words. One new test covers quoting a later answer without losing another member's.
- The statuses in the form and on the duty's page were drawn with made-up answers at desktop and phone width, with places that differ too.
- The report form was drawn with made-up answers at desktop and phone width. The new rows on How this date was worked out weren't looked at on a screen.
- That a line "Acts for" satisfies `declare_obligation` is read from its contract, not tried against the running act.
- The key lists are up to date.

## Contract changes, and who must act

`kernel/instance`: `responseStatuses`, `ResponseStatus` and `StatusGiven` are new, and no item that stood changed. Nobody must act: `ui/subjects`, the one user, is brought into step here. `canon merged --dry-run` raises no notice.

## Technical decisions, for harvest map §6

**An order is held as an obligation from Proceeding, and what sets a date is chosen from cards** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). (1) What sets a date is chosen among seven cards, not from a menu. *Tradeoff:* longer on a phone, but a menu can't show what tells the choices apart. (2) Whose a stated day is comes from the answer alone, never from what the member chose. (3) Another source asks again for the day, the paragraph, the passage and who made the report; what has to be done, and by whom, stay, being the member's own words. *Tradeoff:* a member who changes the source types more again. (4) Whom somebody acts for, and who can enforce it, are asked for every institution or body, public ones too, since the form doesn't know which is which; their help says when to leave them empty. (5) Who made a report is asked, and never taken to be the forum. Left empty, the duty names the report alone, and the form says so. (6) *Reading:* a report is worded as one "that belongs to this proceeding", since the duty names the proceeding as its matter. (7) A choice is sent only if it is among those now offered. (8) A status that two places give under other laws, but in the same words, is one status and can be chosen; only other words make it a difference. (9) As many answers are quoted as the office gave, when a duty that comes from a decision or a report is held or later on its page. The act takes the whole list, so the duty is read again just before it is sent, and what another member quoted meanwhile is kept. *Tradeoff:* two members who send within the same instant could still replace each other's; the earlier version is kept. (10) Every status the places list is offered, each with the kind of action it answers, since nothing ties a proceeding to such a kind. *Tradeoff:* a longer list.

## Left open

- For Bob: `qf4q7t6zg`, what a day that a report recommends is called. It stands since 543 and is built as decided meanwhile. No new question.
- An answer of an office that was quoted wrongly can't be taken back on a duty's page, nor can a duty be revised otherwise or withdrawn there. `revise_obligation` and `withdraw_obligation` take both. The canon's entries for these screens (`43wr4h`, `ss9p66`) name no such act, so this is judged a gap for later, not a promise that fails.

## Known faults

None that this branch brings or leaves in what it builds. The flaws of others that it lands past are listed below.

## Notices

- **To be closed with this pull request:** `n7yh9xhm1` and `n7b5g9wyp` on `ui/subjects`, and the flaw `n7em6gq3s` on `kernel/instance`: what they ask is built here. (`nrv8vw3e6` was closed by 545.) Also `n5e8gs514` on `kernel/instance`, a changed requirement (`j69h1r`, a source's tables in an export) that asks nothing of its code: it keeps no source's table.
- **Lands past** `n6g23efsd` on `ui/subjects`: a sample drawn from a declared table's rows, which waits for the new code of `substrate/analysis`. The branch doesn't touch that screen.
- **Lands past** `netzz0wfn` on `ui/subjects` (raised while this was being written): the list of follows on a person's page doesn't say when one fails. The notice itself gives it to a session after `claude/w4-capture-users-watch`; the branch doesn't open `person-follow.ts`.
- **Lands past the rest,** flaws and changed requirements of packages that these three only use; the branch opens none of their code:
- `substrate/entities`: nxztk9rnq
- `substrate/analysis`: ndr821k2t n6a7ev269 n72b7t8zg n89fb96g0 na2d546sp nknvvhfdr nzw153r66
- `intake/capture`: nee07ts06 n9n5sk9q0 njh20b4hs n37hemscx n16sk35x1
- `substrate/norms`: nq7rqpe67 nh928y9xq nz7s7ft7h
- `substrate/time`: n43kgk34e
- `slice/following`: n115fsra4 n78qx3m7p nakhwgshs nvxazjeqv npsqh258p
- `slice/registers`: n5xgxk5p4 neef2n7at new10q472 nrn5g6s3d n2363re3q nz270fskv n1h7danhm nxtynbw0y nnzb0y2g2
- `substrate/organisations`: n210vpge2 nb4vpjd8x n6tqctckp n3vszsy56 nazrznpts nej92tr68 ngmkenz6e nm137bbve nr47v0j2q nt0mpfpkd nwdcwq305
- `kernel/store`: nth26ce81
- `found/calc`: nyx6sqxfa
- `found/reading`: nc94tqyb9
- `kernel/ops`: nhn74j751
- `intake/acquisition`: nr3kac6vw
- `kernel/provenance`: nc81j0dzq nzc2vycb5
- `slice/looks`: njkw330j4
- `slice/case-facts`: njmxs004w
- `slice/public-read`: njxj772mg nacj7yq2f
- `tool/case-checker`: nq2hqr0zk
- `intake/sources`: n4hm1vaqs
- `slice/action`: nrc1mh7ag nneeqyyyj
- `slice/case-document`: nacsc5zn1 npm2gc6pc
- `slice/case-drafts`: ny036h6wr nhaf189te
- `slice/case-judging`: ntq7z3j2m
- `slice/contradiction`: n0febwv3y
- `slice/docket`: nc2c5ew9c nw64wzkr0 ng4vytzhb ne7b6y98g nmkxs8sep nc11kfe82 nk6kedcxf n6qvcnjc7
- `slice/export`: n3vnae3ns ng9whkjat nmdz5sztv ny1p0m2f8
- `slice/filings`: nycr84pmv nn26qb5gn nd769mwqm npkrne1nr n4n4mt5xs nb42zqkk4 nhhkz177h
- `slice/import`: nwyam7e8z
- `slice/inquiry`: nwzbapbnm nwn652cc4 nmrthqe10 n0x4kyta4 nsebscrpg nh6bnf90p nc31fb0qs nb2csc3hn nv84d3xgn nhcsqv9qm n67v3w6ae ne355a6s9 nnc7r9c5w
- `slice/network`: nhznt452y
- `slice/publication`: nsge677kq n66wnxbqy n8a83rg7f n2vk7fsz0 n4v0831jb njm2e91yz n7h0qgxn4
- `slice/restore`: neqnpx95g nzk02016z

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
