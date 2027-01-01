# Unit 2, read blind. This governs over paper.md where the two differ.
Read on claude/sm-b24-told (1d91eaa88), by the code alone; no test was run, nothing in the worktree changed. Paths are under packages/. **W** = it weighs.

## 1. The findings

**F1 (W). No mark on a run, no new column, no check as a run asks. Out with it.**
- A run never looks at the register again. `beginRun` (slice/register-imports/src/runs.ts:267) writes the register as read into the run's own row (`WORK.read`), and `asksHeadings` (reading.ts:299, :334) goes by that copy alone. `mustEnd` (reading.ts:194) is asked first at each step and ends a run whose `stamp` is another; the stamp covers the form, the headings' address in it (slice/register-list/src/reading.ts:23-37).
- So a run begun where the headings don't stand apart can never ask for them, whatever is said of the register later. It is enough to judge the very `read` that the run is begun with.
- The column would also have changed two kept tables (`READING`, `COUNT`), and so what a complete copy holds and how an older copy is put back. Nothing is gained by it.
- Out too: the test case "headings set apart between plan and run: it ends". It is so today, with `register_changed`.

**F2 (W). No `Register.headingsApart`. The page learns it from the refusal.**
- `registers` is read by the assistant as well (slice/register-list/src/declare.ts:86). A new field there changes what an AI is told, which is held. It also breaks the typed made-up registers in ui/find and ui/subjects.
- ui/shell has what is needed: `act`'s option `refused` is "for a screen that asks for something only where the act refuses without it".
- Build: in ui/find/src/registers-seen.ts `Memory` gets `siteNeeded: string | null` (the register's id; `null` in `BEGINS`). Each of the three import acts of §2 has `refused: ({ code }) => { if (code === "site_needed") remember({ siteNeeded: id }) }`, with the register's id. Where `siteNeeded` is that register, the page draws the OLD op with the document, which says truly that it goes out, and in place of `screen.registers.document-read-here` the new `screen.registers.headings-apart`.
- No profile in the repository has headings apart, so this is rare. It costs one press more and sends nothing unsaid.

**F3 (W). A chain drawn further out, and pressed, would lose its steps.**
- ui/find/src/explore.ts:158 `wayTo` looks for the pressed thing only in the walk around the center. For a thing three or more steps off it finds nothing and gives `[]`. `choose` then keeps `steps[last] = []`, and "the chain you built" (`builtOf`, explore-seen.ts) has a hole: it is checked, kept and told without those steps.
- Mend: `drawn` takes the paths of the walk AND the way (the direct path from the center on, as a path of its own). `hops`, `keys`, `stopped` and `wayTo` all go by both. Where a thing is on the walk, the walk's path is found first, as now.

**F4 (W). Where the chain goes down, its first step must stand below the center.**
- As drawn, the first thing beside the center stands above it, and the second above that one. A tail "beneath everything else" would then begin at the top: the line from the second to the third thing runs across the whole picture, and the picture grows until it finds a way.
- On a phone it is worse: the tail stands under a thing up to 400 pixels to the side, out of sight.
- The rule for the turn, in this order:
  1. Where two or more lines join the center and one thing, the thing with the most of them stands at the side (angle 0), the first of equals. Many lines going down would grow the picture as today.
  2. Else, where a chain reaches past the second ring, its first thing stands straight below the center (angle π/2). Its tail goes on from there, in view on a narrow screen.
  3. Else nothing is turned: same picture as today.
  Where 1 applies and there is a chain too, its tail begins wherever its second thing stands. The line may then be long, but is right; no more is built for that.
- It is one number added to every angle of `turned` (graph.ts:142). Things of the tail stand **160** apart times the size, not 135. At 135 a thing at which exploring stopped (29 to its edge, words to 79) leaves 135 - 79 - 29 = 27 pixels of line; `SEEN` asks for 40 after `END` at both ends, so the whole picture would grow for it.

**F5 (W). `kept` must know the chain.** graph.ts:265 keeps the places under `JSON.stringify([center, sized, joined])`. Add the chain, or a picture drawn before the chain came is shown with it missing, or `runs` no longer fits `drawn`.

**F6 (W). The point of a line may stand under a word.** `worded` (lines.ts) keeps words `AROUND` = 5 pixels off a line; a point reaches 7 to each side. Put a box of 7 around each line's `end` into `filled` before any grade or word is placed, and only for lines that have a point (`Line` gets `pointed: boolean`, and so it is in the key of F5). Hover and focus thicken `.e-money` to 8 and others to 3.5 (ui/assets screens.css:515-525): the point keeps 2 (`:not(.e-tip)` there).

**F7 (W). Two ops more get the sentence, and both have an untrue use. The paper's list lacks them: there are 36 ops, not 34.**
- `send_ai_test_results` with `send: false` (slice/ai-catalog/src/own-ai.ts:542 writes one row and sends nothing). Its button reads "don't send", under "This leaves your team's Civicsmith" (ui/ai/src/testing.ts:471).
- `share_ai_counts` with `on: false` (slice/ai-use/src/counts.ts:32; `sendCounts` stops at `!chosen.on`). "Stop sharing" says the same (ui/ai/src/searching.ts:207).
- `ask_deeper_check` with no outside tool: the built-in scanner alone looks (ui/intake/src/file.ts:503 says so itself). Nothing leaves.
- `begin_own_browser_fetch` where a tool in the browser already holds the copy (ui/entry/src/give.ts:274; its contract: "nothing is opened").
- None of the four lies in a package this unit may change. **Do not build them.** Write them into left.md for the coordinator, one flaw notice for each item: `slice/ai-catalog.sendTestResults`, `slice/ai-use.shareCounts`, `intake/file-safety.askDeeperCheck`, `intake/member-sign-ins.beginOwnBrowserFetch`.

**F8 (W). What of ui/shell's contract is cut.** The three places the paper names hold 1,782 bytes together, so 2,000 can't go out of them. "To one sentence" would drop two duties: that the screen takes nothing in a brought query for true, and that no word is shown as its key. Moving a promise into CLAUDE.md ends it as a promise. The texts are written out: `/tmp/claude-0/s/533151957361/scratchpad/p19/b24-told/shell-contract.py`.
- It replaces 23 comments by shorter ones that keep each duty, and puts in `chain` and `graph`'s own new text. `python3 shell-contract.py` only counts: 101,144 → about 99,900 bytes. `--write` writes it. Read the diff once against the old text, and name in pr.md any duty you think is gone.
- It needs the contract as it stands at 1d91eaa88. Run it first, before any other change of that file.
- No split, and no types changed but `GraphShown`.

**F9. `screen.explore.graph-means` becomes untrue** (find-screens.ts:726: "What the record joins to the one in the middle, and what is joined to those."). After "those.": "With another end chosen, the most direct chain to it too." The comment over `drawn` (explore.ts:131) likewise.

**F10. Center at the end, or moved.**
- Center is the chosen end: no chain, and no sentence either. The paper's sentence would be untrue there.
- Center on the direct path: the chain from there on.
- Center elsewhere: the paper's sentence.
- The path is the first of `joinedWalk(read)` of `between`, as in explore-chains.ts:479, not the first of the raw answer: steps put together there have other ids.

**F11. Words of the old acts.**
- `look_at_register` (edge/words acts.ts:1920): "A document your team holds is read here, and no site is asked" is untrue where the form's headings are at an address (asked.ts:433). It becomes: "Its site is asked for the beginning of the file, under your name in the record."
- `plan_register_import`: as the paper has it.

**F12. Find's sentence speaks of more than was looked at.** `inText` is asked of the kind and the value alone (substrate/people/src/people.ts:180), not of "True from" and "True until". The box is called "The fact, as the passage states it". So:
- `false`: "The fact as you entered it wasn't found in these words, as they were read."
- `null`, after "undetermined": "because it can't be told whether these words state the fact as you entered it".

**F13. Two comments go with it:** `done` in ui/find/src/find-in-seen.ts ("and of a date, whether …") and `Done` in recording.ts:27 now speak of a fact too.

## 2. The five ops: agreed, and why not another way
Names, packages and arguments as in the paper's table. What was weighed:

| | |
|---|---|
| The declaration answers by its arguments | The sentence stands on the button, before there are arguments: the document, the register and the plan are known only as it is pressed. And the arguments can't tell of headings apart, so the guard would be needed all the same. `Weight` is `kernel/ops`': every package's suites fall due. Overruled. |
| One op, two declared kinds | A request would have to say which kind it is, and the door and every reader of `weight` know both. That is two ops under one name, with a change of `kernel/ops`. Overruled. |
| An option of the screen that hushes it | One wrong screen and an act that sends says nothing. Overruled. |
| Fewer than five | Plan, bring in and read again are three buttons with three answers; one op for all three would carry a choice in its arguments, which is the first line again. Five is the least. |

What an op of its own costs here, each looked at:
- **History:** none is kept by an op's name. An account's history is the setting's rows (slice/public-read/src/face.ts `historyOf`), an import's are its readings. Older entries read as before, and the new ones stand among them.
- **Permissions:** the same handlers judge (`administers`; `inSession` and `mayAct`; `actRefused`). Class `interface` alone, as the old ones: no machine gets one.
- **Undo:** as before. Showing again is the undo of taking off, with its warning; the import acts have what they had.
- **Other callers:** none sends `account: null` but ui/settings and three places of one test. Nobody but ui/find calls the three import ops.
- **Tests over all ops:** edge/words test/bound.test.ts wants words for each act, and those of an act with nothing outside in `ACTS`, **not** `WARNED_ACTS`, since "protected exactly where outward" is tested. No other test lists the ops of these three packages.
- **Items:** `IMPORT_ENDED` (register-imports items.ts:175) goes on naming `importRegister`; in ui/home it is only the way to the page. Unchanged.
- **A complete copy:** no table changes (F1).
- **Scripts of wizards** (wizard-scripts judge.ts:24) take the new ones as light acts, which they are.

**Can a member get round a warning by the new op? No, built so:** `look_at_held_register` takes no form, so `headingsOf` has no address (asked.ts:231). The other three go through ONE guard in `askedFor` (plans.ts:197), which all of `planRun`, `toBegin` and `toReadAgain` pass, twice each: right after `registerRead`, where the act stays inside, `from.at === "source"` or `hasHeadingsApart(read)` (reading.ts:839, to be exported) refuses `site_needed`. In `importRun` and `againRun` the second pass lies in the transaction that begins the run, with the same `read`: no gap. In `planRun` nothing is asked between the first pass and `samples`, which uses that same `read`.
- The old ops must not get the code in their types: overloads, or a handler each.
- An import that is being read from its source goes on being read (`stood`): begun by another act, not by this one. A new import from a document is never watched (`forbids`, watching.ts:46).

**Does taking the account off send nothing? Yes.** `set` (face.ts) writes one row; no consumer is armed, no address asked, nothing signed. The public page then says nothing in its place (ui/entry/src/front.ts:62), and every answer is `no-store` (app/plane/src/door.ts:98), so "From then on nobody reads it there any more" is true at once. Another team's copy of the page keeps what it fetched: "Whoever has read it can't be made to forget it" covers that.
- Two administrators at once: the later one holds, as today. Taking off what is off already adds a row `null`, as today.
- A page opened before the update that still sends `account: null` is refused (`arguments_malformed`): nothing is shown or lost.
- `declare_team_stake` with `null` **stays outward**: every public page then reads "It has declared none" (ui/published parts.ts:191). Agreed.

## 3. The contracts, so that no duty goes
- **`showAccount`:** "Takes what the team says of itself to the public, and whether the warning was shown, and shows exactly that. Nothing is public until this act, and what is not given is not shown. What the team keeps of itself for its members only is another package's and never comes here: a change there changes nothing shown until this act is made again. Admitted to an administrator's session, judged before all else. `takeAccountOff` takes it off the page, but not out of the hands of whoever read it, and its weight says so (`effectOutside`)." Type: `account: TeamAccount`. An account with all three `null` is taken as today.
- **`takeAccountOff`:** "Takes nothing, and shows nothing of what the team says of itself from then on. What it says to its members stays as it is, and who showed what, and when, stays in the settings' history. Nothing leaves the team by it, and its weight says so; whoever has read it has read it. Admitted to an administrator's session. Its undo is `showAccount`." Refuses `NotAnAdministrator` alone; answers `{ account: null }`. Both canon lines of `showAccount` go with it.
- **`SiteNeeded`** (`"site_needed"`), in register-imports: "The register's site would have to be asked: the plan is from there, or the register keeps its headings at an address of their own. `planImport`, `importRegister` and `readImportAgain` do that, and say that it goes out."
- **The three held ops:** each says "As `planImport` (`importRegister`, `readImportAgain`), of a document that the record holds, and asks no site anything, now or as it goes on; refused with `SiteNeeded` where it would have to." Codes: the old op's and `SiteNeeded`. Name the same admission and, for the import, that two alike come to one.
- **`lookAtHeldRegister`:** "Takes a document that the record holds and the file within an archive (`null` for none), and answers what its beginning holds, as `lookAtRegister` does; it asks no site anything." Codes: the document's, `SourceUnread`, and the session's; neither `AddressCode` nor `OwnHost`.
- **`planImport`:** add "Of a document, the site is asked for the headings alone, where the register has them at an address of their own." Same half sentence in `importRegister` and `readImportAgain`.

## 4. The paper's other decisions
| Decision | |
|---|---|
| ui/shell acts.ts, weight.ts untouched | Agreed. One press then does plan, import and reading from a document, as every act that can be undone. |
| The guard; the code `site_needed` | Agreed, in one place (§2). Words: "This can't be done without asking the register's site. It may keep its headings there, apart from the rows." |
| `take off` keeps its `warns` | Agreed. |
| Words of the five acts | Agreed. |
| The cause of the cut lines: the picture outgrows its place | Agreed. By hand: the thing above has 51 pixels of line to the center; six bends stand 0.067 of the length apart, 9.6 pixels at size 1 and 29 at the widest spread, and a word needs its own width between two of them. So it grows with the longest word. At the side the height of a word decides. |
| The frame (`viewBox`) | Agreed, it holds all: `filled` has every line, word and grade, and 16 around. |
| The turn to the side | Agreed, by the rule of F4. On a phone six lines still scroll, by about half of today. |
| Points; none on `same`; a legend entry | Agreed, with F6. Who sees no picture has the direction already: each line is read out "A → word → B" (graph.ts `between`). No new words there. |
| The chain as `chain` of `GraphShown` | Agreed. Its tail stands under the last of its things that is in a ring, beneath everything else. Each counts as ring 3, 4 …, for `along`. |
| By keyboard | The tail's things come after the others, from near to far, so Tab goes down the chain (order of `things`). Focus stays by its key. |
| "The chain to {name} isn't drawn from here …" | Agreed, where F10 says. |
| C by `next` and `personFactsOf` | Agreed. `let inText: boolean \| null = null` within the form, set to `null` again as `next` begins; `then: () => done(inText)`. A refused or unanswered read leaves `null` and is told. |
| Two things with several lines can't both stand at the side | Agreed as left out. |

Seen, not to be built, for left.md in one line each: `check_domain` and `claim_domain` ask the team's own domain; `set_register_import_watched`, `take_over_register_standing` and `watch_document` have a site asked from then on; `set_display_name` and `set_logo` change public pages. None carries the sentence. The name's and the logo's contracts give a reason; the others give none.

## 5. Cases, and the old ones
New, in small files of their own, each walked by hand first:
1. public-read: taking off empties the page and stands in the history with who did it; not for a member who isn't an administrator.
2. register-list: a document is looked at, and the made-up source was asked nothing.
3. register-imports: plan (by estimate and by count), bring in and read again from a document, each to its end, nothing asked; with headings apart each is `site_needed`; a plan from the source is `site_needed` for bringing in.
4. ui/settings: the two buttons name two ops. ui/find: each of the four buttons names the held op for a document and the old one for an address; after `site_needed` the old one.
5. ui/shell: six lines, words of 26 letters: the thing at the side, all within the frame, width under 800 (the paper's table: 638); a point on each but `same`; no turn and the same places with one line each; a chain of ten steps, its first thing below the center, each further one lower; the chain's key unknown: throws.
6. ui/find: with an end four steps off, `chain` is the direct path; pressing its last thing keeps all four steps in `memory.steps` (F3); the three centers of F10. A fact recorded: `false`, `true`, `null`, and the read refused.

Old cases: slice/public-read/test/workers/face.cases.ts:238 and :334 go to `take_account_off`; :219 (`account: null`) stays malformed; add the new op to the list of :125. ui/shell/test/view.test.ts "however much a graph joins": `near 2` and the center are joined twice, so the ring turns there; its assertions are general and hold, and its first match of `"d":"M…Q…"` must stay the line, so draw the point after it.

CLAUDE.md: slice/public-read:30, ui/settings:62, register-list and register-imports where the ops are listed.

## 6. Two builders
Some 330 lines of code (A 210, B 105, C 15) and 220 of tests: over 500, so two, each in a worktree and on a branch of its own from 1d91eaa88. They share two files only, in different lines: ui/find/src/ops.ts, and the list where edge/words joins its files. Each has its words in a file of its own.

**Builder 1, "told"** (slice/public-read, slice/register-list, slice/register-imports, ui/settings, ui/find `registers-*.ts`, edge/words):
1. `take_account_off`, its words, ui/settings' button, cases 1 and 4 (F7's list into left.md).
2. `look_at_held_register`, its words, F11, its button, case 2.
3. `site_needed`, the guard, the three held ops with their words, case 3.
4. ui/find's import buttons and `siteNeeded` (F2), case 4; CLAUDE.md of each.

**Builder 2, "picture"** (ui/shell, ui/assets, ui/find `explore*.ts`, `recording.ts`, `find-in-*.ts`, edge/words):
1. The contract of ui/shell by `shell-contract.py` (F8).
2. The turn (F4, first and third line) and the points with their legend (F6).
3. `chain` in `graph` (F4, F5), case 5.
4. `around` and `drawn` in ui/find (F3, F9, F10), case 6.
5. The fact's sentence (F12, F13), case 6.

To run, later, in left.md: the suites of the seven packages named and of edge/words; those of the users of a changed contract as the record of passes asks.

**READY TO BUILD by this page.**
