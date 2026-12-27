# ui-action: what the next writer must know (after part 4 of 5)

Built, exported, joined to ui/interface: the Action dashboard, Start an action (part 1), Action (part 2), Start and send (part 3: `startAndSend`, screen id `send`, words `screen.send.*` and `screen.letter.*`), Request records (part 4: `requestRecords`, id `request`, words `screen.request.*`). 36 tests: action.test.ts, action-page.test.ts, send.test.ts, request.test.ts (fixtures, `whole`, `drawn` in drawn.ts). CLAUDE.md says which file holds what. slice/filings is a dependency; slice/counsel-packets has a folder in this tree (contract, no src seen): look before part 5.
Not done on purpose: the canon's entry, `canon package-keys`, the one whole run of the tests, part 5's lines in other packages.

Changed in shared parts by part 4: `textsOf(view, action, own)` with `own: { how }` prepares only what the action itself sends and shows `how` above the recording; `beforeLetters` (what stands above a letter, joining too) and `pathTo` are send.ts's; `laws(..., isStep)` shows the list open while it is empty; `whomTo(view, among)`; `inWhich(view, joins)`; `isOwed`, `venueSaid`, `kindTold` (start-asks.ts); `topLine` (outgoing.ts) replaces the parameter `first`; a date that needs a law says so where the action has none (`proposals`).
For part 5: `codeWord("filings","packet_offered")` stands on letters with no link; give it one to Brief counsel, as Action's `waysOn` and `cannotPrepare` (send.ts). `holdingFields(view, of, onlyDocument)`, `heldGiven`, `heldSaid`, `creditField` (text-approve.ts, not exported), `stamped`, `lineShown` serve the notice and the packet.

Shared, take it: parts.ts `AT` (add your addresses), `mayAct`, `courtBefore`/`courtBeforeAny`, `choicesOf`, `bundled`, `labelledEach`, `whenDay`, `byAndWhen`, `worded`/`wordedOrNone`; shown.ts; dating.ts; started.ts `statingTier`; naming.ts `whomIn`; removing.ts; choosing.ts; worth.ts; action-pressure.ts.

Must know:
- EVERY day given to slice/action or action-dates (`When`) needs its zone (`whenDay`, `zone: look(OPS.teamZone, {})`); days typed as strings in a contract stay bare.
- No op of slice/action, action-dates, filings has a `target`: give a `key`, never `on`; gate by `mayAct`.
- The op `texts` of slice/filings is named `outgoing_texts`. The first test catches such.
- The ask given to `bundled`/`each` may be no bundle itself; what it leads to may, to any depth.
- A field's text stays under its name for as long as the screen is open: name fields by the thing and its version (`fieldKey`).
- A `together` in a `stack`, `box` or `sheet` breaks inline words apart: wrap a sentence in `paragraph` or `small`.
- Records request = `evidenceSeeking` and not `request_for_comment` (`isRecords`, `asksForRecords`, null = can't be told).
- Words are in edge/words screens.ts; part 3's are made by words3.py here, part 4's by words4.py (edit there, run it, then biome), or by hand if you drop it. Reasons begin with "because". After adding: `node --test test/say.test.ts` in packages/edge/words.
- Titles of citations: `c2.sh show <keys> > titles.txt`, then tit.py in the package's folder.
- To draw: here `ST=draft|approved|sent|new [OPT=1] [ALL=1] [NAME=x] [STEPS="label|=value|open"] node --conditions=browser draw.ts send` (also dash, start, action; `request` with ST as for send, or START=1 STEPS=fill for a new one, NOLAW=1); data-send.ts; crop.py cuts a tall picture into shots/c0..c2.png.
- Biome is killed when memory is short: wait and run it again.

slice/filings after claude/six-filings lands (its contract read 27 Dec): `fingerprint`, `stamp.sha256` may be null and `compareCopy.same` "undetermined": taken already. New there and not shown: `OutgoingShown.passageElsewhere` (other documents that may still hold a removed passage): the lander adds it in `wasSent` (text-sent.ts); it doesn't type here yet. `exhibitsFor`, `sentLetters` are not ours.

Contract text for later parts (export each with its code):
- hold (`7vkb7r`): `/app/litigation-hold/<which>`, a hold's, an action's, a case's or a project's id. holdNotice (`c0p1qh`): `/app/hold-notice/<hold>`. counsel (`n7d7y9`): `/app/brief-counsel/<project | action | packet>`. Part 5: `sayNoHoldNeeded` is offered on the hold's page alone.

Contract changes: none of another package. Notices taken: none stood. Raised by part 1: a flaw on slice/action-keeping `KindShown` (a profile's kind has no name): `kindSaid` shows the key meanwhile.

Decisions, each with its tradeoff (parts 1 and 2: docs/.../owed/ui-action.md, CLAUDE.md and the git log of this unit's page):
- Tier, laws and dates are taken after an action is started, each its own act. Against: more presses.
- due.ts and naming.ts are copies of ui/subjects' and ui/projects'. Against: a change is made twice.
- What would be refused is asked as the typing pauses. Against: a request at each pause.
- Letters 200 to a page, proposals 200; what is missing is said. The team's contact and spokesperson are typed handles.
- A letter's changes (words, blanks, what is said of sentences) are kept by one act as one version. Against: what is said of a sentence is lost if the member leaves before pressing; it is marked "Not kept yet".
- Which sentences still stand after the words changed is worked out here by the rule slice/filings gives (`holdsSentence`), so that marks go on. Where the program differs it refuses, and the next press keeps the letter without marks, which is said. Against: the member then says them anew.
- The file to send is plain text, with the stamped text at its foot. Against: no layout; a venue's form is filled by hand.
- An option's kind, name and what it asks are the member's to say, since the option has none. Whom it speaks to stays the option's unless they choose another.
- The date of the next stage is its own act after the sending. Against: two presses.
- A sentence may cite what the action's determinations rest on, the account's points and the action's letters; no op lists a project's findings by edition.
- The canon's "Give the second approval" is `approve_text` by another member (`vfprv3`: nobody else's approval is needed).
Part 4:
- What stands at the top of a request's file is the line the letter begins with by itself (no end mark, no digit, no blank, 120 characters), since no op tells an immediate disclosure from another request. Against: any other heading stands there too, which harms nothing; one that a member runs into the next line doesn't.
- The word `screen.filings.immediate-first-words`, shown nowhere before, is reworded so that it is true of any such line.
- One kind of request is taken where the places have one; with several (Oakland has a federal one) the member says which. A request is started as claiming no breach; that is changed on the action. What it rests on is said there too. Against: one more page for that.
- The faster request is told in general words beside the dates: no op gives the profile's `records_help` (portal address, faster request). In the unit's page under "Owes".
- Action's "Prepare what is sent" leads a records request to Request records; the dashboard's still leads to Start and send, which serves it too.
Possible questions for Bob: none.
From parts 1 and 2, still so:
- The feed's items are picked by the names of their kinds (actions-needs.ts `OURS`). Against: a new kind has to be added there. Dates that passed: more than 200 are said to be many and not counted.
- What a letter answers and the pressure section look on the page at hand, and say so where some are missing. A proposal is taken up only as it stands. What is proposed is read (200) and picked by the action, since no op asks by one.
- An invited member's short form is looked for among the first 200 actions of each project they are invited to.
