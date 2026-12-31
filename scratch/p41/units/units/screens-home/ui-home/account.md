# ui/home, whole: seven screens. Branch claude/ui-home, pushed at 431073277, origin/main merged up to 979. Not landed: no pull request.
The blind check's 22 findings are all fixed, none rejected. V15 and V17 rest on choices described below.
`pnpm check` of edge/words, ui/home, ui/shell, ui/settings and ui/interface passes on the merged tree (202 tasks, 0 failed). `merged --dry-run` raises no notice, and biome is clean. I redrew the home, the queue and the help on a records request from hand-built readings and looked at them at desktop width; the phone width was not looked at again. The unit's page is /home/user/ui-home/docs/engineering/slices/port/owed/ui-home.md, and what differs from the drawings is in docs/engineering/slices/port/ui-drawings.md.

**Findings (all fixed)**
- V1: what waits for somebody (by kind, day or words) stands under "Needs the team", also where a member is told by name. Test.
- V2: a member whose projects are all closed gets the ways into another project and that theirs are closed, with no empty table and no welcome. Test.
- V3: a question nobody took up is marked machine work wherever an item, a rest or a muted entry names it. Test.
- V4: "no member has looked at it" no longer counts as how it was found. The hint and the fold say that isn't told, and no sentence stands twice. Test.
- V5: the weekdays a rule holds for are shown. For every fact the places differ on, what each place says stands by its name. Test.
- V6: "follows no set procedure" is told apart from "no steps given". Where places differ on that, what each says is shown. Test.
- V7: each law says that when it was last read isn't told, and the page's foot no longer claims otherwise. Test. Flaw notice nb711pwe9 on slice/action-keeping `LawForOffice`.
- V8: paused or ended register readings, alerts, captures and a copy left behind are named by the item's own values, or said not to be tellable. Test.
- V9: every item that asks something says whose move it is: ours, theirs, the administrators', the owners', yours, or nobody's yet. Test.
- V10: an area of which a source failed stands and says that it can't be told whether anything needs the member. Test.
- V11: a step's reminder no longer says that the team set its day.
- V12: a limit of which nothing was used is not drawn, unless some use can't be told. Test.
- V13: each start offers "Plan a step to learn more", which leads to Find, since a step is planned on its question's page.
- V14: the feed keeps one mark for both headings, so "Mark as seen" says there that it marks both at once.
- V15: putting aside or passing on several tasks now keeps, once, that the member was told of a court. This needed `once` in ui/shell (below), with a shell test.
- V16: the court notice now covers answering a request, joining, asking to join, saying who issued a document, confirming expertise and endorsing an administrator. It stands once above the home's acts.
- V17: "Stop following" first reads whether other work relies on the follow. One that is relied on, or that can't be told, is shown without the act (`mwn6jz`). Test.
- V18: both items on a copy's passphrase and what stayed out of it are of Administration.
- V19: a milestone or a wait that its sentence names isn't named again.
- V20: the head comment of ui/settings places.ts is back.
- V21: the unused sentence is gone.
- A1: a kind that asks for records stands also without a law, and says that none is given. Only Civicsmith's own request for comment is left out, by its key, which slice/action's contract fixes. Test.

**Outside ui/home**
- ui/shell: `placeRows`, `door`, `DoorShown`; and new, `once` on `ActOptions`.
- ui/settings: Settings has "Words and help"; Places and offices leads to Where else to go.
- ui/subjects: Calculation leads to the help on spot-checks.
- edge/words: this package's words, one for Settings, and 14 sentences for refusals of one item of a set. Those refusals had no sentence and no type-check; `RefusedBy` now asks for them. Say so in the pull request.

**Contract changes**
- ui/home is new. The comment of `recordsRequests` now also promises what each place says where they differ, and to say where a reading date isn't told.
- ui/shell `ActOptions` gained the optional `once`: for an act taken on several, what the same press also does once. The task says no standing item changes; this adds a field that may be left out and changes no other. `every` allows no `next`, so there was no other way to keep V15's promise. "Must act": nobody.

**The canon.** Folded by the builder: change cwskznm1r, entry g0rzwh. No fold was made this time.

**Notices raised for this unit**
- New: nb711pwe9 (above) and n24xd5k4h, on slice/operations `Watch`: it doesn't say whether other work relies on a watch, so a paused watch is still offered for stopping, against `mwn6jz`.
- Earlier: nw7g5vgd9, nvz918v73, nbh710tqp, ny08gx8nx, nw408vgaf, nd7x99v6j.

**For whoever lands**
- The builder's count of `canon notices --below` was 61 open, nearly all on packages beneath. I didn't run it again, and the two new ones may add to it.
- Three are on packages changed here and lie outside the lines this unit was given: nzmc2brt0 (ui/settings), n5y9wvbbf and nf9a21q4d (ui/subjects).
- Slip of the builder's: an empty file /words.py at the machine's root; the permission check refused its removal.

**Decided, with its tradeoff**
- The queue's order, kind and page are the screen's memory. Against: a reload goes back to the usual list.
- "New" goes only by "Mark as seen". Against: one more press.
- A date looks near from three days before, never "overdue". Against: a passed to-do looks like one due tomorrow.
- An act with one press is a button; one that asks something opens from a line. "Stop following" now takes two presses.
- Whoever is in no project is met as a new member, and nothing is kept on the device. Against: a member of years in no project is welcomed still.
- One read of the feed (200) serves the whole home. Beyond 200 items, an area with none counted says that it can't be told.
- Whether a follow is relied on is looked for among the first 100 that aren't being read. Beyond that the member is led to the follow's own page.
- The help tells the places' own words (`7gxsvz`). Against: longer and drier than the drawing.
- Money terms name no city; both helps stand under Projects; More's three addresses are given by hand.

**Left out, with what each waits for:** the unit's page, "Owes". What ops offer that the canon gives to no screen: `set_step_day` (slice/steps); `give_reading`, `set_follow_end`, `follow_looks`, `compare_followed_versions` (slice/following); `policy_versions` (slice/follow-readings); `act_history` (slice/standing-acts).

**Possible questions for Bob:** none.

