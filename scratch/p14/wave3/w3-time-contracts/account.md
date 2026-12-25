# w3-time-contracts: account

Done: both papers and the unit's page, committed as ea4da6e4 on claude/w3-time-contracts (not pushed; no pull request). Nothing under packages/ changed. No test ran, since there is no code.
- docs/engineering/slices/splits/contracts/substrate-time.ts, substrate-calendar.ts; docs/engineering/slices/port/owed/w3-time-contracts.md.
- Script: /tmp/claude-0/s/247088040317/scratchpad/wave3/w3-time-contracts/make.mjs (report.txt beside it). All 178 items of the source stand in exactly one paper (105 time, 73 calendar), text unchanged but for the changes listed in changes.mjs with reasons.
- tsc over the two papers in the place of the contracts, in a scratch copy: no error.

Sizes (paper formatted / bound to code, bound version generated and formatted): time 71,706 / 74,659; calendar 58,676 / 60,651. One checker each. Time has 341 bytes left under 75,000.

New in time (15), with users:
- TeamEvent, TeamDocument, TeamTime, teamTime: calendar (lateness, expected meetings for the team, settled stages).
- eventListed, attestationSeen, eventGrade, noHypothesisCited: calendar (instances, the overdue feed, grades and walks, its two acts that write world facts).
- askForDate, holdEventFound: ui/find. DateGiven, DateReadGiven, DatedFactGiven, AttestationGiven, SourceRowGiven: types alone, for ui/find.
Changed in time: DrawnFor (a third kind, the member who asked, told to them alone) and AttestedBy, for the new acts; TIME_READINGS, timeRebuild, startTime, registerHypothesisTest, TimeRecordType, TimePart, eventsResting, eventKinds (without `placed`), as divided.
New in calendar (18): its package, readings, handle, rebuild, start and two codes; CalendarRecordType, CalendarField, CalendarPart; takeOutOfStage, NotPlaced, StagePlacing, placingsIn, placingsOf (ui/document); stageKinds, stagesResting (app/plane).
Changed in calendar: Instance (`weakest`, for slice/projects); placeInStage, StageReading, overdueRaised, TIME_ITEMS, for the taking out; registerInForceResolver, filled by the root; the seven functions that take a handle take calendar's; the rest only name calendar where they named time.
Must act: none, since no contract on main changes.

Notices taken: none were open. Raised, both on substrate/time, both seen in the code and not run: n7tfaedzg (`Event.putOff` moves with a date only a hidden attestation states), namzcrbh7 (`EventRelation`: the grade of a hidden governing attestation is told). The unit that moves time's code mends them.

Decisions, with tradeoffs:
- The team's sight is one reader made for a reading (teamTime), not single functions: each document's limits are read once. Its when is derived among the open attestations, so an expected meeting dated openly is matched even where a limited document governs; today it isn't.
- No second slot for the test of hypotheses, against the drawing's estimate: calendar asks time (noHypothesisCited). One holder and no world with a second slot; one more item in time.
- Two reads the drawing doesn't name: eventListed (an instance can't be refused as stale) and attestationSeen (the overdue feed's positions need it).
- The own-sight half of "events linked to a body" needs nothing new: eventIdsConcerning and eventOf give it.
- obligations and following take `calendar: Calendar`; norms offers its resolver and app/plane registers it. Eleven tests' worlds must start calendar; those that start norms alone don't change.
- takeOutOfStage: any member who may place, whoever placed it. `not_placed` is one answer for "not there" and "not yours to see", so a member isn't told which.
- A placing taken out rests on nothing, so it doesn't keep a document from being limited; its history is then unseen outside those projects.
- An event counts once in a stage by the id it stands under, though merged events were both placed.
- placingsIn (history of an instance) and placingsOf (where an item stands) are two ops with one answer type: two acts to word, and no act with arguments that exclude each other.
- weakest names the item placed, not the placing; the first placed where several are equally weak.
- TimeStart keeps `traverse`, which time no longer uses: taking it out changes 26 callers. It can go with the next change of TimeStart.
- A date a member reads has an undetermined grade, as one taken up from a proposal has.
- Types for calendar's own `unknown` arguments aren't written, since only time's were asked for.

By piece, what the builders must know (sources, new code, handles, worlds, tests): under "Owes" and "Owed by others" in the unit's page.

For the canon: words for vh3ss6 (with the coordinator), y74wrq, q31m4r and the division of the keys are in the page. Not folded.

Questions for Bob: none.
