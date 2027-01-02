# Item 1261, step 2: where no reason is shown, every screen says one and the same sentence

An AI's reason isn't told to a member who may not see all that the AI had read (item 1261). The program then gives an empty text. Before this, some screens showed an empty line there, some showed nothing, and some said something of their own, so an attentive reader could tell that something was hidden. Now every screen of these packages says "No explanation is shown.", whether none was given or it isn't shown to this member.

Pull request 1298, on main, holds step 1; step 3 (the packages beneath) is another pull request, and neither waits for the other.

**What changed**
- `ui/shell` has one function, `explained`, which shows a reason as it was written, or the sentence. The list of what was set aside uses it too, so every such list has it at once.
- `ui/document`, `ui/projects`, `ui/question`, `ui/ai`, `ui/subjects`, `ui/intake` (why a held document was suggested for a question) and `ui/find` (the note of what was only proposed for a theme) use it wherever words of a proposal, a find, a machine's judgment or a question that a machine raised are shown.
- Four texts became one, `screen.shell.no-explanation`. Gone are "No explanation is shown." (`screen.document.no-explanation`), "No reason is given here." (`screen.shell.aside-no-reason`), "No reason was given." (`screen.themes.taken-out-no-reason`) and "How it was worked out can't be shown." (`screen.assistant.signal-untold`). The last told that something was hidden.
- Comments alone in `slice/use-counts` and `slice/standing`: how often like cases ended alike isn't given outside the team by a column of people; `intake/source-parts` is also given what looks for a member who is away; every AI run starts at a member's act, with four exceptions.

**Decided here** (a session's readings under item 1261, for Arch to overturn)
1. No text and an empty text read the same wherever the words are an AI's. If they differed, the empty one would tell that something is hidden. A member's own placement in a theme without a note says nothing.
2. A note on a reason in a reading is optional. Where a suggested reading is listed for a member to decide on, a missing or empty note says the sentence. Once taken up, or where a suggested one is opened as the reading shown, a missing or empty one says nothing, as a member's missing note does; else a member's every reason without a note would say it.
3. Only words that are there are offered for removal for good. An empty "why it was raised" is not offered, since that would tell that there is one.
4. A machine's judgment that two documents contradict says the sentence where its reason is gone, not that it was removed for good. A member's own removed words still say so.
5. Where a member took something out of a theme without a reason, the sentence stands too, whoever left it out.

**For the canon** (for Arch to fold at the merge): in `b386fv`: "Wherever a screen shows why something was proposed, found, raised or set aside and no words are there, it says 'No explanation is shown.', the same whatever the cause, and nothing beside it tells that words are hidden."

**Port's screens** are untouched and are named in a notice: `ui/action`, `ui/case`. A test of `ui/case` on claude/ui-action asserts the key `screen.shell.aside-no-reason`, and changes to the new one in one line for whichever of the two merges second.

**Tests.** New: `ui/shell/test/explained.test.ts`, `ui/question/test/unexplained.test.ts`, `ui/projects/test/unexplained.test.ts`. In three existing files the asserted keys and two made-up answers changed, since the keys are gone and one made-up step lacked its `why`.

Meets notices nscbtw8kt, nv9psjw2c and n1k9c6zty.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8

**Item 1274.** The run that raised a question, or suggested a reading, is told to nobody on the question's page (`ui/question`). It was left out only for whoever may not know of its project, so that its absence told of one. The run's own page still names its questions to whoever may see it. From 1234 and `5cnh6y`, as Arch #34 has it.
