# br-law-ended: account
Branch claude/br-law-ended, commit 5ff794fa8 and a merge of main. Unread by anybody else.
- The table of states of the item is in the head of packages/slice/action-dates/contract.ts ("what is told of a law that ended"); that of a date is above it. No other paper was written: the entry, 1108 and 1152's own decisions settle the design.
- src/ended.ts (new) is the core; src/teller.ts now shares dutiesOn with it.
- Nothing is stored. "Once" is the item's key: action, norm, last day; what a member did with an item is kept under it.
- app/plane needed no wiring: it binds ACTION_DATES_ITEMS whole.
- Tests: "a law's end takes the dates after it..." (told.cases.ts), "a rule's date goes with the source of the duty it is..." (dates.cases.ts), and normEnded beside each duty in force.cases.ts of obligations.
- One check with five suites at once, beside another worker's, failed on storage timeouts alone (and the kernel killed a process for memory). Run apart, all pass.
What a reader might look at first: endedOf where a date names no law (all of them must have ended); isMovable of src/consumer.ts, by which dates that name a law are looked at again too; the cost of lawsEnded, which reads every action that goes on, as the item for members who left does.
Not shown by a test: a member who may not see the norm (their own reading, as in obligations); the "_by" texts.
