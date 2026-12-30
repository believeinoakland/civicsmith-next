# br-route-2: what is left
Read, and its pull request open; not merged. On merging: number the item (rulings), fold the texts body.md names, `notices-done np97jx0rb --by <pr>`.

For part 3 (beside the button): `asked_of_thing` needs a request's run too: `runOf` in ui/feed src/asked.ts, and `workItem` in src/items.ts, which already gives each state its sentence; draw from those. `start_assistant_on` takes an item's id. `expunge_asked_words` has no button yet, and answers `run`: where that isn't null, the screen leads on to `expunge_from_assistant`, since the run keeps a copy.

For part 4 (shared): `ownOf` and `askedBy` go by the asker; they must go by the holder, and `start_assistant_on` with them, so only who has it may give it over. `asked_handed.by_actor` says who gave it. A run is told to its own member alone, so to anybody else `AskedRunReader` answers `null` although it was given: tell them by the row of `asked_handed`, and offer nothing. If a request passes to another member, `assistantRoute` opens a second run, for it keeps one for each member: decide whether a request with a run may be passed on. mark_items_done must ask whose it is. The rest as in br-route/left.md: maySee of all named for each reached, a holder table, the Status item, three kinds never shared; and the buttons' words change again.

PLAN_WORK, for whoever lands second: the row of br-route/left.md. Nothing more is needed for its run: `runOf` asks the run of every request that says `plan_options`, given over or not, since recording a reply may have begun it. Its button may say "Do it yourself, or start the assistant on it if you have one", once PLAN_WORK is in WORK_TAKEN.

What slice/assistant lacks (Port B's), raised as notices on 29 December: a request keeps one run for good, and nothing tells beforehand whether the route would take a request (`assistantRoute`); a run cut short can't be told from one left unanswered (`runOfRequest`). On ui/home `queue`: nothing in the queue opens the panel.

Since the reading: ui/feed `eachOnce` (src/asked.ts) leaves out the assistant's `run_waits` where the request says it. Part 4: it goes by the caller's own items and runs, so it needs no change; only a request's holder has its run. A run whose time was over is told as `run_broke_off`, never as none. A new op asked by the root about requests goes into `LOOKS` of app/plane src/asked.ts, or a missing package is found only when it is asked.

Not mended: a member who expunges their words on one device in the very moment they press "Start the assistant on it" on another is answered `run: null`, though the run then opened holds a copy. It stands in their queue as `run_waits`, spends nothing, and its words go when it is answered or its time is over.
