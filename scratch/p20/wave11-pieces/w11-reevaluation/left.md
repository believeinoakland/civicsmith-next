# claude/w11-reevaluation, after part 1 (all committed and pushed; based on claude/w11-names 1bef58a7e)

Bound in contract.ts: REEVALUATION_PACKAGE, startReevaluation (registers nothing yet, provides one op), reevaluationOf. All else is still `declare`.
`slice/reevaluation` alone is changed, with the unit's page docs/engineering/slices/port/owed/w11-reevaluation.md (decisions, tradeoffs, questions: keep it current; its "Owes" goes).

## Where things are (packages/slice/reevaluation/src)
- state.ts: head = tables of states and which place answers each fact. State, runIn, keep, secret(). tables.ts: every table for both parts (head says what each holds); no new table should be needed.
- causes.ts: CAUSES (code -> read, told: feeds | "whatever_moved_beneath" | "in_turn", mayWeaken), causeId, Feed. conflict_found(_unseen) are "undisclosed_unread_yet".
- found.ts: HeldCause, isTold (the only sight filter), shown, newestFirst, idsOf/thingOf(target).
- reading.ts: `lookAt(new Reading(state, ctx), question)` -> Look { question, bases, legs, causes (standing, unclosed, untold ones too), unread, closings, flag {stamp, events[{key, by: cause id | null}]}, strengths, heldBack }. One Reading per call: it remembers chains across questions.
- events.ts: flagRead, the record's flag matched to causes. strengths.ts: isWeaker, fallNow, meetStrength. editions.ts: editionsOf (all), editionsNow (newest standing per case), signedAt, readsNow.
- closed.ts: keepClosed(state, tx, act, question, causes, eventKeys), closingsOf, actRead (null = the call may not be told of the act; words null once a document that stood is gone), closedShown, seenNow.
- rests.ts: writeRests(tx, question, legs, published), questionsOn(state, ids, how?). met.ts: meet (returns the new ones), metAt, metSince, lookedAt, heldBackAtLastLook. heard.ts: hearDocket, hearImport (fold a feed's item, in the transaction that moves its position), positionOf(feed) = key in `kept`, contestsOf, editionNamed. flags.ts: openFlags.
- reads.ts: toldOf(look) = the public Reevaluation, reevaluationOfRun. values.ts: PAGE_MAX, TEXT_MAX by type, parser, lineOf, limitOf.
rests.ts writers, met.ts writers and hear* have no caller and no test yet: yours are the first.

## Part 2, how it fits
- causesOn(version): filter each cause's `legs` to that version, drop those left with none; causes with no leg: keep where `about === version`, drop record_flagged. unread likewise (`leg.version`, `about`).
- reachedFrom: restingOn for the questions, then legs whose target names the id. `restingOn` refuses the scheduler.
- recordReevaluation: look before the transaction; the given ids must be among causes.filter(isTold); in the tx see again closingsOf().has and flagOf's stamp. Insert REEVALUATION (act: ActId drawn at random; at; drafted JSON) and NOTE, keepClosed with the keys of events whose `by` is among the closed causes, meetStrength for a closed rests_on_weaker/weakened (Look.strengths; HeldCause.thing === StrengthRead.strength), TOLD row, then settleFlag with the stamp only if every event is `by: null` or by a cause closed now; `flag_moved` is no refusal. A working try-out of this (closing, reopening, moving again, a cause bo may not see) is closing-scratch.cases.ts.txt beside this file: it passed; take it over through the op, and delete the use of src/.
- Consumer, per feed: page after positionOf(feed) -> ids -> questionsOn -> LOOKED.owed; hearDocket / hearImport; write what was found before the position. On a look (scheduler's ctx): writeRests, meet, meetStrength for every Look.strengths, lookedAt(…, look.heldBack), one "finding_moved" in TOLD if meet() returned something. What rests on a question that fell must be looked at too (whatever moved beneath). A "published" move: the new edition's findings from editionAsSigned's chain.
- The scheduler's Look has no `flagged` (import's ops refuse it): raise "finding_moved" from the import feed itself, "flagged". `contested` is always told to it.
- LOOKED.owed is free text for the moment something became owed; at = null for one never looked at (asOf null).
- Feed positions here follow the clock (max(last + 1, now in ms)), so a copy goes on past those given: no counter is kept.
- expunge: CLOSED_THING(id, act, question, stood); stood = 1 is a document or account held as the note was written. purged id -> acts by CLOSED_THING.id; documentsGone -> id with stood = 1; LEAVING for one a hold keeps, so later documents don't wait.
- reevaluations: order must come of what the call may see (a hidden cause must not move a finding up).
- conflict_found: left for wave11-pieces-5b. In lookAt as `weakened`, by edition (foundWrong's `_unseen` shows how); toldNow in closed.ts knows both.

## Tests
- test/workers/world.ts (docket, import, steps, this package) over beneath.ts (from tools/world-docket, plus standing acts and the handles it keeps back); callers.ts, using.ts copied from there. world() returns `reevaluating`; items are bound with [] : give REEVALUATION_ITEMS. cases.ts of world-docket works with `w as never`.
- support.ts: asked, rest, concluded, concludedAnew, seenOf, told, one. Cases: moving (4), others (2), all pass; about 2 s to 9 s each. turbo.json is there with one task; split it if yours pass five minutes.
- Facts met: files given read `unrated` on capture; connection D stated is the easy letter. A question on a limited thing needs `limited: true`, and the limit comes first. w.draw(project, question) then w.settle() for unseen marks. Advance the clock between two moves, or their events are one. `published()` freezes B on two axes the record doesn't give, so `weakened` stands twice there.
- Not walked yet: publisher's new edition / withdrawal (movesOf), norm, obligation, calculation, underived, annotated, date_moved, participant_corrected, own later edition: for the walk of the tables.
- run: t.sh beside this file (type-check, then the package's test file).

## Notices, questions
No open notice on the package or below it (canon notices, --below). None taken. Contract changes: none (items bound; every comment and signature as it was); users: none must act.
Questions: one technical (the page, "Questions": rests_on_weaker over a question the call may not see). None for Bob.
Still to do at the end by the last writer: app/plane, edge/words (proposed words of flag_moved in owed/w8-question-family.md), slice/restore's list, READINGS, rebuild; `pnpm check`; then no pull request: "WAITS TO LAND: claude/w10-docket-family".
