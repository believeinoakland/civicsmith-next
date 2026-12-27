# LANDING, 27 Dec (read first)
Waits: slice/filings, plans, plan-replies, assistant and counsel-packets have no code on origin/main. Only filings has a pull request (998, ci failed at f3ea50946). No pull request was opened for ui/action.
Done: origin/main merged in up to 995 without conflict, pushed at 617d1410d; `pnpm check packages/edge/words` and the typecheck of ui/action pass; package-keys are right. `merged --dry-run` names nothing of ui/*, only the slices'. The local claude/six-filings has gone on since what is merged here (8e8afff81).
Then: merge origin/main once all five are there; see that `git diff --stat origin/main -- . ':!packages/ui' ':!packages/edge/words' ':!docs' ':!pnpm-lock.yaml' ':!tsconfig.json'` prints nothing (now 350 files, the slices'); ask `notices --below ui/action,ui/projects,edge/words,ui/interface,ui/home` again (below.txt and n.txt here are today's); open the pull request with pr.md here as its description, brought up to date. `passageElsewhere` is shown already (text-sent.ts).
Open fault: nmhcyeg4s. `PacketShown` of slice/counsel-packets should give each theory its `proposal`; then set it in `nextOf` (counsel-making.ts, `proposal: null`) with a test. Best made on the branch that brings slice/counsel-packets, before it lands.
UNCHECKED CHANGES still: c415b81c4.

# ui-action: all eight screens are written; nothing is left to write. account.md says what was done and what the checker must know.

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

After the blind check (c415b81c4): all findings mended but V3's half that lies in slice/counsel-packets: `PacketShown` (packages/slice/counsel-packets/contract.ts, `holds.theories`) gives no `proposal`, so a machine theory loses its label from the next version on. Flaw notice nmhcyeg4s. Once it gives it, `nextOf` (counsel-making.ts, `proposal: null`) passes it on.
Probes: fix/p1.ts (V1, V5), p2.ts and p3.ts (V2), p4.ts (V7), p5.ts (A1); run there with `node --conditions=browser`.
