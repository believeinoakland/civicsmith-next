# w11-understanding-contracts: account

**Done.** Branch claude/w11-understanding-contracts, one commit, not pushed, documents alone: docs/engineering/slices/splits/contracts/slice-understanding.ts, slice-reevaluation.ts, slice-aspirations.ts, and docs/engineering/slices/port/owed/w11-understanding-contracts.md. Source: main at 6292a6ffb. No pull request opened; nothing raised in the viewer; canon not folded.

**Sizes, formatted / bound:** understanding 80,245 / 82,465 (two checkers, parted at "what the system noticed and nobody asked for", 49 and 31 KB); reevaluation 39,018 / 39,753; aspirations 39,094 / 40,409 (one checker each). No further cut. Bound is measured by a script that writes the imports and ` = ...Impl`, not by real code.

**Checked.** By script (items.mjs, lib.mjs, u.mjs, r.mjs, a.mjs, build.mjs in the scratch folder; `node build.mjs -c` lists every changed or new item with its reason): 180 items on main, as in the drawing; each in exactly one paper, but RegistrationRefused and private ActRefused (each has them) and the 13 divided ones. Citation titles agree with the canon. The three papers type-check without an error with every paper on main and wave 10's (tc.mjs), as do the slots registerRestingReader and time's registerHypothesisTest. tsc's other errors were in packages and papers outside this unit, of the scratch set-up (module type) where I looked; I did not go through all of them. No test applies.

**New items:** understanding: understandingRebuild, restingReader (user: the root, for intake/withholding), DecisionOf and decisionsBy (user: aspirations). reevaluation: reevaluationRebuild. aspirations: aspirationsRebuild. Divided, under own names: hypothesisWords/expungeFromHypotheses, reevaluationWords/expungeFromReevaluations, aspirationWords/expungeFromAspirations, the feeds, handles Reevaluating and Aspiring, REEVALUATION_ITEMS.

**Changed items with users elsewhere:** Cause and Unread (slice/projects: `document_destroyed`; Unread may name an edition); PursuitSource (projects, action: no entries of one instant parted; projects that served once count too); registerOpenGaps, registerPursuitSource (projects: handle and package); holdHypothesis (ui/settings: may refuse noticed_unread). Understanding, Note and FalseAlarmReader keep name and package.

**Notices met in the words** (closed by the code): by understanding nx6xfn98f, ntz2fwgdq, nzqzsrf99, nsht4gy8k, n11w73vxx, n1y343d5k (all three pieces); by reevaluation ndbpzm81t, nczwdz661.

**Decisions, with their tradeoffs**
- `document_destroyed` is a cause of its own, for the team's own editions and others'. Two documents disagreed: ruling-606.md says nothing is owed here, slice/import's later paper says members are told by this package. Followed the later. *Tradeoff:* one more thing to look at though the conclusion stands.
- Acts on something noticed refuse `noticed_unread` where the source is silent. *Tradeoff:* the member waits.
- deleteNote asks for the password (0ww3af, "removing something for ever"). *Tradeoff:* one step more for a private note.
- A re-evaluation is shown only to who may be told of every cause it closed. *Tradeoff:* some see less of who looked.
- Only causes that can lower a strength hold back `rests_on_weaker`. *Tradeoff:* news may come while a conflict stands beneath.
- reevaluation takes servesNow of slice/inquiry in place of `serves` at its start. *Tradeoff:* bound to inquiry's slot.
- ThingUnknown goes to aspirations, against the drawing. The kinds "what the team is after" are refused by the form of an id, so understanding rests on nothing of aspirations.
- Each finding is looked at whole once a day; chosen, not measured.
- An expunging asks the hold of the project only where all that is named was made in one; else of the whole team. *Tradeoff:* a mixed act waits for any hold.

**For who moves the code** (in full on the page, "Owed by others" and "Owes")
- Beneath first, one job: detectorNoticedBy (money), obligationsChangedAfter and overdueNow (obligations), progressionsHolding (calendar; it blocks workServes for documents), LegMove in a copy put back and `at` in basesHeld (question-reading's paper; without the first, closed causes come back in a copy).
- Order: that job; the names job (understanding, reevaluation, aspirations as contracts alone, projects, action: five), after docket-signing stands; understanding; aspirations; reevaluation. Five pull requests, main whole after each.
- Handles: project-stances takes Reevaluating; project-journal and projects Understanding; case-preparation's piece Reevaluating in wave 13. No other package's world starts any of the three, so no starter now; one is worth it from wave 12 (tools/world-understanding).
- understanding's source (about 195 KB, the drawing's estimate) is written by two, parted where its checkers part.
- Wave 10's papers were read at ec6d8db80 on claude/w10-docket-contracts, not merged then. They promise what is needed (undisclosedOf with `whole`, docketMovedAfter, DocketSigning). Look once more before landing.

**Questions for Bob:** none new. `document_destroyed` hangs on qd8st048v and qb8436jb9, both open; if he decides otherwise that one arm of Cause goes.
