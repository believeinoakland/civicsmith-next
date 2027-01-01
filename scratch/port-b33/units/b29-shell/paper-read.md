# Unit 7, read blind (Port B #29, item 1398, 1 January 2027)

arch-answers.md governs over this page, and this page over paper.md. What isn't named here stands as the paper has it. Nothing was tested; the weights of the ops were read from their declarations (`describeOp`, by a small script of mine, since deleted).
**Verdict: build it, smaller, with 12 changed mends. Its plan stands; four of its sentences would have said something untrue.**

## 1. What I would have done, before the paper
nhnaq1p6t: a mark on a reading asked again after an act, one line of the frame, no verdict meanwhile. ngg1kns3a: one helper in ui/apart. ndb1bk05e: hold the page; word the list. ntqmmjpms: sentence only with a field; the missing line worked out anew. nnsax4j96: words; ways kept in place; a button's key. n2nk6rpe5: either act rung; `administrators`. n6twwn2r3: the address as name. ncqbyy9yk: ask who is in the team. n324bj9j8: nothing sent without a place; `moment`. n6f0x640p: said once. n3w0kn4bs: one rule of the stylesheet. nmwaccbt5: bring the field into view. The paper agrees on all twelve.

## 2. What goes out, by name (about 130 lines of code and 120 of cases)
| Out | Why |
|---|---|
| `asNow` of ui/shell's contract (280 bytes) | Six places use it, all in ui/case and ui/action: each writes `reading.again ? … : …` |
| The verdicts of 2b in ui/question, ui/projects (3), ui/home, ui/settings | No notice; the frame's line (3.1) tells it on every page |
| `placed` of tips.ts (3.5, F16) | The paper says itself that the first mend suffices |
| The choices by name in ui/projects objective-aims.ts:154, ui/question changing.ts:284, ui/subjects (three) | Not the tick of q7x94s, and no notice. One flaw notice, weight 2, on `askChosen`, names the five. ui/document's wrong match stays: the notice names it. So ui/subjects leaves the unit |
| Cases 12 for ui/projects, ui/question, ui/subjects | ui/apart's case 7 proves it; the tick alone in ui/find (a name missing) and ui/document (wrong match) |
| 3.7 | Unit 9, by Arch |

## 3. Findings, each with its changed mend

**F1. Weight 7. The list would tell a member that a good key is lost (3.3).** "If you have no file of it either, it is lost: make another one" is untrue where another browser or computer of theirs keeps it ("Keep it in this browser" is done per browser). They would make a needless key that an administrator must approve.
Mend: **"This browser doesn't have this key. If you have no file of it, and kept it in no other browser, it is lost: make another one."** The rest of 3.3's list stands.

**F2. Weight 6. The question on leaving claims what the page can't know.** "you haven't copied or saved it" is untrue for who marked the text by hand or wrote the codes down (`keep` leaves it to be marked where a browser copies nothing, given.ts:452). And "Nobody has this key yet but this page" stays on the page once its file was saved.
Mend, the question: **"This page shows something only now. If you leave, it can't be shown again."** Beside the key: **"Only this page has this key until you save its file or keep it in this browser. Do one of them before you leave."**

**F3. Weight 6. Holding a page must not keep a secret longer.** As drawn it puts none in an address, storage or a log. Four points of the build decide it:
 1. `popstate`: `#takeSecret()` runs first, always, before the guard. An invitation's link pasted into the same tab fires it with the secret in the address; a guard that comes first would leave it there. On "Stay here" `#secret` is set to `null`, and the page's own address put back.
 2. Which texts were taken: never a growing set of secrets. Hold in `GivenHere` those drawn with `once` at this drawing and those of them taken; whatever is no longer drawn goes out of both. (`#copied` holds the last one alone, so two links side by side need it.)
 3. Nothing holds the page where it is taken away for safety: locking, signing out, a session over, `told.said === "out"`, `GONE`. All of these pass by the guard, close its question, and set the browser's own question off first. `#loadAnew` (start.ts:373) doesn't reload while something is held; it tries again after.
 4. No text that is held, nor its length or kind, goes into a message, a console line or the question.
