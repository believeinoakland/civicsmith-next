ui-ai-panel is built whole, both parts, committed and pushed on claude/ui-ai-panel. The landing waits for slice/assistant's code on main. One failure stands in `pnpm check`, and it is another unit's: `slice/filings` doesn't type-check (packages/slice/filings/test/workers/cited.ts:38 lacks `againstOffice`), since claude/six-assistant holds an older slice/filings than main now needs. claude/six-filings has the mend already; take it with the merge.

**Base.** origin/main at 544098e42 (with 980, 984, 985, 986) and origin/claude/six-assistant at 3352952ea are merged in. Main has moved since (990). In that merge compose.ts of app/plane had two lists called `DRAFTED`: the wizards' is imported there as `DRAFTED_BY_SCRIPTS`. By owed/fl25-a.md, src/tools.ts of app/plane asks for open versions with their `question` and for open steps with `null`; its test expects that.

**Done, part 1:** the assistant's panel, its messages in the kit, the conversation on the member's device, joined to ui/interface (left.md, "Decisions" there).
**Done, part 2** (packages/ui/ai/src):
- stopped.ts, the moments of When the AI can't go on: before work begins (limit, use switched off, retired or untested AI, another payer), while it waits (all nine waits of `RunWait`, answered by `answerRunWait`), and once it ended `refused`. Who could change it is named.
- asking.ts: the quote also serves work handed over (`accept`), agreeing to another payer, and choosing another AI in place. It says that the assistant's searches are kept (a row of OWED.md).
- keeper.ts: a run is read anew every 15 seconds while it goes on. Before, a move to another account showed only at the end, against `vm0wjs`.
- connect.ts: the harmless test, before switching on, which stays possible without it. accounts.ts: the same test, and its last outcome, on the row of every account the reader may set.
- A sign-in at a source is told, with its address and "Add the page yourself". ui/intake still can't begin one, so `directRunLogin` and `openRunLogin` aren't called and stand in "Owes".
- The way from Project to /app/project-ai was there already.

**Tests.** `pnpm check` over ui/ai, ui/shell, ui/interface, ui/projects, edge/words and app/plane: all their tests pass, and each type-checks when run by itself. The check as a whole ends red for slice/filings alone, and stops 22 tasks that rest on it.
Each moment but `paused` was drawn in a browser with given readings; the presses for a payer, a recipient, a provider down, an estimate and a connection's test were tried, and each sent the right ops. ui-drawings.md has the differences.

**Canon.** Change czknxf4q4 (docs/canon-index/population/rulings/fold-493-assistant-panel.json): `fwe55q` now covers the panel and implements `jyarfw` and `7h7gk4`. It raised n5p8nhefa, ncskeafaj and nm4b11g1f on ui/ai: this branch does what they ask, so close them at landing.

**Contract changes:** ui/ai `assistant` (new) and `connectAi` (comment); ui/shell `message`, `DeviceKept`, `ScreenDesk.tell/isBefore/kept`, `Panel.uses` (new). Nobody must act. `merged --dry-run` also lists items of slice/assistant, slice/ai-use and fleet/agent: claude/six-assistant's.
**Notices taken:** none. **Raised by part 1:** `ownBrowserSearch` (ne4qycd8t), `AskedFor` (nwf3867d3). n12mmfhm8 on ui/projects (owners' votes, item 974) is open and not this unit's: `canon notices --below` will name it only if ui/projects is changed, which this unit doesn't do.

**Decisions of part 2, each with its tradeoff**
1. Work handed over shows its estimate by a press, not by itself: a press more, against a quote that nobody asked for.
2. The members of an ordered list are asked only where the payer changes: a move within one owner's accounts is only shown, where the drawing asks.
3. No "Wait" button: work waits by itself, and says so; the drawing has one.
4. Waiting first offers 10, 30, 60 or 180 minutes, and only accounts whose recipient the member was told of: fewer choices, but nothing moves later to somebody undisclosed.
5. Being told of a recipient and going on are one press (`agreeToRecipient`, then the answer).
6. Work that waits at a limit names the team's administrators, since the wait doesn't say whose account it was: a project's owners aren't named there.
7. A test can be made on the team's and a project's rows too, not only a member's own: one more button, needed after credit is added.
8. A run that waits for a sign-in reads "A sign-in at a site it wants to read" in edge/words, where it said that the member could let it use one.

**No screen gives:** slice/assistant `expungeFromAssistant`, `answersJudged`, `proposedAndCited`, `runOfRequest`.
**No flaw found in slice/assistant.**
**Possible question for Bob** (`7z23py`, "time-limited" with no time given): how long a member's own device keeps what they and the assistant said. Recommended and built: 30 days, or until the project next publishes. Longer helps a member look back, and leaves more on the device for a demand to reach.
