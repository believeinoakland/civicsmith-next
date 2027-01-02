`slice/action-dates` is written whole from its contract, in the split of the packages over 100 KB (harvest map §6 items 525, 528 and 529, wave 14).

## What it does

- States the dates an action runs under, each by what it is counted from, and settles them as met or waived. The day is worked out at each reading; no table holds one. It proposes the dates of the place's rules from the letters each rule is about.
- Records a letter and the date of what follows it in one commit.
- Reminds a member; notes once that a date passed, with how it was worked out; tells the members when somebody who held an action has left.
- Shows an action whole, the actions at a glance, an action's history, and a file of deadlines.
- Takes what the assistant proposes for an action; a member takes it up or sets it aside.
- Gives a case its record of actions, and tells whether that record moved. Expunges its own words.
- `slice/network`: a week in which a member only recorded a letter, or stated or settled a date of an action, is counted (`mdtadz`). `app/plane` gives it both feeds; a line names its place in the feed and no action.
- `app/plane` starts it, hands on its readers, and gives its feed of what was removed to `slice/litigation-holds`; `edge/words` has its words; `ui/find` can mark an action.
- Proposes a rule's date only for the bodies it is for (`flb2-foia.md`, "Must act"): none where the rule is for others, and where that can't be told, that it can't, with what the date is if it is, the start it wants included.
- Says in a member's calendar file each reason a date is uncertain that its count tells, the late start of a federal request's time among them.

## How it was checked

Its cases run over the real packages beneath. A blind check read it against its contract and found fifteen faults, all real and all mended, each with a test but one: how seldom the consumer looks again at a date that can move isn't tested, since the tests' world doesn't show the alarm. The changes made after that check were read whole, against the contract and `c1m51v`, `70tr0q` and `8ghvb1`, by the worker that landed this. It found and mended four things: a date taken up with no start recorded was proposed again once a profile named the office; of several letters with no start recorded, one date taken up hid the others'; the calendar file left out an uncertain start where the rule's text changes too, and where the start is an event's; and what moved of the outward acts didn't say whether words were removed (`SlotMoved`). Those mends have been read by nobody else.

After `main` with 923, 927, 928 and 931 was merged in, `pnpm typecheck` passed, and `pnpm check` of `slice/action-dates` (again after its last change), `app/plane`, `slice/network`, `edge/words` and `slice/projects`. The other four ran before the last change of `slice/action-dates`, which adds `entry` to `ClockProposed`; `ci` runs them again.

## Contract changes, and who must act

- `slice/action-dates` `OutwardActSource` -> `slice/escalation`: `escalationActs` gives each act as `{ action, act }`, with the escalation's id, says in `expunged` of `movedAfter` whether any words it gave were removed for good, and answers `sees`. Its code is on claude/six-escalation.
- `slice/action-dates` `beforeStarting` -> none: `countedFrom` gains `starts`, what the day named is the start of. No screen asks it yet.
- `slice/action-dates` `ClockProposed`, `beforeStarting`, `deadlinesFile` -> none: `entry` is the letter a date goes by, `due` may be a `DueUntold`, and the kind is a `KindOffered`; no screen asks them yet. `anchor` may be `null`.
- `slice/action-dates` `ACTION_DATES_ITEMS` -> none: `DateWorkedOutCode` is new, and `edge/words` has its words here.
- `slice/action-dates` `ActionDatesStart`, `ActionProposal`, `outwardActs` -> none: met in `app/plane` and `edge/words` here.
- `slice/action-dates` `takeReminder`, `clocksProposed`, `ActionDatesConsumer`, `BasisMalformed`, `ReplyFollower`, `registerReplyFollower` -> none: comments alone.
- `slice/network` `NetworkStart`, `startNetwork`, `WorkCounted` -> none: `worked` takes `actions` and `dates`, given here by `app/plane` and the worlds of `slice/projects`, `slice/restore`, `slice/review-copies` and `tools/world-drafts`.

## Technical decisions (harvest map §6)