"Copied" counts once the browser says so, and "Save" on the press, as the paper has it.

**F4. Weight 6. "What you did is recorded" and "Recorded." are untrue after some acts.** `settled` also runs after an act that only looks (`check_case`, `prepare_entry`, `export_review_copy`: nature `look`) and after a change of one's own settings; `reread` runs after an act that was refused when a part of it was done.
Mend: `again` is set by every answered act but one whose op is a look, and by `reread`. The frame's line: after an answered act **"Done. This page is being read again."**, after `reread` **"This page is being read again."** Where an answer doesn't come: **"Part of this page couldn't be read again, so it may show what was there before."** In a verdict's place, one sentence for all six: **"You did something here since this was read. It is being read again."** It is true though the act had nothing to do with the verdict, and for agreeing (1-17) too.

**F5. Weight 5. `again` is lost with `each`.** A reading made by `readingOf(…, asking)` (reach.ts:225) is built from its parts' readings; a part that is asked again leaves the whole unmarked. Mend: the whole has `again` where its own ask or any part's has it. The places that rebuild a reading (`asked`, `valueIn`) must be read from the reading itself: in ui/case case-needs.ts, `check` for an owner, `copy` for others. Case 1 takes an ask with `each`.
The six places: ui/case case-needs.ts:344, ceremony.ts:246, ceremony-against.ts:355, ceremony-agree.ts:64 (`asked` alone; "agreed" and "objects" stand); ui/action start-judged.ts:147, text-approve.ts:152 (there it stands above the form, which stays).

**F6. Weight 5. Shortening `DeviceKept` by 400 of its 870 letters of comment loses promises.** That comment holds eight: nobody else is shown it; it stays after signing out; as safe as the device; `null` unread; one transaction; nothing written where nothing changed; `heard` may miss one; the screen says how long. All stay. 200 at most come out there. "What comes later" may lose nothing of "nothing typed is lost" and "loaded anew".
The need without `asNow` is about 700 bytes: `again` 150, `once` 170, `Rung` with `ring` and `onAct` 300, the sentence at `field` and `toKeep` on leaving 80. Shorten 750 to 800 in all, so about 99,950 after: under 100,000, with no promise lost. **Not wiser to part now:** the piece to take out (`AskedRead` to `openAssistant`) is drawn by 16 files of 9 packages and needs a canon entry, as substrate/event-forms did; that is a landing of its own, and ought to be the next one on ui/shell.

**F7. Weight 5. Guide step 4 of the paper leads to the wrong button.** "then cite them": the step is done by `mark_citable`, "Mark to cite". The page's primary button "Cite this" is step 5's act, needs its two answers, and wouldn't mark step 4 as done. Step 6 of the paper drops "what would raise it", and leaves out that the bar shows only where the question is opened from its project. Table in section 6.

**F8. Weight 4. A key of a plan's button.** ui/matter plan-options.ts:454 gives `key: as`, so "chosen" is there, and needs nothing of ui/matter. `data-key` goes only on the button of an act whose screen gave a `key`. Keys are ids and words of our own; the builder looks that none is a text shown once.

**F9. Weight 4. The row's rule (3.6, n3w0kn4bs).** Both boxes are drawn inside the button's own wrap, so the whole `end` goes beneath, its buttons with it. Keep them at the line's end (`justify-self: end` for the buttons, the box the whole width), so that the pressed button stays near the pointer. Also on paper and narrow: the rules of screens.css:2342 to 2400 win there, so the new one stands after them.

**F10. Weight 3. ngg1kns3a.** The cut sentence is true and tells of nobody: `truncated` counts stretches of the member's own words, not people withheld. `chosenApart` tells only what the reader may see. Two things to hold: a person known by a hidden paper alone never makes a tick say more; and the waiting word goes at the tick while `others` is on its way, not in place of the name.

**F11. Weight 3. F5 and F1 of the walk.** Home: as setup.ts:850 judges it ("Done" from two members on), so `members_by_handle` with a limit of 2 agrees, and answers active members alone. "Your team has chosen no place yet" only where the places were read; add where somebody ticked one: **"If you ticked a place, press “Add this place” first."** in ui/entry alone.

