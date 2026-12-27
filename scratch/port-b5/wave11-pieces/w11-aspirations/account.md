Branch claude/w11-aspirations in /home/user/w11-aspirations: one commit over 836, then origin/main merged in without a conflict (837 to 840). NOT pushed, no pull request: whoever lands it does both. The checks below ran before that merge; after it, only the type checks of slice/aspirations, app/plane and edge/words.

DONE
- slice/aspirations whole: contract bound (18 ops, 14 other items), src/ (tables of states and of who answers each fact in the head of src/state.ts), CLAUDE.md, tests: aspirations 6 cases, goals and pursuit 3, removal, purge, feeds and a copy put back 5, shapes 1.
- app/plane: startAspirations after understanding; package, readings, rebuild; workServes to slice/inquiry, steps, bias, intake/acquisition, slice/standing-acts (the slot of operations), follow-readings, standing (it had `() => null`). For an act or a follow, asked over its own id and over its thing, the stronger answer standing.
- slice/network: `worked.aspirations`, a feed of its own name. The tests of slice/restore and of slice/review-copies give it too (the second isn't in the task; it doesn't compile otherwise).
- edge/words: acts, refusals, vocabulary `aspirations`, facts `progression` and `entity`, unmet types.
- Page: docs/engineering/slices/port/owed/w11-aspirations.md. "Must act": none; `canon merged --dry-run` raises no notice.
- `pnpm check` passed for slice/aspirations, slice/network, app/plane, edge/words, slice/restore, slice/review-copies. Biome clean. Key lists are the canon's.

CONTRACT CHANGES (no package uses the changed items)
- reviseAspiration, reviseGoal: `was: string | null` (flaw nzpdn2b4q): null for whoever read that the words were expunged.
- startAspirations, comment: the consumer also removes a dead end met on a purged project's aspiration in another project (a table clears by one project, so the purge can't reach it).
- recordDeadEnd, comment: `null` on a project's own aspiration means that project; so it needs a place there, is seen by its readers and goes with it.
- NetworkStart.worked: one reader more; WorkCounted: comment.

NOTICES
- To close with this pull request: nzpdn2b4q (slice/aspirations).
- Not taken: nhznt452y on slice/network (t5w5rx, court orders): court orders come out with the docket (court-orders.md); it stood open when 834 changed the same package.
- `canon notices --below slice/aspirations` also names ngk368b6t (slice/understanding, z0917b: only an implements link changed, asks nothing) and nt8wx8g3m (slice/inquiry `Question`, who concludes a question: nothing here turns on it). The lander settles or explains these before auto-merge.

DECISIONS, with their tradeoffs
- What was done is one row, an act, and an aspiration's or goal's row only points at the acts that made it so; departures, links and judgments are the last act of their line. Nothing is kept twice; a read joins a few rows more.
- `inForce` reads every aspiration held at each question of `workServes`. One path for all reads; it costs in proportion to the aspirations of the team, not measured.
- `contacts` works out all pairs, and the queues of every project whose thinking the caller may read, at each call. Nothing goes stale; it grows with projects times questions, not measured.
- "Order the same queue differently" counts questions still worked at (open, surfaced). A member's own aspiration is compared in every project the caller reads, whether or not that member is in it: no reader given here tells another member's place.
- A judgment of a contact, and a goal, belong to no project: a hold is asked of the whole team for their words, and they count for no project's weeks.
- A revision may go on naming an entry the aspiration names already though the member can't see its documents; a new one must be seen. Else another administrator could not reword it.
- Expunging needs contribute even for words on one's own aspiration (etn4a5); the contract lists capability_missing there.
- Why something is revised is searched for persons too, not only the statement.
- The feeds are tables that never leave; the last position each gave leaves in a row of its own, so readers go on past it in a copy and after a purge.
- project_absent names nothing back; not_a_participant and not_joined name the project.
- New dependencies: kernel/provenance (`beginsWithAddress`), kernel/work (`parseDraftMark`).

LEFT UNFILLED, as told: registerOpenGaps, registerPursuitSource (slice/projects, slice/action).
NOT TESTED: the slots filled in app/plane have no test of their own (types and the program's start only).
claude/w11-reevaluation touches app/plane, edge/words and slice/restore's test too: whichever lands second merges those.

QUESTIONS FOR BOB: none.
