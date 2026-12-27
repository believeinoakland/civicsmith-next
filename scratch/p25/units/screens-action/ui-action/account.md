WAITS: slice/counsel-packets

Its code (origin/claude/six-counsel-packets, 83fbcb79e) isn't on origin/main, and doesn't type-check over slice/filings as it stands on claude/ui-action: src/show.ts:137 gives `disclosuresFor` an ActionId where the filings here take an ActionKind (claude/six-filings has the new signature). So Brief counsel (`n7d7y9`) is not written. Its contract text and all it touches are in /tmp/claude-0/s/434858177031/scratchpad/p19/screens-action/ui-action/left.md; a fresh writer adds it before the blind check. The folder was tried and taken out again.

DONE (branch claude/ui-action, pushed, 50b676804)
- `ui/action`: seven of eight screens, exported and joined to ui/interface: the Action dashboard, Start an action, Action, Start and send, Request records, and now Litigation hold (`litigationHold`, /app/litigation-hold/<hold | action | case | project>, or none for all) and Hold notice (`holdNotice`, /app/hold-notice/<hold>). Drawn at desktop and phone, light and dark, and set beside the design; differences in ui-drawings.md.
- What waited for it: Project has its actions and records requests, with starting one; its dashboard whose move each action is with its next date; the home's Action leads to /app/actions, "An action" is among the places of "What happened?"; the queue leads to an action, to a text approved and not sent, and to a hold or a threat that waits. The kinds `action` and `litigation_hold` open here, so Document's, Find's and the subjects' names of actions are links. "Plan what to do" is ui/matter's.
- The canon: fold `ntnpmt` (`ui/action`, under 5nqts2, implements seven screens, sources items 431 and 493); keys written into CLAUDE.md. n7d7y9 is linked once Brief counsel stands.
- The unit's page: docs/engineering/slices/port/owed/ui-action.md. "Must act": none.

CHECKED
- By tsc and `node --test`: ui/action 41 tests, ui/interface 3, ui/home 24, ui/projects 66, all passing. edge/words type-checks, and its tests passed through the cache. After that only two links and three citation titles changed, and what they touch was run again.
- NOT done: `pnpm check` cannot finish for ui/action and ui/interface: it stops at slice/filings' own type check (packages/slice/filings/test/workers/cited.ts:38 lacks `againstOffice`, which main now asks). Mended already on claude/six-filings; no notice raised.
- NOT run: app/plane's tests (it type-checks).

FOR WHOEVER CHECKS
- origin/main was merged in, for ui/home and ui/ai, with conflicts settled by hand: app/plane (compose.ts, program.ts, contract.ts, CLAUDE.md, program.cases.ts), edge/words' say.test.ts, ui/interface, ui-drawings.md. slice/assistant's side stands beside slice/wizard-scripts'; for a page's `form-action` main's `formsOf` was kept and six-assistant's `formsGo` with its test dropped; `DRAFTED` of drafted.ts is imported as `WIZARD_DRAFTED`. claude/six-assistant has to settle the same. The seven new screen ids stand in app/plane's src/screens.ts, which doesn't compile without them.
- Open on ui/projects, not taken: n12mmfhm8 (bwh1tx, the owner concerned votes too); it rests on kernel/authority.
- When claude/six-filings lands: show `passageElsewhere` beside that a letter was sent (`wasSent`, text-sent.ts).

CONTRACT CHANGES of other packages: none. Notices taken: none stood on ui/action. Raised by part 1: a flaw on slice/action-keeping `KindShown` (a profile's kind has no name).

WHAT THE OPS OFFER AND NO SCREEN HAS: `expungeFromHolds`, `expungeFromFilings`, `checkOwnWords`, `proposeForFilings`, starting an action for a step (`forStep`), `linkArisen` for what stands already, a profile's reply status; the rest is under "Owes".

DECISIONS, each with its tradeoff
- Tier, laws and dates are taken after an action is started, each by its own act. Against: more presses.
- What would be refused is asked as the typing pauses. Against: a request at each pause.
- due.ts and naming.ts are copies of ui/subjects' and ui/projects', since no screen package imports another. Against: a change is made twice.
- A letter's words, blanks and marks are kept by one act as one version. Against: what is said of a sentence is lost if the member leaves first; it is marked "Not kept yet".
- Files to send are plain text with the stamped text at the foot. Against: no layout; a venue's form is filled by hand.
- The date of the next stage is its own act after the sending. Against: two presses.
- One kind of records request is taken where the places have one; with several the member says which. Against: a further question there.
- The line a records request begins with by itself stands at the top of its file, as no op marks an immediate disclosure. Against: any other heading stands there too.
- Kinds of feed items are picked by name (actions-needs.ts). Against: a new kind has to be added there.
- A hold's or a case's id is looked for in lists (200 holds a page, the first 100 published cases), since no op reads one by its id. Against: pages to turn in a team with hundreds.
- /app/litigation-hold with nothing after it shows every hold and threat, for a threat of no project. Against: one more state of the page.
- Recorded pressure can be marked otherwise and asked about on Litigation hold (756rbf, z6r80t), though the screen's own list of acts lacks both. Against: more on the page than drawn.
- No answer tells whether a reader sees a project through a published case alone, so placing and releasing a hold are drawn for whoever takes no part in it, with that said. Against: such a reader is refused at the press.
- A prepared case is called "A case", since no list gives its title. Against: two can't be told apart by name.
- ui/home leads from `approved_unsent` to Start and send though the item names no act. Against: a table by kind beside the one by act.

QUESTIONS FOR BOB: none.