**F12. Weight 3. "Choose another handle first."** is also said for a handle that is taken. While the field is still being checked the act is sent as today, and the program's refusal is then drawn once, at the button.

**Met already**, looked up in the code: 1-9's three acts (br-save-once), the button's words of F30 and F31 and the named links of F29 (f6368af83d, on the joint), nmwaccbt5's words (06546d2017, on br-rest-after alone), `administrators` of the guides. That a vote can't be taken back, and that not voting is against, stands in the act's own words (acts.ts:334). The dead link's heading and F17's two sentences stand too. `firstSteps` still never looks at members (home-begin.ts:193).
**My own search for like places:** every line that calls `toKeep` was looked at. Not in 2c, and rightly not shown once: ui/ai's addresses and the code to type (the sign-in begun again gives another), files that are made anew, `receipt.json` of the doorbell (ui/entry doorbell.ts:171) **except that it goes with the phrase at :176: one `once` on the phrase covers both.** Of days cut in UTC: none beyond 2f. Of `fields_refused`: watched.ts alone.

## 4. The guard for typed words (Arch's answer 2)
**It fits: one place of the shell, about 45 lines of code and 45 of cases more than the guard of 3.3.** The whole guard in the shell, both uses, comes to about 90 and 65: 155 lines. That is at Arch's bound and not over it in substance. If the builder passes 190, its size goes to Arch before the rest is written.
- **Where:** start.ts, one `#leaving(to)` asked by `go` before `pushState`, by `popstate`, and by one `beforeunload` listener that asks only while something is held. Everything goes through `go`, an act's own opening too, since what the act took counts as kept before `then` runs; so the exception of 3.3 for acts falls away.
- **Back and Forward:** the address has changed already. Put the page's own on with `pushState`; "Leave anyway" is then `history.back()` with the guard off once. Right both ways. Where each page is a document of its own (`#linked`) ours is asked first, and the browser's is off for that leaving.
- **What counts as typed and not kept**, in given.ts: a field drawn now on the page (`#here`; the dock's panels stay open as the page changes, and count only for `beforeunload`), that takes `lines` or has `ownWords`, that the member changed (`#theirs`), isn't blank, differs from its `starts`, and differs from what an answered act took. And an open act's reason that isn't blank.
- **What an act took:** `#argsOf` (acts.ts:627) hands out `typed`; it notes each name read with its value, as it notes the reason now. Once the act is answered, and before `then`, those count as kept. A refused or unanswered act keeps nothing. Words typed on after the press differ, and are asked of.
- **Never counted:** passwords and passphrases, search lines, numbers and days, choices and ticks, files, a draft of the machine's that nobody changed.
- **The question**, over the page, the keyboard on "Stay here", Escape stays: **"You wrote something here that isn't kept yet. If you leave, it is gone."** with "Stay here" and "Leave anyway". Where a text shown once is held as well, F2's sentence stands before it: one question, never two. At a reload or closing the browser asks in its own words.
- **Would it ask who typed nothing?** No. **Who has just saved?** No, where an act took the words, even if the field still shows them. **Two honest limits:** words that a screen moved into its memory by a `press` (ui/home's and ui/case's forms in steps) are in no field any more and aren't asked of; and a `line` without `ownWords` (28 fields of several lines lack it too, but count by `lines`) isn't. Nothing is kept behind the member's back.
- **Contract:** no new item; the sentence at `field` ("goes when the member leaves the screen") gets "after one question where words of theirs aren't kept".
- **Cases** (the browser file of cases 3 to 5): typed, link, asked, "Stay here" leaves all as it was; typed and saved, not asked; refused, asked; a search line, not asked; Back asks, and "Leave anyway" comes to the page before; a pasted invitation link leaves no secret in the address while the question stands; signing out isn't held.

## 5. The mark "Reasoned" (Arch's answer 1)
50 ops weigh `reasoned` and are offered somewhere with `reason: "none"`. So 3.4's first part goes out (no sentence is hidden); the ops get their rung. Files: slice/ai-accounts, slice/ai-catalog and slice/ai-use `src/declare.ts` (their `act` falls back to REASONED: the default goes, each op states its own), and those named below. `asksPassword` and `effectOutside` stay as they are; a comment "Rung: reasoned" of a contract changes with its op.

**No mark (`reversible`: an act of the same people takes it back), 25:**
ai-accounts: `connect_ai_account`, `begin_ai_sign_in`, `finish_ai_sign_in`, `confirm_ai_key_entered` (undone by removing the account); `begin_ai_key_store` (by removing the key); `switch_ai_account`, `set_ai_account_uses`, `set_ai_exploring`, `set_ai_account_ais`, `open_ai_account`, `order_ai_accounts`, `set_ai_account_limits`, `pay_past_free_ai_amount` (set back); `lend_ai_account` and `end_ai_account_loan` (each the other's); `add_team_ai_account` (taken off by the order).
ai-catalog: `allow_ais`, `switch_ai_retests`, `require_ai_check` (set back); `write_ai_check` (removed); `start_ai_test` (stopped; what was spent is said before). ai-use: `share_ai_counts` (keeps its "outside" mark) and `stop_sharing_ai_counts`. substrate/ties: `place_in_theme` (withdrawn by who placed it). slice/citing: `conclude_question` (ui/question concluding.ts:143; reopened by `reopenQuestion`).
**"Terminal" (something ends or goes, and nothing brings it back), 9:**
ai-accounts: `remove_ai_account`, `remove_ai_key_store`, `choose_assistant` (chosen once; ui/entry setup.ts:750). ai-catalog: `remove_ai_check`, `remove_own_ai`, `stop_ai_test` (as `stop_run` is), `send_ai_test_results` (keeps "outside"), `keep_ai_test_results`. ai-use: `answer_ai_exploring` (the first answer stands).
**No rung, ground "observation" (item 485, 2: it records what somebody said they saw), 1:** substrate/datasets `record_visit` (ui/subjects calculation-spot.ts:287).
**Rightly "Reasoned", the screen is wrong, 1:** intake/withholding `redact_document` (ui/document keeping.ts:920): each thing covered has its own reason in a field. `reason: "own"`.
**Fit neither, for Arch, 14, with what I recommend:**
| Op, where pressed | Why neither | Recommended |
|---|---|---|
| ai-accounts `reconnect_ai_account` (ui/ai giving.ts:142) | Connected the old way again, but loans that ended don't return | no mark |
| ai-accounts `clear_ai_account_stop` (accounts.ts:187) | The stop isn't put back by anybody, but comes by itself | no mark |
| ai-accounts `accept_ai_warning` (accounts.ts:205) | Nothing takes the word back; nothing ends. It records what the owner said | no rung, "observation" |
| ai-catalog `answer_ai_check` (checks.ts:166) | Each answer can be replaced, the first not taken away | no rung, "observation" |
| ai-catalog `save_own_ai` (own.ts:375, :430) | Adding is undone by removing; a change loses the test's result | no mark |
| substrate/analysis `create_calculation` (ui/subjects calculation-forms.ts:715, calculation-measure.ts:148) | No act removes one, and nothing ends | no rung, "observation" is strained: Arch's word |
| substrate/ties `declare_theme` (ui/projects themes.ts:193) | The same | the same |
| slice/contradiction-acts `conclude_candidate` (ui/document settling.ts:880) | Reopened by `reopenCandidate`, but what followed goes; `forGood` says what stays | no mark |
| slice/citing `group_legs`, the first time only (ui/question grouping.ts:120) | Any later grouping does ask why | see below |
| slice/projects `state_objective`, the first only (ui/projects objective-measure.ts:177) | The same | see below |
| slice/projects `close_project`, finishing a closing (project-life.ts:379) | Why was said at the closing | see below |
| slice/case-checks `acknowledge_for_case`, four of five places (case-mending.ts:222, case-person-facts.ts:185, case-tensions.ts:293, ceremony-marking.ts:117). Port's | One place asks why | see below |
| slice/action-dates `accept_for_action`, but for laws and risk (ui/action action-proposed.ts:168, action-taking.ts:247). Port's | The same | see below |
| slice/determinations `begin_determination` (ui/matter making.ts:568). Port's | Only superseded, never taken back; the findings say why | Port and Arch |

*See below:* five ops ask why in one use and not in another, and an op has one rung. Recommended: the shell draws no mark where the act weighs "reasoned" and the screen says `"none"`: acts.ts, 3 lines, for these five alone, since all others have their true rung by then. Without it those five stay untrue.
**Finding, weight 5:** "Terminal" says "It ends or removes something. No act takes it back." (edge/words marks.ts:20). For `choose_assistant`, `keep_ai_test_results` and `answer_ai_exploring` nothing ends. Mend: **"No act takes it back. What it ends or removes doesn't return."** True of every op that has the rung.
**What else changes with "Terminal":** the press opens the full dialog, and the button rests for good once answered (`forGood`, weight.ts:30). So each of the nine has a `key` of its own object (`remove_ai_account` and `choose_assistant` have none: the builder gives the first its account as key). `remove_ai_key_store` is the exception: a key can be given anew on the same page and then removed again, so the builder looks that its button comes back.
Size: about 60 lines changed, 15 of cases (one table in each of the three ai packages' test/declared.test.ts). It is **builder D**.

## 6. The three steps (Arch folds them and raises the question)
| Where | Old words | New words | The page's own words |
|---|---|---|---|
| "Your first question", 4, `50mefr`; `screen.wizards.first-question-4-what` | Point at the passage that matters. | Choose the passage that matters by marking its words, then press “Mark to cite”. | Document: "Choose a passage to cite it." (`screen.document.select-to-cite`); button "Mark to cite" (`mark_citable`) |
| The same, 6, `gc513k`; `…-6-what` | See the question's strength against the project's bar, and what would raise it. | See the question's strength, and what would raise it. It shows once somebody has said how what you cited belongs together. Opened from a project that has set a bar, it also shows how it stands to that bar. | Question: "Nobody has said yet how these belong together, so the grades aren't shown."; "Each project sets its own bar. Open the question from a project to see how it stands to that bar." |
| "Demand a correction", 2, `q6hvce` (library.ts:474) | See what starting does: the window the law gives the body to correct its act, and anything that would stop it. | See what starting does: the window the law gives the body to correct its act, if your places' rules give one, and anything that would stop it. | Start an action: "The rules of your team's places give no date for this kind of action."; "What the rules of your team's places would give. Nothing is recorded yet …" |

## 7. The cut
- **A** (first): ui/shell, ui/assets, ui/apart, ui/wizards, app/plane library.ts, its words. Now with section 4. About 370 code, 300 cases.
- **B:** ui/settings, ui/entry, ui/question, ui/projects, ui/find, then ui/document, ui/intake, ui/home. About 165 and 140. **The paper says that C alone waits for 1396; that isn't so for one file of B:** ui/document keeping.ts is changed by br-rest-after (and by `reason: "own"` here). settling.ts, naming.ts and ui/intake watched.ts aren't, so B builds all else on the joint and does keeping.ts after the merge. ui/home waits for 1397, as the paper has it.
- **C:** as in the paper, with ui/published's two days if Port agrees. About 65 and 80. Its words of A: F4's sentence, and F17's.
- **D** (new, beside A; starts from the joint with br-looking, which changes slice/ai-accounts and slice/ai-use): the three ai packages, substrate/ties, substrate/datasets, slice/citing, and edge/words marks.ts. About 60 and 15. The five "see below": acts.ts is A's. What Arch answers on the 14 follows there.
- No file is in two hands then. B builds on A's contracts: `once`, `again` and ui/apart's two items; A pushes those with types first.
- **Sizes after this page: about 660 of code and 535 of cases**, of which 105 and 60 are Arch's two additions. Without them 555 and 475, against the paper's 665 and 570.
- **Suites due beyond the paper's:** slice/ai-accounts, ai-catalog, ai-use, substrate/ties, substrate/datasets, slice/citing, ui/ai. Not due any more: ui/subjects by its own change (by ui/shell's contract still).
- Before D's first run: search ui/ai's, ui/question's and ui/entry's old cases for a press that now opens a dialog (the nine) or no longer does.
