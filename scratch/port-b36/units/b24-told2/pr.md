Three more acts that stay inside no longer say that someone outside will see it, and an empty search says what to type

(Unit 2's three like cases, and nem8qtj4x; goes into the one landing of units 1 to 7.)

Filing a page that your browser holds already, stopping the sharing of counts, and choosing not to send a test's results said "This leaves your team's Civicsmith. Someone outside will see it." Nothing leaves by them. Each is now an act of its own. What does send something, or has a site asked, keeps its warning.

## What a member sees
- **A page from your browser, "I captured this in my browser"** (and "Begin again with this copy"): "The site saw your own internet address and, if you were signed in there, who you are. The record will say that you captured this." Above it, "What the site saw, and what the record will say", with the same three told apart. It no longer says "What giving it tells others".
- **AI providers, Counts, "Stop sharing counts":** "No more counts are sent. What was sent before can't be taken back." It runs at one press.
- **Test an AI that isn't listed, "Don't send the results":** "The results stay with your team." It runs at one press.

- **"Look for it" or "Find" pressed with nothing typed,** where one thing is looked for to be chosen, on Document, a contradiction, an action's pages, Matter, a plan, a project, an objective, a question and the subjects' pages: "Type what to look for first." Before, nothing was said.

## Decided, as rulings (sessions, under Bob's delegation of technical questions; none of it his words)
1. **What stays inside is an op of its own, declared with nothing outside:** `begin_held_copy`, `stop_sharing_ai_counts`, `keep_ai_test_results`. The sentence stands on the button, and a weight is an op's, whatever its arguments. *Tradeoff:* three ops more.
2. **`shareCounts` takes nothing and only begins; `sendTestResults` takes the test alone and always sends.** A page opened before the update that still gives a yes or no is refused by either (`arguments_malformed`), and nothing is sent or changed. *Tradeoff:* such a page has to be loaded again.
3. **`beginOwnBrowserFetch` stays as it was, with its warning,** for the way in which the interface opens the address afterwards. No screen takes that way now. `beginHeldCopy` takes the same arguments and gives the same ticket, and is refused unless every cost was shown.
4. **The three costs are told on that page as what has happened,** in words of the page's own. The browser tool, which tells them before the copy is taken, and the older act keep theirs.
5. **The sending of counts reads whether they are shared once nothing more is waited for.** Before, a stop that came while the list of AIs was being read let that one sending go out after it. What was handed to the service before the press has gone, as the sentence says. *Tradeoff:* the list is read also on a day with nothing to send.
6. **Stopping and keeping have the weight of this package's other switches** (reasoned, with no reason asked), since no rung was assigned to them. So each runs at one press: nothing leaves and nothing is lost by it. Sharing can be begun again. Results once kept are no longer offered for sending, which costs the team nothing; another test of the AI can be run.
7. **An empty press is told by the page that looks, and not by `searchBox`,** in ui/find's way and its sentence ("Type what to look for first."): a page remembers the empty look, asks nothing for it, and says it beneath the line. Where the same line is also opened by a press of its own (ui/matter, ui/question, ui/subjects), only an empty press says it. `ui/shell`'s contract stays as it is. *Tradeoff:* the sentence is drawn in eight places and not in one, and, as in ui/find, it isn't read out by itself as it comes.

## Why nothing leaves, later either
- **A copy held already:** src/hand-over.ts, `beginOwnBrowser`, writes one ticket and what the member's browser presents, and asks nobody. `takeHandOver` only reads and spends the ticket. No web archive is asked for such a copy, which came neither fetched by Civicsmith nor imported (`savable`, intake/attestations src/saves.ts). What files it is a second press, as before; its stamp is ruling 7 of the first half.
- **Counts:** `sendCounts` (slice/ai-use src/counts.ts) is the one place that sends them, and returns where they aren't shared. Days that ended and weren't sent go neither then nor after sharing begins again, since only calls after the new beginning are counted (`chosen.at`).
- **Results:** `reach.send` stands in `sendTestResults` alone (slice/ai-catalog src/own-ai.ts). `keepTestResults` is given only what records the answer, and reads none of the sealed results, which stay here. No upkeep sends them. Once they are kept no page offers to send them; only a page loaded before still can, by the act that says so.

## Contracts
- `intake/member-sign-ins`: `beginHeldCopy` new; the comment of `beginOwnBrowserFetch`.
- `slice/ai-use`: `shareCounts` without `on`; `stopSharingCounts` new.
- `slice/ai-catalog`: `sendTestResults` without `send`; `keepTestResults` new.
- `tool/browser-capture`: a comment alone.
- No table, stored row or migration changes. Nothing of what an AI is told or asked changes. Nobody must act: docs/engineering/slices/port/owed/b24-told2.md.
- `edge/words`: the acts in `src/words/staying-in.ts`, the page's three sentences in `src/words/outside/entry-screens.ts`, one heading changed.

## Canon texts asked of Arch
None.

## Notices met
nsspz0hq3, nkgp6smfv, nx7a8ac1q, nem8qtj4x.

## Old cases changed
- `slice/ai-use` test/workers/calls.cases.ts: `shareCounts` takes nothing. `slice/ai-catalog` test/workers/own-ai.cases.ts: sending takes the test alone, and not sending is `keepTestResults`.
- test/declared.test.ts of `intake/member-sign-ins`, `slice/ai-use` and `slice/ai-catalog`: one op more each.
- `ui/ai` test/ai.test.ts: both acts stand once what the results hold is shown, and neither once it is settled. `ui/entry` test/entry.test.ts: a copy is begun again by `begin_held_copy`.

New: test/staying-in.test.ts of `intake/member-sign-ins`, `slice/ai-use`, `slice/ai-catalog`, `ui/ai` and `ui/entry`; test/nothing-typed.test.ts of `ui/document` and `ui/matter`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekyGjxgZcNDsUfBhyc
