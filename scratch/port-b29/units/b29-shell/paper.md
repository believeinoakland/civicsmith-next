# Unit 7, "The shell and what hangs on it", on paper (Port B #29, item 1398)

Read on 1 January 2027 by reading alone: nothing was run, nothing in a branch changed. Line numbers are those of a scratch tree of four heads: joint f9cab7992 + br-rest-after + br-save-once c77c87405 + br-looking d164e66d2 (unpacked at $S/p19/b29-shell/all, conflict marks left in). **Item 1397 isn't in it** (ui/home, ui/action), so look at those two again.
(P) = Port's package. BLIND = read blind before it is built. Words below were not run through words-all.mjs, which reads the word list only: the builder runs it once they stand there.
Kept out: no notice was closed or raised, and the canon wasn't changed.

## 1. What stands of each notice

| Notice | Met already | Left |
|---|---|---|
| nhnaq1p6t | 1-9 for three acts alone: saving a draft, taking up a suggestion, changing one (c77c87405, `checkToo`), and only where the answer carries the check | 1-9 after every other act of Case; 1-6; 1-17 |
| ngg1kns3a | Nothing | All seven, and four like them (2a) |
| ndb1bk05e | Nothing | All, and nine like places (2c) |
| ntqmmjpms | Nothing | 6-3 and 3-15 |
| nnsax4j96 | F17 in part: the page has both sentences, but only once something was judged | F14, F16, F18, the rest of F17 |
| n2nk6rpe5 | Nothing. `administrators` exists since 1354, and `invite` lacks it | 1, 2, F12 |
| n6twwn2r3 | F30, F31, and of F29 that each link says where it leads (f6368af83d) | F29: the name; 6-9 |
| ncqbyy9yk | Nothing | F5 |
| n324bj9j8 | Nothing | F1 in two packages; the days |
| n6f0x640p | The heading of a dead link alone ("This link no longer works, or was not opened whole") | F3, both parts |
| n3w0kn4bs | Nothing | The note, and some twenty rows like it (2d) |
| nmwaccbt5 | The words: "Each field is marked. Look up the page for the first of them." (06546d2017, br-rest-after) | The first field brought into view |

## 2. The notices as questions of the whole code

### a. Where does a member tick or choose somebody by the name alone?
**To mend, the tick of q7x94s, seven copies:** ui/action src/naming.ts:84 (P), ui/matter src/naming.ts:84 (P), ui/projects src/naming.ts:84 (the three files are the same, byte for byte), ui/home src/acts-asked.ts:666, ui/question src/acting.ts:90, ui/settings src/becoming.ts:96, ui/document src/settling.ts:439 (used at :462 and :873).
**An eighth, which the notice doesn't name:** ui/find src/explore-chains.ts:450, a question asked from a chain. Where a name is missing the tick has **no words at all** (`name ?? ""`).
**Choices among people or offices, by the name alone:**
- ui/document src/naming.ts:164, a wrong match (the notice's last paragraph).
- ui/projects src/objective-aims.ts:154, whom an aspiration directs work at.
- ui/question src/changing.ts:284, what each part of a divided question is about.
- ui/subjects src/person-offices.ts:109 (given to the form at person-stating.ts:337), the office somebody holds; src/timeline-forms.ts:321, what an event is tied to; src/due-met.ts:279, whose act met a duty.
**Looked at and right:** ui/action choosing.ts:279, :350, text-approve.ts:329; ui/matter plan-laying.ts:262, making-seen.ts; ui/settings about.ts:59, ties.ts, bias.ts; ui/subjects choosing.ts:159, adding.ts:80; ui/intake source.ts:1001; ui/settings offices.ts:310 (place and since when). Members are named by handles, and no two share one.
**Found beside it:** `personsNamed` answers `truncated`, and none of the eight says it. So "Your words name these people" may leave some out.

### b. Which page says that all was checked, or that nothing is there, while it isn't so?
Two kinds were looked for. *Said though something is unread:* none found. The sentences searched each have their own "can't be told": ui/home queue-sources.ts:97, ui/find find-in-found.ts:319, ui/projects dashboard-steps.ts:410, objective-measure.ts:756, ui/case unseen-held.ts:144, review-shown.ts:213, ceremony-against.ts:353.
*Said of what was so before the member's own act, until the new answer comes:*
- ui/case case-needs.ts:344-348 (P), the worst; ceremony.ts:246 (P) "Nothing stands in the way of preparing this case."; ceremony-against.ts:355 (P); ceremony-agree.ts:64 (P) "You are asked to agree" (1-17).
- ui/action start-judged.ts:147 (P) "Nothing stands in its way."; text-approve.ts:152 (P) "Nothing stands in the way."
- ui/question strength.ts:358 "Nothing is cited yet"; ui/projects objective-measure.ts:756, project-accounts.ts:103, dashboard-steps.ts:410; ui/home queue-sources.ts:97; ui/settings security.ts:147 "Nothing unusual."
- Every list after an entry was added (1-6): one cause, mended once in the shell (3.1).
Kept from the act itself, and so true of its time: ui/case case-documents.ts:89 (P). Left as it is.

### c. What is lost by a reload, a moved page or a failed call, without a word?
Nothing in the interface holds a page that is left: no `beforeunload` anywhere. Shown once and lost:
- ui/settings keys.ts:395 (the key); recovery.ts:50 (recovery codes: they void the old ones, so this loss shuts a member out); members.ts:279 (invitation), and the join link and website key beneath it, :285 on.
- ui/entry setup.ts:820, :864, :885 (links), :904 (website key); codes.ts:24; doorbell.ts:176 (an outsider's secret phrase, which nobody can give again).
- ui/case review-sharing.ts:108 (P, a reviewer's link); ceremony-key.ts:264 (P, a key made while signing).
All but the two keys say "shown only now". None says it as the member leaves.
**Words being typed** go the same way in all screens (some 190 fields of several lines; ui/action 36, ui/matter 29, ui/case 27). No notice asks for it and the canon has nothing on it: question 2.
**By a failed call:** nothing. A refused act keeps what was typed (acts.ts `#came`), and a broken-off upload is mended in br-rest-after. An invitation's link leaves the address on opening (start.ts `#takeSecret`), so a reload loses it, and the page then says to open the link again: told, so left.

### d. Which act opens its form at a row's end, and squeezes the row?
Every `end: act(...)` that asks a reason or opens a dialog. Ours: settings keys.ts:124, members.ts:180, ties.ts:222, notes.ts:131; document keeping.ts:217, :1237, tied.ts:135, standing.ts:365, stating.ts:202; subjects standard.ts:762, standard-provisions.ts:196, standard-outside.ts:91, :163, person-says.ts:78, calculation.ts:451; question working.ts:378; intake held.ts:309; find explore-chains.ts:310. (P): ui/matter carrying.ts:128; ui/case ceremony-photos.ts:125, case-cited.ts:93. One rule of the stylesheet mends them all.

### e. Where does a guide ring the wrong button, or none?
- Add, by file: library.ts "Get a record" 2, "Check a claim" 1, "Follow a proceeding" 1, "Follow the money" 1.
- Five buttons of one act: "Start and send" 1, "Comment" 1, "Demand" 1, "Refer" 1. Pressing "Decline" also **marks the step as done** (walker.ts:155), which the notice doesn't say.
- "Follow a proceeding" 2, on the list: the button there is another act (`create_entity`, proceeding-forms.ts:116). The notice's cause, a form that is shut, no longer holds: the name form always stands.
- For administrators alone: `invite`. No other guide offered to all leads only to an administrator's act.

### f. Where is a day cut from an instant in UTC?
To mend: ui/entry setup.ts:695, :710, front.ts:98, :262. Like them: ui/published parts.ts:210, :220 (P); ui/matter looking.ts:280 (P), "today" in UTC in place of the team's. Right as they are: those that say "UTC" (case review-file.ts:23) or hold a stated day. Not followed to their source: action outgoing.ts:70, :205, :208, matter plan-suggested.ts:73 (P).

### g. Where is a refusal that is an answer drawn as "This could not be read"?
ui/entry join.ts, `invited`, alone among links that open a page. Elsewhere such codes are told apart already (apart names.ts:114, document contradiction.ts:691, subjects timeline.ts:140).

## 3. The mends

### 3.1 nhnaq1p6t. BLIND
**Shell.** `Reading`'s `read` gets `again?: true`: it is being asked again since an act of this member on this screen. Set in `Instance` by `settled` and `reread` on all but what the act's own answer gave (`#answered`), and taken off as the new answer comes. If that answer doesn't come, the value stands with the mark. Not set by the ordinary fresh looks.
**A verdict** goes through one new helper, `asNow(reading, verdict)`: the verdict, or while the mark stands: **"What you did is recorded. This is being checked again."**
- Case, before: "Every check was made, and nothing is missing." After, until the check is there: that sentence, in the verdict's place. The rows of what is missing stay beneath it.
- Used at the places of 2b. Of agreeing (1-17): "You are asked to agree" gives way to it likewise.
**Every screen (1-6)** gets one quiet line from the frame, read out once, if the reading takes longer than 0.4 seconds: **"Recorded. This page is being read again."** It lies at the foot of the screen over nothing else, and moves nothing. It goes as the last answer comes; where one doesn't come: **"Recorded. Part of this page couldn't be read again, so it may show what was there before."**
An act answered "for now" shows its done look until then too (acts.ts `ANSWERED_FOR`); it can be pressed meanwhile as today.
`answers` of br-save-once stays: it saves the wait, this tells of it.
Files: shell contract.ts, src/instance.ts, src/acts.ts, src/start.ts, src/frame.ts, src/kit/states.ts; assets screens.css. 95 lines.

### 3.2 ngg1kns3a. BLIND
**ui/apart** gets two items, and the eight take them from there (one place, as y247nv has it):
- `askPersons(ask, now)`: the screen's own ask of `personsNamed`, and `askChosen` for each that it answers.
- `personsToTick(read)`: the choices, each the name, then what tells them apart; and the sentence for what was cut. By structure, so ui/apart needs no new dependency.
Before: "☐ Ana Ruiz  ☐ Ana Ruiz". After: "☐ Ana Ruiz · person · Clerk of the Harbour Board since 2021" and "☐ Ana Ruiz · person · followed since 3 May 2026". While it is on its way: the word that `apartOffered` uses (`screen.subject.who-waiting`). Unread: `screen.apart.others-unread`. Alone of the name: the name only, as today. Cut: **"There may be more people named here than are listed."**
A tick given meanwhile stays, since its value is the id.
ui/find's persons come from the chain, so it asks `askChosen` for each; a missing name reads `screen.subject.no-name`.
The five other choices (2a) put `chosenApart(..., labelSaid)`, or the waiting word, beside the name. ui/document's wrong match: "“A. Ruiz”, page 3, Ana Ruiz · person · Clerk of the Harbour Board since 2021".
ui/home and ui/question get the dependency `ui/apart` (pnpm-lock: links alone). Lines: apart 45, home 15, question 30, settings 12, projects 25, document 30, find 15, subjects 40; last part: action 12, matter 12.

### 3.3 ndb1bk05e. BLIND
**The shell knows what it shows once.** `ToKeep` gets `once?: true`. While such a text stands on the screen and neither "Copy" nor "Save as a file" was pressed for it, leaving is held: a link, Back, and, by the browser's own question, a reload or closing. Said over the page, the keyboard in it: **"This page shows something only now, and you haven't copied or saved it. If you leave, it is gone."** with "Stay here" and "Leave anyway". Not held: the locked page after a pause, signing out, a session that ended, and what an act itself opens.
Back has changed the address before we hear of it, so the page puts its own back first.
**The key, where it was made:** added before its file: **"Nobody has this key yet but this page. Save its file, or keep it in this browser, before you leave."** Once kept here, `once` is off. A device's key has no file and can be kept here later by its public half (keys.ts `fromDevice`), so it isn't held.
**On the list**, for a personal key, not withdrawn, that this browser doesn't hold: **"This browser doesn't have this key. If you have no file of it either, it is lost: make another one."** Not said while what the browser keeps is unread. The record can't tell whether a file was saved, so nothing says that it was.
`once` goes on all of 2c. Files: shell contract.ts, given.ts, start.ts, frame.ts; settings keys.ts, recovery.ts, members.ts, parts.ts; entry setup.ts, codes.ts, doorbell.ts; last part: case review-sharing.ts, ceremony-key.ts. 105 lines.

### 3.4 ntqmmjpms
- **6-3. BLIND.** acts.ts:347 and :587: where the act's weight is `reasoned` and the screen says `reason: "none"`, "You are asked why, and your reason becomes part of the record." is left out of the button's explanation and of the box. The mark stays (w872jp). `own` keeps it, since a field is there. Places that say `"none"`: 68 in ui/ai, 40 in ui/case and ui/action, not all of this weight. 6 lines. Question 1.
- **3-15.** What is missing is worked out anew as the screen is drawn and as anything is given (`givenMore`, and the act's own reason and password), once the act was pressed. The line goes, or says the next thing missing. `args` may be called more often than before, as for a dry run already. 18 lines.

### 3.5 The guides: n2nk6rpe5, nnsax4j96. BLIND (the contract, and the steps' words)
- **Ring.** `GuideDesk.ring` takes `string | readonly Rung[] | null`, `Rung = { op, key? }`, the first that is on the page; `onAct` tells the act's `key` too. The button carries its key (`data-key`). A library step gets `rings`, kept beside the script's text, so it changes no digest. A step is done by its `act`, and where `rings` gives that act a key, with that key alone; for Add by `capture_address` or `finish_upload`.
  - Add: whichever of the two stands. The plan: `decide_options`, key `chosen`. The proceeding: `register_proceeding`, else `create_entity`, key `proceeding`, which is rung and doesn't make the step done.
- **F12:** `administrators: true` on `invite`. Before "Start it", after "An administrator does this."
- **F16:** `walked` draws the ways before what the step says, right under its words, so "Back" and "Next" keep their place however long the rest is; the words get two lines' height. And `placed` of tips.ts: an explanation of a button within `.nav`, or `.mk-acts` of a guide, goes above where there is room. First mends the cause; drop the second if the first alone keeps "Show me where" from under the pointer (it does, by reading: it then stands beneath the ways).
- **Words, three steps, each a canon entry: question 3.**
  - "Your first question" 4 (`50mefr`): "Mark the words of the page that matter, then cite them."
  - the same, 6 (`gc513k`): "See the question's strength. It shows once you have said how what you cited belongs together. If the project has set a bar, it stands beside it."
  - "Demand a correction" 2 (`q6hvce`): "See what starting does: the window the law gives the body to correct its act, if your places' rules give one, and anything that would stop it."
  They change two digests in app/plane src/library.ts (`first-question`, `demand`); its test prints the rows.
- **F17, the page, last part:** ui/action start-judged.ts, `datesBefore`: where nothing was judged yet it draws nothing. It says then: **"Once you have said who it goes to and named it, this says which dates your places' rules give."** (`judged`, above it, has such a sentence for its own part.) 3 lines (P), the words in A's file.
Files: shell contract.ts, start.ts, acts.ts, kit/layout.ts; wizards library.ts, walker.ts, parts.ts; words; app/plane library.ts. 75 lines.

### 3.6 The small ones
- **n6twwn2r3, F29.** ui/home item.ts, `NAMED_BY`: `source_moved: ["address"]`, `source_unwatched: ["address"]`. The item holds the address already. Before "This has changed at its source. About a document", after "... About https://pier7.example/minutes". In "Compare the two", a copy without a name shows its address. 10 lines.
- **n6twwn2r3, 6-9.** Not to be had on the screens: the question keeps its run, and no reader is told of it (item 1274). Drawn in 3.7.
- **ncqbyy9yk. BLIND.** home-begin.ts `firstSteps` asks `members_by_handle` for two. Two or more: "Invite your first members" is left out. Unread or waiting: it stays. 8 lines.
- **n324bj9j8, F1.** ui/entry offices.ts:414 and ui/settings offices.ts:488: where no place is chosen the act isn't sent: **"Your team has chosen no place yet. Add one under “Where your team works”, then enter its offices."** (settings: "under “Places”"; the builder takes the heading that stands). Where places are unread it is sent as today. With a place and both counts 0: **"Civicsmith holds no offices for the places you chose. Add them yourself."** in place of "0 entered now, 0 already there." BLIND. 20 lines.
- **n324bj9j8, the days.** `moment(at)` at the four places of 2f. It says "UTC" itself where no zone is known, so it is true on the public page too. front.ts:177 stays: an edition's day is the one its signed text gives; the builder says so in a comment, once seen in `slice/case-document`. 5 lines.
- **n6f0x640p.** join.ts: while the field says that a handle can't be used, pressing says at the button only **"Choose another handle first."** and nothing is sent; the reason stands at the field. Both wordings of the rule become "lower-case letters". A dead link: `invited` draws `noLink`, without "This could not be read." 12 lines.
- **n3w0kn4bs.** screens.css: a row whose `end` holds an open `.cs-reason` or `.cs-dialog` gives it a line of its own beneath, the whole width, and its words keep theirs. Both widths, with and without a mark. No code. 12 lines.
- **nmwaccbt5.** ui/intake watched.ts:485 `marked`: the first field marked is brought into view with the keyboard on it, by `lit(..., { brings: "keyboard" })`, for the two forms. `lit` is made for a row, and its code takes any one element, so the shell stays as it is. Nothing else answers `fields_refused`. 8 lines.

### 3.7 6-9: who asked for a question that the assistant raised. BLIND, a part of its own
Before: "Raised by Civicsmith January 1, 2027 at 12:44 AM". After, for who may see the project the run was over, or where it was over none: "Raised by Civicsmith, at ann's request, January 1, 2027 at 12:44 AM". For everybody else, and where nobody asked, as today.
This doesn't break 1274: that line was missing for a hidden project alone, since every such question has a run. Not every one was asked for, so here a missing name tells nothing. The run is at hand where the question is made (slice/inquiry src/asking.ts:104). Two things have to be so, and weren't looked up: that a run without an asker raises questions too, and where a run's member is to be read. Without the first, the absence does tell, and it isn't built.
slice/question-keeping (contract 90,736 bytes, room), slice/inquiry (`MachineRaised`, its item), ui/question head.ts:76, ui/home item.ts. About 90 lines. It opens two low packages under many suites: question 4.

## 4. Sizes

| Contract | Now, bytes | After |
|---|---|---|
| ui/shell | 99,996 with br-save-once (99,985 on the joint) | 900 needed: `again` 150, `asNow` 280, `once` 170, `Rung` with `ring` and `onAct` 300 |
| ui/apart | 12,964 | 14,000 |
| ui/home 4,740, ui/settings 5,243, ui/entry 4,020, ui/wizards 4,675 | | the same, but for a sentence |

**Room in ui/shell: by shortening comments alone.** Nothing can be moved out cheaply: what one package alone uses (`placeRows`, `teamHead`, `sealedPage`, `article`) is drawn with the shell's own parts. Shortened, meaning kept: `DeviceKept` (1,286, of which 870 comment) by 400; `ScreenDesk` by 200; "What comes later" of `startInterface` by 300; `GuideDesk`, rewritten anyway, by 100. Together 1,000, so **about 99,900 after**. The figures are guesses: the builder measures before anything else, and the reader reads the shortened ones for meaning. It is the last time: the next change has to part the package first. Best taken out then: what was asked beside the button (`AskedRead` to `openAssistant`, src/asked-work.ts, some 2,000 bytes), a package of its own above the shell. Not now: it needs a canon entry, and every screen that draws it would change.

## 5. Tests

**Made-up answers that come to lack something.** `again` and `once` may be left out, so no old reading breaks. ui/projects test/dashboard-objective.test.ts:272 and ui/document test/document.test.ts:1077: `persons` becomes `{ given, each }`. ui/home test/home.test.ts:655: `members` left out must read as waiting. ui/wizards test/desk.ts:26 and :55: `ring` takes a list, `presses` a key. ui/shell test/page/interface.ts: nothing.
**Old cases made untrue:** ui/wizards test/wizards.test.ts:64 and :107, where a walk goes through Add or the plan; test/offered.test.ts:50, if it counts who else is withheld; app/plane test/library.test.ts, two digests. ui/case test/case.test.ts:45, review.test.ts:64, outcomes.test.ts:27 and rule-waits.test.ts:44 stay true (no mark in them). In ui/shell's suites no case was found that holds a "missing" line standing after it was given: the builder looks once more in shell.test.ts and steps.test.ts, since ci alone runs them.
**New cases, each in a small file of its own:**
1. ui/shell again.test.ts (no browser): after an act every reading has the mark but the one it answered; the new answer takes it off; a fresh look sets none; an answer that doesn't come leaves it.
2. ui/shell, one browser file: the frame's line comes only after 0.4 seconds, and goes.
3. the same: a text shown once holds a link and Back until copied; "Leave anyway" leaves; an act's own opening isn't held.
4. the same: a missing line goes as the thing is given, and the next one takes its place.
5. the same: `reason: "none"` leaves the sentence out of button and box; `own` and a plain reasoned act have it.
6. the same: `ring` takes the one button of a key among five, and the second act where the first isn't there.
7. ui/apart: two of one name are told apart; waiting, unread and cut are said; one alone is the name.
8. ui/wizards: a file brought in marks Add's step as done; "Decline" doesn't mark the plan's; creating the name doesn't mark the proceeding's; `invite` is an administrator's.
9. ui/home: a page without a title is named by its address; the invitation step is there with one member or unread, and gone with two; a tick tells two apart.
10. ui/settings: the list's sentence for a key that isn't here, none for one that is, or unread; no place chosen sends nothing.
11. ui/entry: no place chosen sends nothing; a dead link isn't "could not be read"; a bad handle is said once.
12. ui/find, ui/document, ui/question, ui/projects, ui/subjects: one each, that the choice has what tells two apart.
13. Last part: ui/case, no verdict while the check is asked again, and agreeing; ui/action and ui/matter, the tick; ui/action, no dates yet is said.
The stylesheet's rule for rows and F16 have no case of their own: a picture of each in ci would cost more than it proves.

## 6. The cut

| | Who | Packages | Code | Cases |
|---|---|---|---|---|
| **A**, first | Contracts and the base | ui/shell, ui/assets, ui/apart, ui/wizards; app/plane src/library.ts; edge/words: a file of its own, wizard-screens.ts, outside/screens.ts | 330 | 260 |
| **B**, on A's contracts | Our screens | ui/home, ui/settings, ui/entry, ui/question, ui/projects, ui/document, ui/find, ui/subjects, ui/intake; edge/words: a second file of its own, outside/entry-screens.ts, outside/refusals.ts (one line) | 260 | 220 |
| **C**, last | The three that were Port's | ui/action, ui/matter, ui/case; edge/words: none | 75 | 90 |

About 665 lines of code and 570 of cases. 3.7 isn't in it. No file is in two hands; ui/document and ui/intake are changed by br-rest-after as well, so B takes its settled head there.

**Order.** A and B begin from the joint with br-save-once and then br-looking in it (A needs the first for acts.ts, instance.ts and the contract; B the second for ui/find and ui/home). A pushes its contracts first, and B starts on them. ui/home waits for 1397: B builds it last. C begins once 1396 is settled and 1397 is on main. Then one joint, one run of each suite.

**The joins, tried with `git merge-tree`:**
- joint + br-save-once: slice/review-copies/contract.ts.
- joint + br-looking: edge/words/CLAUDE.md.
- joint + br-rest-after: edge/words/CLAUDE.md, edge/words/src/words/screens.ts.
- br-save-once + br-looking: slice/review-copies/contract.ts, for br-looking's base is older.
- br-save-once + br-rest-after: edge/words/test/unmet-types.ts, slice/review-copies/contract.ts.
- br-looking + br-rest-after: edge/words/CLAUDE.md, screens.ts.
**No conflict in any ui package.** br-save-once and br-looking touch different files of ui/shell (the second src/asked-work.ts alone). 1397 wasn't tried: its branch isn't named to me.

**Suites due at the landing:** ui/shell, in ci alone. Here: ui/assets, ui/apart, ui/wizards, ui/home, ui/settings, ui/entry, ui/question, ui/projects, ui/document, ui/find, ui/subjects, ui/intake, ui/action, ui/matter, ui/case, edge/words, app/plane. By the shell's contract also ui/ai, ui/published, ui/interface. Of the two branches: slice/case-checks, case-drafts, case-preparation, review-copies, find, ai-accounts, ai-use, substrate/analysis-proposals, ui/feed, and what rests on those contracts, as the gate counts.
br-save-once left the reader's own commit in ui/shell (`#take`, `then`) read by nobody else, and A builds on it: A's reader reads it too.

## 7. What stays open
- Of nothing new asked for and not needed: only the offer to say whether a key's file was saved, which the record can't know. The sentence on the list does what the notice wants.
- 6-9 (3.7), a flaw, until question 4 is answered.
- Settled by me, technical: the mark on `Reading` rather than a second one on each ask; the guard in the shell rather than in nine screens; the rule for rows in the stylesheet; `rings` outside the script's text, so that a team's copied guide rings as before, by the act alone. A copied guide therefore keeps F18: its script has no place for a key.

## 8. Questions

**For Arch**
1. The mark "Reasoned" on an act that asks no reason (3.4). w872jp asks for the mark and `21ce86` says "A reason is required". *Recommended:* leave the sentence out now and keep the mark. Whether such ops should weigh less is a unit of its own (most are in ui/ai).
2. Words being typed are lost as a member opens another page, on every screen. The guard of 3.3 could hold for them too, at about 15 lines. *Recommended:* not in this unit. It would stop members often, and the canon has nothing on it. It is a new direction, so it may be Bob's.
3. Three steps of two guides get new words (3.5), each a canon entry. Bob approved the like in item 1354. *Recommended:* fold them as corrections by which a step matches its page, and show Bob the three in the viewer with "Do you agree, Bob?".
4. Who asked for a question that the assistant raised (3.7). *Recommended:* yes, in Port B's unit 9, which opens the assistant's packages anyway, and if runs without an asker raise questions. It isn't built here.

**For Port**
5. ui/published parts.ts:210 and :220 cut a day from an instant in UTC (2f), two lines. ui/published isn't among the three agreed. *Recommended:* C takes them along, since its suite is due in any case.
Nothing else: ui/action, ui/matter and ui/case are settled as part C.
