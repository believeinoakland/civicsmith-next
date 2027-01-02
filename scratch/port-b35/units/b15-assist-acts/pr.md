# A member asks the assistant what one document says of an office's acts, and decides on what it proposes (1254)

Unit 5e of like cases, by `docs/engineering/slices/port/owed/like-cases-screens.md`. It lands after 5b and 5c, on which its branch stands. `substrate/office-acts`, `app/plane`, `ui/feed`, `ui/subjects` and `edge/words` change, and one comment in `slice/run-kinds`.

**What a member gets.** On the page Power they tick acts, choose one document and, if it is limited, the project. The request goes to their queue. They do it themselves, or start the assistant, which spends nothing until they agree to what it would take. What comes back stands on the same page, apart from what is stated, until a member takes it up, changes it or sets it aside.

**What it never does.** Say that a document states no reason; link an event to a power; enter a power; take up its own proposal; say that a rule was followed or broken; propose for an act, or from a document, that wasn't named.

## 1254, as rulings (technical, a session's under Bob's delegation; none of it Bob's words)

1. **A request names one document and 20 acts at most.** *Why:* `25zm7h`. *Cost:* two documents are two requests.
2. **What was not asked about can't be proposed.** The tool sends nothing in place of another act or document, and its owner refuses that. *Cost:* what an AI notices of another act is lost.
3. **A document with any text kept inside the team is refused at the asking, by its own code.** *Why:* otherwise the request would stand in the queue with no way to start the assistant and nothing that says why. *Cost:* a member reads such a document themselves, also where the kept part has nothing to do with the acts. What becomes kept, limited or no act of the power after the asking is judged again as the assistant is started: it is then not offered on the request, whose page doesn't say why, and the member does it by hand or marks it done.
4. **What is proposed stands in one section of the power's page, and not under each act.** *Why:* the acts go by pages, so a proposal may be of one on another page. *Cost:* the act is named again there.
5. **A request for no project is in the asker's queue alone,** and is told on the power's page to whoever may see all it names (`72p2gr`).
6. **The reason given for one time that a duty fell due can be asked for by the same act.** The duty's page has no button for it until it can hold a reason at all. *Cost:* until then no page sends such a request; one sent by a direct call of the op would be told as waiting on the power's page, and what came back for it is shown on no page. The unit that gives a duty's page its reason brings the button, the list and the sentence together.
7. **The act and the part of a proposal can't be changed as it is taken up, and one left as it was counts as taken up as proposed.** In the form of changes, what is chosen from a list begins as "As proposed", since nothing to choose from is chosen beforehand. *Cost:* another part is stated by hand, and what "As proposed" is stands above the form.
8. **An answer of the assistant's never offers this act of itself.** *Why:* nobody asked for that. *Cost:* a member finds it on the power's page alone.
9. **An AI isn't asked for possible matches between two people's records** (`organisations_match_proposal`, one of the nine kinds of `nn913fa1k`). *Why:* `samePersonCandidates` of `substrate/people` finds the same without an AI, field by field; taking such a proposal up makes nothing, since a claim that two records are one person is a member's own act with its basis and grade (`k8hng6`); and `m3dd1t`, by which the assistant proposes in this dimension, names people, roles and lines alone. *Cost:* a match that shows only in a document's own words, and in none of the fields compared, is found by a member who reads it. The kind stays declared, and nobody can ask for it. For Arch to fold at `m3dd1t`.

**Asked of the canon, not folded here:** `71c24g` Power gains the acts "Ask what a document says of these acts" and "Take up, change or set aside what is proposed". It must show what is proposed apart from what is stated, and never that one was left out, nor how many there are beyond what the reader may see: whoever ran the assistant is told how many of its proposals they can see, as of every other run.

**`nn913fa1k` stays open** for the other kinds. The comment over `UNASKED` now says that nobody can ask for them.

**Seen and run.** `pnpm check` of the five packages that change in code passes. The page was looked at in Chromium at 1280 and 390 pixels, over made-up answers and not over the running program: asking, changing a proposal and taking it up, setting one aside, and what was asked. Tab, Space and Enter reached every button and field but one, the line to search by, which the script put the focus in; what is chosen in a list that opens was set by the script too. No page threw or was wider than the screen. No real AI was called.

**Old cases and new ones in one file:** `ui/subjects/test/subjects.test.ts`, `app/plane/test/tools.test.ts` and `sight.cases.ts` of `substrate/office-acts` each got their case beside the old ones, since it stands on what that file already sets up (`powerWith`, `tool`, the two proposals of the case in `sight.cases.ts`). The cases of asking have their own file.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
