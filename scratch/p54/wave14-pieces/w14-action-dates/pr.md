TITLE: slice/action-dates has its code: the dates of an action, reminders, proposals, and the action shown whole

BEFORE IT IS OPENED: take out this head (three lines); take out what has landed or been mended since; give the last merge's facts as they then are.
-----
`slice/action-dates` is written whole from its contract, in the split of the packages over 100 KB (harvest map §6 items 525, 528 and 529, wave 14).

## What it does

- States the dates an action runs under, each by what it is counted from, and settles them as met or waived. The day is worked out at each reading; no table holds one. It proposes the dates of the place's rules from the letters each rule is about.
- Records a letter and the date of what follows it in one commit.
- Reminds a member; notes once that a date passed, with how it was worked out; tells the members when somebody who held an action has left.
- Shows an action whole, the actions at a glance, an action's history, and a file of deadlines.
- Takes what the assistant proposes for an action; a member takes it up or sets it aside.
- Gives a case its record of actions, and tells whether that record moved. Expunges its own words.
- `slice/action`: a change of what a request seeks is judged within the transaction, so that a proposal of it can be taken up.
- `slice/network`: a week in which a member only recorded a letter, or stated or settled a date of an action, is counted (`mdtadz`). `app/plane` gives it both feeds; a line names its place in the feed and no action.
- `app/plane` starts it and hands on its readers; `edge/words` has its words; `ui/find` can mark an action.

- Proposes a rule's date only for the bodies it is for (`flb2-foia.md`, "Must act"): none where the rule is for others, and where that can't be told, that it can't, with what the date is if it is.

## How it was checked

Its cases run over the real packages beneath. A blind check read it against its contract and found fifteen faults, all real and all mended, each with a test but one: how seldom the consumer looks again at a date that can move isn't tested, since the tests' world doesn't show the alarm. `pnpm check` of `slice/action-dates`, `slice/action` and `edge/words` passed; so did that of `slice/network` and `app/plane` after the last change; `slice/plans` and `slice/escalation` type-check.

## Contract changes, and who must act

- `slice/action-dates` `OutwardActSource` -> `slice/escalation`: `escalationActs` gives each act as `{ action, act }`, with the escalation's id, and answers `sees`. Its code is on claude/six-escalation.
- `slice/action-dates` `beforeStarting` -> none: `countedFrom` gains `starts`, what the day named is the start of. No screen asks it yet.
- `slice/action-dates` `ClockProposed`, `beforeStarting`, `deadlinesFile` -> none: `due` may be a `DueUntold`, and the kind is a `KindOffered`; no screen asks them yet.
- `slice/action-dates` `ACTION_DATES_ITEMS` -> none: `DateWorkedOutCode` is new, and `edge/words` has its words here.
- `slice/action-dates` `ActionDatesStart`, `ActionProposal`, `ClockProposed`, `outwardActs` -> none: met in `app/plane` and `edge/words` here. `anchor` of `ClockProposed` may be `null`.
- `slice/action-dates` `takeReminder`, `clocksProposed`, `ActionDatesConsumer`, `BasisMalformed`, `ReplyFollower`, `registerReplyFollower` -> none: comments alone.
- `slice/network` `NetworkStart`, `startNetwork`, `WorkCounted` -> none: `worked` takes `actions` and `dates`, given here by `app/plane` and the worlds of `slice/restore`, `slice/review-copies` and `tools/world-drafts`.

## Technical decisions (harvest map §6)

**slice/action-dates, as it is built** (a session, under Bob's delegation, items 208 and 243). (a) A rule's time is counted from the letters it is about: an answer from each request, the decision of an appeal from each letter asking to reconsider. Where that can't be told, the member names the start. *Reading.* (b) A day a date was met is held to the day of the place it is due in. (c) A date that an event, a closure or a calendar may move is looked at once a day until its passing is told, then ever more seldom. *Tradeoff:* a date brought back to life may be told late; each reading is right at once. (d) Whether a case's record of actions moved is `null`, "can't be told", where two changes of a risk, or of the profile, may have undone each other. *Tradeoff:* the case reads undetermined until it is checked again. (e) What a proposal held goes as it is taken up; that it was made, and by whom, stays. *Tradeoff:* the machine's words before a member's edit can't be read again. (f) An act is cited from a draft by its action, so a draft can't point to the first of two letters of one action. (g) `takeReminder` keeps a reminder only for a member who joined the action's project; else the plan keeps its own. (h) `deadlinesFile` writes its own sentences, since a file is no screen. (i) A rule that can't be told to be for the office stands in the list with that reason, so that a member who knows may state its date; what a member stated isn't judged by it again.

## Left open

- `openRequestsFor` waits for `slice/case-signing`, `registerReplyFollower` for `slice/plan-replies`.
- The rest is on [the unit's page](docs/engineering/slices/port/owed/w14-action-dates.md).

Known faults: none in what this changes.

## Notices

- Closed by this: `nzg03wq9j`, `n3kma7qzs`, `nk3xv3mer`, `na19nd85d`, `n6bf59vwn`, `nhd415jyb`, and the last share of `n90awym4h`.
- Open on packages this changes, and not touched here: `nskt0cra0` (`app/plane`: consumers of `substrate/entities`, `people` and `money`), `nh596912c` (`edge/words`: how a corrected standard reads), `n6y57x91t` (`ui/find`: telephone numbers).
- The others that `canon notices --below` names are on packages this only uses, and speak of nothing it changes: LIST THEIR IDS AS THEY THEN ARE (below.txt).

Questions for Bob: none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
