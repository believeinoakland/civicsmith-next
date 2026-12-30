# w14-action-contracts: account

Branch `claude/w14-action-contracts` in /home/user/w14-action-contracts, committed at 5823d55a1, not pushed, no pull request. Documents alone. Page: docs/engineering/slices/port/owed/w14-action-contracts.md. Papers in docs/engineering/slices/splits/contracts/. Scripts: /tmp/claude-0/s/952222146101/scratchpad/wave11-14-contracts/w14-action-contracts (run.mjs builds and checks the papers from source.ts, commit b63c016a9; chk.sh also type-checks; changes.txt lists each change with its reason).

**Four packages, not three.** Bytes formatted / bound (bound is worked out, not compiled): slice-action-keeping.ts 66,476 / 68,767; slice-action.ts 56,007 / 58,133; slice-litigation-holds.ts 43,094 / 45,149; slice-action-dates.ts 60,748 / 63,383. One checker each. Uncut, slice/action would be about 104,000 / 108,000 (worked out from the papers). Cut by the line of question-keeping and import-keeping, not the drawing's second line, which needs a second slot and splits the state, the stamp and the addressee. No user takes a handle for it: `Actions` is also the keeper's reading hold.

**Items.** 229 in the source, as drawn. 228 placed, by script: 139 word for word, 89 changed, 4 of them divided (ACTION_PACKAGE, ACTION_READINGS, ACTION_ITEMS, markPressure). One dropped: registerOpened, since wave 12's page asks for `gate` of slice/project-stances in its place. 88 new.
Type-checked together with every paper on main and wave 13's at b9ddcbb55: no error in the four. Each reader offered was checked against its slot. The contracts of filings, plans and escalation, with their imports divided, show no error but wave 12's moved names.

**Changed items, by reason (users: filings, plans, escalation, edge/words by contract alone, unless named):**
- What an action answers at once: actionOf, createAction, changeAction, changeWithReason, moveAction give ActionHeld; ActionListed, ActionShown, Disclosure, actions, actionHistory's ActionAct in dates; EntryShown loses `next`; SentAsked, ReceivedAsked lose `next` (SentWithNext, ReceivedWithNext in dates; filings).
- Holds: placeHold, holdCheck (kernel/store), KeptByHold, beforeReleasing, recordHoldNotice (598 (a), C1, C15); releaseHold is releaseLitigationHold (C6, name taken, password); RemovedUnderHold with `over`, `by` or null; RemovedUnderHoldSource, all feeds (C3, C4); publicationHeld, litigationHolds, pressures, PressureListed, PressureUnknown, sayNoHoldNeeded.
- Dates: ClockBasis, ClockAsked, LawMissing, ClockRefused, stateClock, ClockShown, deadlinesFile (DueAsk); remindMe, settleClock (C7); ClockStands; actionDeadlines.
- Acts: recordNoResponse, ReasonedChange, EntryHeld (C10); takeBackEntry, ActionConsumer (C11); askFromAction, markReplyPressure, markRecordedPressure; expungeFromAction; LawCited, TooMany, TextMalformed, BreachUngrounded (facts); suggestOffices.
- Slots: OutwardActSource and outwardActs are `{ read, movedAfter }` (escalation, case-checks). The rest: a handle's name or a package named.

**New, main ones and who asked:** keeper: ActionHeld, writeAction with its table, sightOf, entryOf, entriesOf, actionsHeld, actionsNaming, placeOf, linkedTo, claimStands, mayGoOut, toldOfAction, actionsResting. Action: entryIn, receivedIn, changeIn, judgeStated, judgeAddressee, registerLawCites, registerWordsCopied, copiesEmptied, expungeActionWords. Holds: publishingHeld, holdsOver, litigationHoldOf, pressureSeen, askFromPressure, expungeFromHolds, holdsResting. Dates: actionWhole, courseOf, clockOf, judgeClockBasis, datesChangedAfter, markableActions, datesResting. A rebuild in each.

**Notices met in words** (the code closes them): nzpr2d8jd, nrc1mh7ag, ndrs78cyg, nmqkbtvdv, nneeqyyyj, n0kawkytq by litigation-holds; nk3xv3mer, na19nd85d by action-dates; n5w9a03y0 by action-keeping; nn8yq0343 by action; n90awym4h by each. None raised, none closed.

**Decisions, with tradeoffs**
- No commit that records a reply files it on a docket (C16 (d) stands): fileFor may refuse until the arrival is named (558 (a)), and recording is never refused. Two acts for one reply.
- One expunging is one commit for each action, across packages, against the drawing: kernel/store's answer is already used so by the record. Several actions are several commits.
- A day is law's only with a norm on the action's list held as a law or an order (day_not_of_law). A member adds the norm first.
- A hold on a filing is found by the filing's own id: the docket's code must ask by it.
- `Actions` as an intersection of two holds: one opaque type more to explain, no second handle for users.
- arose_from is a row, no edge: the record's own reads don't show it.

**For the units that write the code:** six pull requests, main whole after each. Two before any code: (1) holds and dates as names passed on, with filings, plans, escalation; (2) the four papers as contracts, with edge/words. Then keeper, action, litigation-holds, action-dates, each by itself with app/plane (and edge/words from the second). New handles: dates and holds in filings and plans, dates in escalation. No world of a test on main starts any of this; a starter tools/world-actions of what stands beneath is worth it, with the third. Needed beneath first: slice/determinations with determinationWhole and successOf. Wave 13's papers aren't on main: look once more at b9ddcbb55's successors.

**Not done:** no second reader has read the papers blind. The change of ORDER.md, README.md and action.md is worded on the page for the coordinator. No question was raised in the viewer.

**Possible questions for Bob** (written so meanwhile; full options and costs on the page, under "Owes"; each ends "Do you agree, Bob?"):
- zvg7vw: a hold prompted by a reply keeps the whole action that reply stands in, since holds are asked action by action.
- 0ww3af: releasing a litigation hold asks for the password, since kept versions of drafts and texts go for good.
