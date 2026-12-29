# br-route-2: what is left
Not read by anybody else yet; no pull request. body.md is its text.

**Tell of pull request 1227:** it lands with the flaw that account.md names (three kinds refused `asked_unknown`). Either this branch lands with it, or the five lines of `PLANE_PACKAGE` in packages/app/plane/src/own.ts go into claude/br-route.

For part 3 (beside the button): `asked_of_thing` needs a request's run too: `runOf` in ui/feed src/asked.ts, and `workItem` in src/items.ts, which already gives each state its sentence; draw from those. `start_assistant_on` takes an item's id. `expunge_asked_words` has no button yet, and answers `run`: where that isn't null, the screen leads on to `expunge_from_assistant`, since the run keeps a copy.

For part 4 (shared): `ownOf` and `askedBy` go by the asker; they must go by the holder, and `start_assistant_on` with them, so only who has it may give it over. `asked_handed.by_actor` says who gave it. A run is told to its own member alone, so to anybody else `AskedRunReader` answers `null` although it was given: tell them by the row of `asked_handed`, and offer nothing. If a request passes to another member, `assistantRoute` opens a second run, for it keeps one for each member: decide whether a request with a run may be passed on. mark_items_done must ask whose it is. The rest as in br-route/left.md: maySee of all named for each reached, a holder table, the Status item, three kinds never shared; and the buttons' words change again.

PLAN_WORK, for whoever lands second: the row of br-route/left.md. Nothing more is needed for its run: `runOf` asks the run of every request that says `plan_options`, given over or not, since recording a reply may have begun it. Its button may say "Do it yourself, or start the assistant on it if you have one", once PLAN_WORK is in WORK_TAKEN.

What slice/assistant's contract lacks (Port B's; written in docs/engineering/slices/port/owed/br-route.md; no notice raised):
1. `runOfRequest` can't say that a run was cut short as it was opened. Told apart here by "credential ended, nothing looked at".
2. One run for each request, for good: a member who leaves the estimate, or whose run broke off, must mark the request done and ask again.
3. Nothing tells beforehand whether `assistantRoute` would take a request; app/plane works out the project again (`projectFor`). A request it would refuse for itself (a run may not read all of it) is offered, and refused as it is pressed.
4. Its item `run_waits` leads to no page from the queue.
