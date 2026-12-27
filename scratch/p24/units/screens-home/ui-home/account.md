# ui/home, whole: seven screens. Branch claude/ui-home, pushed at 38a4be4be, origin/main merged up to 977. Not landed: no pull request.
The last four screens were drawn from readings built by hand out of the shipped profile, not by the running program; the nine new rows of the queue's table were type-checked and not drawn.
`pnpm check` of edge/words, ui/home, ui/interface, ui/shell, ui/settings and ui/subjects passes on the merged tree. All seven screens were drawn beside their drawings; the differences are in ui-drawings.md. The unit's page is docs/engineering/slices/port/owed/ui-home.md.

**Done, by part.** 1: the queue, read. 2: its acts, by one table (src/acts.ts). 3: the home. 4: More, Where else to go, the glossary, the two helps; all seven joined in ui/interface; rows of the queue's table for nine acts taken on a question's page, now that ui/question is on main; the canon entry.
**Outside ui/home.** ui/shell: `placeRows` (More's list), `door`, `DoorShown`. ui/settings: Settings has "Words and help"; Places and offices leads to Where else to go by "See the list", as drawn, where it had the list itself with raw basis codes such as NOT_YET_REREAD. ui/subjects: Calculation leads to the help on spot-checks in place of the same words folded. edge/words: 356 words `screen.home`, `queue`, `more`, `elsewhere`, `glossary`, `help-*`, one of Settings, and a flaw mended (part 2; say so in the pull request): codes that refuse one item of a set (`ItemOutcome`) had no sentence and no type-check; now `RefusedBy` asks for them, 14 sentences in words/refusals.ts.
**The canon.** Folded: change cwskznm1r, entry g0rzwh under 5nqts2, `implements` to the seven screens, sources §6 items 431 and 493. The key list is written.
**Contract changes.** ui/home new. ui/shell: three items added, none changed; nobody must act (`merged --dry-run`: no notice).
**Notices raised:** nw7g5vgd9 (slice/ai-use); nvz918v73 and nbh710tqp (ui/feed); ny08gx8nx (intake/review); nw408vgaf (ui/projects); nd7x99v6j (kernel/instance `deadlineRules`: no op answers a profile's `records_help`: the city's page for requests, the cost of copies, the help an office owes). None taken for ui/home: it had no entry.
**For whoever lands:** `canon notices --below` lists 61 open notices, nearly all of packages beneath. On packages changed here and not taken, since they lie outside this task's lines: nzmc2brt0 (ui/settings, 5871np: a removed-marks key goes along in both kinds of copy), n5y9wvbbf (ui/subjects, vkn739) and nf9a21q4d (ui/subjects, `shareSourceGone` of AmountCheck).
**A slip, not mine to undo:** part 1 left an empty file /words.py at the root of this machine; its removal was refused by the permission check. One command of part 4 was refused too: it held a stray script path by mistake; the merge it also held was then run alone.

**Decided, with its tradeoff.** Parts 1 to 3, in short:
- The queue's order, kind and page are the screen's memory, not its address. Against: a reload goes back to the usual list.
- Items stand under the nearest question or project the member may see; muting a kind and putting off stand once beneath each. "New" goes only by "Mark as seen". Against: one more press.
- A date looks near from three days before, a passed one too, never "overdue". Against: a passed to-do looks like one due tomorrow.
- An act with one press is a button, one that asks something opens from a line; one whose screen isn't built isn't said at all. Whom an act names is asked only once the program refused it. Several chosen: set aside or mute any, pass on or put aside where all are tasks.
- Whoever is in no project is met as a new member; a new team is an administrator in no project, with no document they see and no project listed. Nothing is kept on the device. Against: a member of years in no project is welcomed still.
- One read of the feed (200, by due day) serves the whole home. Against: 200 items are sent for at most 24 drawn.
- Eight projects by stage and participants. The administrators are named by `ownersAi`'s `decide`, the one read that tells a member. "Ask to join" sends no comment from the home. "What happened?" is there for whoever may add to the record (`p7434p` against the drawing).
Part 4:
- The help on a records request is what the places give, in their words: `action_kinds` (laws), `deadline_rules` (times), `procedure_guides` (steps, the city's faster request among them). Against: longer and drier than the drawing's own sentences on one city's law, which 7gxsvz forbids. The team's own guides aren't shown beside them, since no screen keeps guides.
- The kinds that ask for records are told by having a records law and seeking evidence, never by a key. Against: a kind a place gives without a law is left out.
- The glossary has every mark beside the drawing's terms (4pa5z6), checked by a test against edge/words. Against: a long page.
- Money terms name no city; GPF is told in general.
- Both helps stand under Projects, as drawn, though Settings leads to them. Against: their path doesn't lead back to Settings.
- More's list takes its names and lines from the rail; ui/home gives the three addresses. Against: a place added to More in the shell is added here by hand.
**Left out, with what each waits for:** the unit's page, "Owes". What ops offer that the canon gives to no screen: `set_step_day` (slice/steps), `give_reading`, `set_follow_end`, `follow_looks`, `compare_followed_versions` (slice/following), `policy_versions` (slice/follow-readings), `act_history` (slice/standing-acts).
**Possible questions for Bob:** none.
