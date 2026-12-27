# ui-action: what the next writer must know (after part 5, but for Brief counsel)

WAITS for slice/counsel-packets. Its code (claude/six-counsel-packets, 83fbcb79e) doesn't type-check over slice/filings as it stands on this branch: src/show.ts:137 gives `disclosuresFor` an ActionId where the filings here take an ActionKind; claude/six-filings has the new signature. Once both are on origin/main: merge main, `pnpm install`, write Brief counsel, then the blind check. The folder was tried and taken out again.

Everything else is done: seven screens built, exported, joined to ui/interface; the lines in ui/projects and ui/home; the canon's entry `ntnpmt` (fold-action.json here), CLAUDE.md with its keys, the unit's page, ui-drawings.md.

## Brief counsel, what is left
- Contract text (`counsel`, `n7d7y9`, id `brief-counsel`): "Briefing the team's lawyer, at `/app/brief-counsel/<project | action>` for the packets of one with assembling another, and at `/app/brief-counsel/<packet>` for one packet: each matter as it stands, whether anything was determined or not, the marks on every part and on the file, the chronology, exhibits beside the venue's standard, norms, theories, each a candidate, and the deadlines, one whose day isn't known said to be so; what this reader isn't shown; what moved since it was assembled; the next version, written after the last was read anew; and its file. A packet is for a claim or for a defense, and is never published or sent from here. The organizations that take such matters stand as facts."
- Ids: ACTN-, BRIEF- (a packet), else a project. Ops: assemblePacket, readPacket, packets, exportPacket, openTheories, setTheoryAside, askForTheories (behind `offers`), proposeTheory (the assistant's). `seen` goes back with the next version; `packet_moved` = read again. `counsel_missing` at tier 3. Export takes a credit (`creditField`, `creditGiven` of credit.ts) and `told` (what leaves can't be called back), and is refused `packet_withheld` where `holds.withheld`; to one who has joined the project alone.
- Not offered by the canon: expungeFromPackets (name it under "Owes").
- Drawing `counsel`: counsel-desktop.png, counsel-phone.png here.
- Then the ways there: `codeWord("filings","packet_offered")` on letters; `waysOn` of action.ts and `cannotPrepare` of send.ts (tier 3); a legal threat (hold-pressure.ts, action-pressure.ts). AT in parts.ts, ops.ts, package.json, tsconfig.json, `...counselPackets` in the names test, src/screens.ts of ui/interface, src/screens.ts of app/plane (a screen's id is listed there or it doesn't compile), words (`screen.brief-counsel.*`), its state tests (a tier 3 without counsel; withheld; moved), ui-drawings.md, CLAUDE.md, the unit's page (its first line under "Owes").
- Canon: a fold on `ntnpmt`: `link` implements `n7d7y9`; edit its body after "what to keep elsewhere" with "; and brief the team's lawyer, for a claim or a defense". Then `canon package-keys packages/ui/action`.

## For whoever checks and lands
- origin/main was merged here with conflicts that were settled by hand in app/plane (compose.ts, program.ts, contract.ts, CLAUDE.md, a case of program.cases.ts), edge/words' say.test.ts, ui/interface and ui-drawings.md: slice/assistant's side beside slice/wizard-scripts'. For the form rule of pages (`form-action`) main's `formsOf` was taken and six-assistant's `formsGo` with its test dropped; wizard-scripts' `DRAFTED` is imported as `WIZARD_DRAFTED`. app/plane type-checks; its tests were not run here. claude/six-assistant has to settle the same.
- `pnpm check` stops at slice/filings' type check (test/workers/cited.ts:38 lacks `againstOffice`, which main now asks); mended already on claude/six-filings. So ui/action and ui/interface, ui/home and ui/projects were type-checked by tsc and run by `node --test`: 41, 3, 24 and 66 pass; edge/words passed whole through the cache.
- Open on ui/projects, not this unit's: n12mmfhm8 (bwh1tx, the owner concerned votes too), which rests on kernel/authority.
- The hand-over of claude/six-filings: `passageElsewhere` in `wasSent` (text-sent.ts), below.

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
From parts 1 and 2, still so:
- The feed's items are picked by the names of their kinds (actions-needs.ts `OURS`). Against: a new kind has to be added there. Dates that passed: more than 200 are said to be many and not counted.
- What a letter answers and the pressure section look on the page at hand, and say so where some are missing. A proposal is taken up only as it stands. What is proposed is read (200) and picked by the action, since no op asks by one.
- An invited member's short form is looked for among the first 200 actions of each project they are invited to.
Part 5:
- A hold's own id, or a case's, is looked for among the holds (200 a page) and the first 100 published cases, since no op reads one by its id; a released hold on a later page is found by turning. Against: pages to turn in a team with hundreds.
- Without an address part, Litigation hold shows every hold and threat, for a threat recorded for no project. The queue leads there.
- Pressure from elsewhere can be marked otherwise and asked about there, which the canon gives by `756rbf` and `z6r80t` and not among the screen's acts.
- Whether a reader sees a project through a published case alone no answer tells, so placing and releasing are drawn for whoever takes no part in it, with that said. Against: such a reader is refused at the press.
- The notice's words are plain text in the member's own language, begun from the record as a template's draft. Its file, like a letter's, ends in the stamped text.
- ui/home counts "approved_unsent" under Action, and leads from it to Start and send though the item names no act (`NAMELESS` in acts.ts).
Possible questions for Bob: none.
