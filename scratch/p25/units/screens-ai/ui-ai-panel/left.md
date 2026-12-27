**ui-ai-panel, 27 December 2026: both parts are whole and pushed. account.md says how it stands. Left: the blind check, and the landing, which waits for slice/assistant on main.**
At the landing: merge main (slice/filings' mend of test/workers/cited.ts must be in, else `pnpm check` stops there); close n5p8nhefa, ncskeafaj and nm4b11g1f, which the fold czknxf4q4 raised.
To see a screen: in bench/, `CASE=payer|recipient|down|member|until|captures|login|estimate|paused|refused|answered|limit|agree|off|retired [AS=admin] [LOGS=1] node --no-warnings shot.mjs ./fix.mjs /app/question/INQ-1 ../draw/<name> <desktop|phone> <light|dark> $PWD/open.js [$PWD/ask.js]` (ask.js for the last four). Words: words2.py.

---

# What writer 1 left (history)

**slice/assistant came from claude/six-assistant, merged in at 0680e2067 (local branch, newer than origin's), since origin/main has its contract alone. It has code there; 7 files of that worktree were not committed yet. The last writer merges it, or main, in once more before the whole run.** The landing waits for slice/assistant on main.

# ui-ai-panel: left by writer 1 of 2, 27 December 2026. Part 1 is whole, committed and pushed (claude/ui-ai-panel).

**Built** in packages/ui/ai/src (CLAUDE.md there: what each file holds, rules 17 to 22): panel.ts (`panel`, `assistant`, `isReached`), beside.ts, asking.ts, conversation.ts, finds.ts, keeper.ts, stopped.ts. Contract: `assistant: Panel`, whole; part 2 adds no export, but its sentence on what is shown where the AI can't go on. Joined in ui/interface src/parts.ts. Words `screen.assistant.*`: `python3 words.py` in this folder writes them all from its own list and says which are missing or unused: add there, never by hand.
**ui/shell, new:** `message` (mk-msg); `ScreenDesk.tell` (ops with no rung, by the page itself), `.isBefore`, `.kept` (`DeviceKept`, src/kept.ts, IndexedDB, own device only); `Panel.uses`; `serves` may use `each`.

**For part 2**
- stopped.ts is the first writer's stand-in, yours to write anew: `cannotBegin(cannot)` gives the refusal's words alone (code, `detail` unused), `waitShown(waiting)` the wait's words and since when. `waitShown` stands inside `underWay` of conversation.ts, above "Stop this work"; it gets no run id or `Speaking` yet: pass them. `RunWait` `estimate` (work handed over elsewhere) needs a quote for its request and `answerRunWait { accept: shown }`: asking.ts `quoteShown`/`whatItTakes` draw one, and `begin` is the act to replace.
- `payer_not_agreed` before a start: `Asked.agreed` is always [] now; quote again with the owner in it (`keeper.quote(asked, cut)`). `recipient_not_told` before a start is done (`toldOf` in asking.ts); of a run that waits it isn't.
- After any `answerRunWait`, call `keeper.follow(run)`, which reads the run anew.
- `endShown` (conversation.ts) says a run ended `refused` by the general word: its `code` is there to be said in your part.
- `openRunLogin` would be told by keeper.ts through `desk.tell`; look first whether ui/intake still says "can't be begun here".
- The way from Project to `/app/project-ai/<project>` stands already (claude/ui-ai): nothing to do.
- Connect: `testConnection` as the fifth step, connect.ts; accounts.ts for the row.
- OPS has no `answerRunWait`, `directRunLogin`, `openRunLogin`, `testConnection` yet.
- See it: `CASE=answered|running|waiting|start|limit|absent|none [KIND=shared] [LOGS=1] [TALL=1500] [RELOAD=1] node bench/shots.mjs bench/panel.mjs /app/question/INQ-1 draw/<name> [js]`, from the worktree, with full paths; it prints the dock's words and draws the dock at desktop, phone and dark. bench/ask.js and start.js type and press. The drawing of the moments: draw.mjs shows `aimoments` with its first state; the others are in mock-screens.js line 3324.
- Tests: test/ai.test.ts (last section, `beside`, `followed`), test/keeper.test.ts, given.ts (`servedAi`, `quoted`, `asked`, `run`, `answered`). A code's key is `agent.look`, not `code.…`: use `codeWord`.
- Run and passing: both test files of ui/ai, ui/interface's, edge/words' three, ui/shell's shell.test.ts. Not run: ui/shell session, standing and view tests since its change; app/plane after the merge (its two forms of `form-action` were joined: claude/ui-ai's kept). `pnpm check packages/ui/ai packages/ui/shell packages/ui/interface packages/edge/words packages/app/plane` once at the end.
- The unit's page owed/ui-ai-panel.md, ui-drawings.md (five lines on the panel) and the three CLAUDE.md are written for part 1.

**Contract changes, users:** as under "Must act" in the unit's page: nobody has to act. ui/find and ui/entry use `ScreenDesk`, and still type-check.
**Notices taken:** none (the three open on ui/ai are claude/ui-ai's). **Raised:** `slice/web-search` `ownBrowserSearch` (a function no screen can call); `slice/run-kinds` `AskedFor` (`about` and `what` are ids, unsaid).
**canon merged --dry-run** also names fleet/agent and slice/ai-use "who must act is not stated": claude/six-assistant's, not ours.

**Decisions, each with its tradeoff**
1. Ask shows the quote, Start begins: a press more, against sending with nothing shown.
2. Newest turn first: not the order of a chat, but in view without a dock that scrolls by itself.
3. The panel goes by the prefix of the id in the address, not by a screen's name: a new kind has to be added to `KINDS`.
4. Whether the worker is there is learned by quoting work nobody asked for (`able`), when the panel opens: one more look each time.
5. A conversation goes along with the next question unless the member switches that off: it costs more, and says so in the estimate.
6. On a shared device nothing is kept: the answer is gone from there within a day.
7. On an own device it isn't encrypted beyond what the browser does: whoever can read that computer's files can read it.
8. A conversation over a question or the record belongs to no project, so no hold stops its deletion and no publication brings it on: it goes by its days.
9. Being there is told only while the page has the focus: a run may wait for a member who watches from a second window.
10. An answer's own proposals are listed by the act that holds them, and those with an id of a proposal alone lead to the question or project, since no screen opens a proposal by its id.
11. Work that ended elsewhere is told of for an hour.

**Possible question for Bob** (canon `7z23py` says "time-limited" and gives no time): how long a member's device keeps what they and the assistant said. Recommended and built: 30 days (`KEPT_DAYS` of keeper.ts, the contract's comment, the words by the date). Costs: longer helps a member look back, and leaves more on the device for a demand to reach.
**No flaw found in slice/assistant.** Its `judge_answer` and the rest are used by their contract.
