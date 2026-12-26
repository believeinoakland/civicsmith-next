fs-contracts: done, committed on claude/fs-contracts, on main ea6bff8b0. Not pushed, no pull request. Documents alone; nothing under packages/ changed. No test ran, since no code changed.

WHAT IS THERE (/home/user/fs-contracts/docs/engineering/slices/)
- splits/contracts/intake-file-safety.ts: 83,287 formatted, about 85,400 bound (drawn 80; under 90,000)
- splits/contracts/intake-safe-views.ts: 21,495, about 22,200 bound (drawn 19)
- splits/contracts/intake-file-tools.ts: 25,374, about 26,000 bound (drawn 22)
- port/owed/fs-contracts.md: the unit's page (changed items with users and reasons, Met, Owed by others, Owes for both builders, plan of the splits, canon words and keys, Must act: none)
"Bound" is counted from today's bindings, 65 bytes for a new one; it is an estimate. File safety is over the drawing by the table asked for in its head and the slot's words.

CHECKED
- Main has the drawing's 133 items, none more or fewer. By script each stands in one paper, 120 word for word; TOOL_KEY stands in two and RegistrationRefused in three, as drawn. 23 names are new.
- Type-checked with no error in a scratch copy of the program: the three papers, app/plane, edge/words, ui/intake and ui/settings with their uses divided (both screens' tests too), and the world of slice/steps unchanged. Types only: nothing ran, and the other seventeen worlds were not compiled; by text they give the same (`figures: null`, `secrets`, TOOL_KEY).
- State between the landings: file safety 88,575 formatted, about 90,800 bound. Over 90,000 until the second job lands, so nothing else goes in between. The page gives it by item, with the exact replacements.

CONTRACT CHANGES (users in full on the page)
- FileSafetyStart: `secrets?`, `figures?: null`, both unread (app/plane, eighteen worlds as they stand). TOOL_KEY of file safety: unread (worlds).
- FILE_SAFETY_ITEMS: three kinds (app/plane, worlds). safeViewBytes, waitingViewBytes, registerWaitingFiles, forgetWaiting: take SafeViews (app/plane).
- Comments alone: FILE_SAFETY_PACKAGE, startFileSafety, readForUse, forgetDocument, SafeView, SecurityTool, removeSecurityTool, OtherFigure, MONTHLY_BUDGET (asking a sandbox for its result isn't counted, as the code does).
- New for safe-views: FileToView, fileToView, ViewedFiles, viewedFiles, viewMade. New for file-tools: OutsideTool, NotSent, OutsideTools, OutsideToolsRegistered, registerOutsideTools, lookUpAgain, figuresOf.

DECIDED (tradeoffs)
1. A request to a tool is a function that file safety gives the door, as sendTo takes one today: the opened keys pass through its code for that call.
2. `resultOf` beside `send`, for what was sent already: one member more in the slot; today's behavior kept.
3. file-tools fills the slot itself at its start, not the root.
4. figuresOf answers null, never zero, for an hour not over or no longer kept.
5. A view that met other bytes asks judgeBytes and keeps the instant until it is answered: a file over 8 MiB may stay in use up to about 15 minutes longer than today, while its view says file_altered. It follows from the drawing and ruling 654. Beside the mend in n3dq9nmbv (a), it is the one difference in behavior I know of.
6. SAFE_VIEWS_READINGS and FILE_TOOLS_READINGS name no table; kept because the drawing lists them.

NOTICES
- Raised: n3dq9nmbv (flaw, startFileSafety), two points in one notice. (a) The weekly scan passes over a tool that can't be called for now without a note, for good if its key doesn't open; the paper promises the note, fs-file-tools builds it. (b) Figures of hours older than two days are never sent, though the contract says "each whole hour"; the paper states the two days.
- Read, ask nothing here, still open: n41hcwv30 (j69h1r), n3qwpa0pc (pv4be6). Close with a glance once the pull request has a number.

FOR WHOEVER CHECKS OR LANDS IT
- Read against today's contract above all: the heads' tables (what follows from each NotSent; a view's states; a tool's states) and OutsideTools. They were written from the code by reading, not by running it.
- The page's line numbers of the worlds and of intake/inbox are those of ea6bff8b0.
- Scripts: parse.py, texts.py, build.py (papers), interim.py (state between, sizes), divide.py (scratch type-check), all in /tmp/claude-0/s/095118760139/scratchpad/p18/file-safety/fs-contracts. source.ts is main's contract; `commit` names 6526ee28a, and the contract is the same at ea6bff8b0.

QUESTIONS FOR BOB: none. No rule of the canon changes. qy191a3bt is marked applied when the entries are folded.
