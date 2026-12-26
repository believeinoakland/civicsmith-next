# Findings of the blind check (src and test at 624cfcc17), written before the account was read

(packages/slice/reevaluation/ is left out of paths)

V1 defect src/reading.ts:211, 318, 145-149 (`heldBack`, `isWaiting`). A fall jumps a question. Low rests on an account, mid on low, top on mid; the account is taken back. Probe chain.cases.ts: low account_withdrawn, mid [] , top rests_on_weaker (two axes) at once; after low is looked at, mid is told and top goes quiet; after mid is looked at, top is told again. A question whose own fall is held back has no cause standing, so its heldBack is false and what rests on it isn't held back. Breaks byg757 and the promise of `rests_on_weaker` ("Until then what moved beneath that question is its own to look at first").

V2 defect src/consumer.ts:81, src/met.ts:88. What `found_wrong_unseen` tells is lost from the lists. `stands` is what stands for the scheduler, which meets the conflict as `found_wrong`. Probe p1: bo has found_wrong_unseen in reevaluationOf, his queue and `reevaluations`; ann, who sees both sides, closes her found_wrong; reevaluationOf still tells bo his, but his item and his list entry are gone. Breaks `reevaluations`, REEVALUATION_ITEMS, 1z5vwa, pqp2ac, rmtb4v.

V3 defect src/closed.ts:131-134 (`seesAll`, `sees`); src/acts.ts:176. Once no account holds the leg, sight of a closed cause is asked by `heldAndVisible` alone, which is false for what is held no more and for an entity. Probe p4: open document expunged, `gone` closed with a note, leg withdrawn: reevaluationWords [], closed [], expunging by act nothing_there, by the document's id not_said, and the words still stand in `note`. Same for a leg on a derived connection, whose ends are entities (heldAndVisible of an entity is false, probe p2). Breaks CauseClosed, reevaluationWords, expungeFromReevaluations; 5sa174, 9vk4q9, etn4a5.

V4 defect src/closed.ts:24-28 (`idsIn`) against `toldNow` in the same file. For source_moved, annotated, date_moved, participant_corrected the thing itself is not kept in closed_thing where a leg's grade was read through it and no leg names it (FlagEvent.through; an event that started an occurrence). Once it is purged the act is withheld from all, and expungeFromReevaluations({purged: it}) finds no note, so the words stay. By reading. Breaks expungeFromReevaluations "By something purged", arfayn.

V5 defect src/reading.ts:199 (`lastAct` from `live.at`). Not told to all alike. BasisHeld.at of the live basis is the newest act that the history answers this call, so an act on a limited leg counts for whoever sees it alone. Probe p3: after ann cites a limited document in low, ann is told rests_on_weaker of mid, bo is told record_flagged instead. Breaks `rests_on_weaker` ("so that this is told to all alike"), m3nb22.

V6 gap src/causes.ts:40,72-73; contract.ts ReevaluationStart; app/plane/src/compose.ts:1675. conflict_found and conflict_found_unseen are never told; no handle of slice/docket-signing; and with nothing asked, `unread` doesn't say so, so an empty answer claims that nothing stands. Breaks the contract's `conflict_found`, ar00xf, the task's (b). The code exists on origin/claude/w10-docket-signing.

V7 gap src/reading.ts:364 (`sideOf`), src/feeds.ts:60. A leg on a whole norm (portion null) is never told of a portion found wrong, and a leg on a passage never of an amount read from it that was found wrong: no cause, no `unread`; the feed gives an amount no ids. slice/contradiction counts both as resting on the side (`ConflictAsking`, `conflictsToDisclose`). Breaks 1z5vwa, rmtb4v.

V8 gap src/reads.ts:102, src/items.ts:204. Cost under ten thousand questions: every page of `reevaluations`, whatever its limit, looks whole at every question that may stand or is owed; one change that reaches ten thousand has each reading do ten thousand whole looks, each with chains of every version, until the consumer has done them at 20 a firing. The next page does it all again.

V9 gap src/consumer.ts:27,35, src/met.ts:88-97. Of what waits only 500 are weighed by what they serve, picked by when they began to wait: after one change that owes thousands at one instant an objective's open gap outside the 500 comes behind. Breaks pnt2q9.

V10 gap test/reevaluation.test.ts:4. test/workers/walking.cases.ts (five cases) is run by no test: the list is moving, others, closing, telling, keeping. They pass when run by hand (check/walking.cases.ts), but nothing keeps them so. Breaks gjgwft.

V11 standard src/causes.ts:40. A comment holds open work ("Nothing reads these yet ... will"). 253mer.

V12 gap src/acts.ts:87,99,176,188 with edge/words/src/words/outside/refusals.ts:309-313. The facts `cause` and `act` have no words, so a refusal shows the bare name. The task: "each fact has its words in edge/words".

From the account, read after the above:

A1 gap src/events.ts (`ONE_RUN_MILLISECONDS`, `isToldBy`). By the unit's page, a change by the publisher within an hour of a document's going out of use is told with that and not beside it. So a `source_moved` in that hour is never told, and closing `out_of_use` answers its event. Breaks the contract's table ("the same thing moving in the same way") and z5zsfd.