**slice/action-dates, as it is built** (a session, under Bob's delegation, items 208 and 243). (a) A rule's time is counted from the letters it is about: an answer from each request, the decision of an appeal from each letter asking to reconsider. Where that can't be told, the member names the start. *Reading.* (b) A day a date was met is held to the day of the place it is due in. (c) A date that an event, a closure or a calendar may move is looked at once a day until its passing is told, then ever more seldom. *Tradeoff:* a date brought back to life may be told late; each reading is right at once. (d) Whether a case's record of actions moved is `null`, "can't be told", where two changes of a risk, or of the profile, may have undone each other. *Tradeoff:* the case reads undetermined until it is checked again. (e) What a proposal held goes as it is taken up; that it was made, and by whom, stays. *Tradeoff:* the machine's words before a member's edit can't be read again. (f) An act is cited from a draft by its action, so a draft can't point to the first of two letters of one action. (g) `takeReminder` keeps a reminder only for a member who joined the action's project; else the plan keeps its own. (h) `deadlinesFile` writes its own sentences, since a file is no screen. (i) A rule that can't be told to be for the office stands in the list with that reason, so that a member who knows may state its date; what a member stated isn't judged by it again. (j) A rule's date is named by the rule and its start, or by the letter that wants one, and not by the office, whose level a profile may come to tell. *Tradeoff:* where the office an action is addressed to is changed, a date stated for the one before stands, and the same isn't proposed for the new one. (k) No words of a member are in what a case is given of the outward acts, so that some were removed is told of `slice/escalation`'s alone. *Reading* of `2tmbhk`.

## Left open

- `openRequestsFor` waits for `slice/case-signing`, `registerReplyFollower` for `slice/plan-replies`.
- The rest is on [the unit's page](docs/engineering/slices/port/owed/w14-action-dates.md).

Known faults: none in what this changes.

## Notices

- Closed by this, each read: `nzg03wq9j`, `n3kma7qzs`, `nb5z7h65q`, `nec18pe9n`, `nty76zb0h`, `natcf23az`, `nrfjeba05`, `n0n7j2vrd`, `nk3xv3mer`, `na19nd85d`, `n6bf59vwn`, `n90awym4h` (the last share).
- Closed by this, since they ask nothing of the code as it is (`8tgk19` is retired, and no package here cites it): `nkw2dds7q`, `nbjyfk3hv`.
- Open on packages this changes, and not touched here: `nskt0cra0` (`app/plane`: consumers of `substrate/entities`, `people` and `money`, which aren't on `main` yet), `n6y57x91t` (`ui/find`: telephone numbers; this only lets it mark an action).
- Open on packages that this only uses; they are other jobs', on what an expunged document leaves there, what the assistant reads of a paid standard, telephone numbers, and the like, and this branch touches none of it: `intake/withholding` `nesz30c95`; `slice/action` `n4fh9ga3g`; `slice/case-drafts` `n04n9c37c`; `slice/case-facts` `n5bvm445r`, `nzpfy7hjd`; `slice/determinations` `nmv8bna9w`, `nn1h913mj`, `n9xwqhfc7`; `substrate/entities` `nnkv475yw`, `nmsnp2n9k`, `np0cg8nfd`; `substrate/norms` `nxh1d8dm8`; `substrate/obligations` `npgyc4c6c`, `nkx9tt3h6`; `kernel/provenance` `nzqt6b68z`; `found/jurisdictions` `n81025sf8`; `substrate/organisations` `nr991nqsq`, `n9451g4j7`, `ndxj3sn5p`; `slice/docket` `nqtfgkrv0`; `slice/case-checks` `nnp66pceb`, `njtd3tgv7`; `slice/case-document` `npry4jngr`; `substrate/money` `nbpt7z43f`, `nk7v8fv17`, `ny5j1sk55`; `substrate/norm-binding` `nm0cjpkhb`; `substrate/analysis` `n0yvv2abf`, `nh2xfqeqs`, `n9kde17j9`; `slice/case-judging` `ny0rka9bc`, `n3fd68j9k`; `intake/review` `nd40xjwgh`; `slice/follow-readings` `n4v6swqf7`; `substrate/ties` `nyf25jxyw`, `nec5t75vb`; `intake/gathering` `npcgem4bx`; `intake/interpretation` `n990hegzh`; `intake/text` `nzyzy66w2`; `slice/answer-check` `nvvxm9m1n`; `slice/docket-signing` `nja4j5qwd`; `slice/export` `nrbc6ntyd`; `slice/looks` `n9mqv0s0c`; `slice/register-imports` `n63npa5s1`, `ng824g28q`; `slice/register-list` `nb021mxsq`; `slice/registers` `nbnvd8dr9`; `slice/renditions` `nwa6p886w`, `n45k6r0ge`; `slice/sweeps` `n07h8sw8j`; `substrate/datasets` `n3j4w5ps3`, `neh36vsrc`; `substrate/money-sums` `n8zddmx2v`; `substrate/people` `nh6ngtmtb`; `found/register-files` `n4v1a2xx0`; `slice/filings` `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`.

Questions for Bob: none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq