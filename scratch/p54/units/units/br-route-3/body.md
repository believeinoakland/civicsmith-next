**What was asked for stands on the page where it was asked, beside its button; and the assistant can be started again** (part 3 of `docs/engineering/slices/contracts/asked-work.md`; harvest items 1219 and 1206; follows 1239 and 1238)

A member who asks for work sees it beside the button that asked: what, by whom and when, who has it as far as they may know, and what they can do: take it, let it go, pass it on, mark it done, start the assistant on it, remove its words for good. So does each teammate who is told of it. A request that concerns no project is now met by others, on the page of what it is about, which part 4 left for this part.

**Built**
- `ui/shell`: one view, `askedHere`, with what it reads (`askAsked`) and remembers; and `openAssistant`, a button that opens the panel, on the page of the question or project if need be.
- `ui/question` (beside its three buttons, and a heading for whatever else names the question), `ui/matter` (the comparison, and a determination), `ui/subjects` (a calculation, a table, and where one is begun), `ui/settings` (a policy, for the team or a project), `ui/document` (a document; and two in tension, beside the button that asks how they may differ, and by itself once they are decided).
- `ui/feed`: `asked_of_thing` answers the requests that name a thing, and what the caller may do about each, by the same judgment as the queue (`mayOf`). `start_assistant_on` begins another run once the last has ended, however it did; `asked_run_ended` is gone. `AssistsReader` is given the request whole.
- `expunge_asked_words` names whoever's run holds a copy only where that member and the caller are in a project the request concerns together. On `main` it named every one, a member of a project hidden from the caller too. That another's work may hold a copy is now said at every removal, so that it tells of nobody.
- The dock: the assistant's panel, opened while a wizard's guide stands there, now stands before the guide, which is there again once it is closed or at its next word. Until now it opened behind it, by the masthead's button too.
- `ui/home`: a wait of the assistant's, and a request it waits with, open the panel (`n2rth6sey`).
- `edge/words`: the new sentences; those of an ended run no longer say to mark it done and ask anew.

**Decisions, all technical**
1. A request is met on the page of each thing it names, not only of the first: a comparison names an event, an office, a project and rules, and a table is no page of its own in the queue. Nobody is told of more requests by it, since who is told is judged as before.
2. The act that removes what was asked says there which runs hold a copy: the asker's own, removed in the same place on a ground and a reason, and others' by name where they may be named; that there may be more is said to everybody alike.
3. Whoever has the request may start the assistant again; what the last run proposed stands and is told until then. If the assistant refuses, all is as it was.
4. Where a calculation is begun, the page is of nothing yet: the request stands there while the member stays, and in their queue and on its own page after.
5. A run over a question kept to several projects is worked on over one of them. "Open the assistant" then leads to the question, where another device than the one it was started on may not list it.
6. The view stays in `ui/shell`, whose contract is at 98,690 of 100,000 bytes: it is made of the kit, every screen uses it, and only types come from `ui/feed` and `slice/assistant`. The next part that needs room there moves `askedHere` and `askAsked` into a package above it; `openAssistant` belongs to the shell.

**Not here:** `ui/case` (`port/owed/br-route.md` says what it needs), and the nine asking ops with no button.

**Tests:** one that walks each state of §6 that has words (`ui/shell`); the starting again in `ui/feed` and through the program; who is named of a removal's copies (`ui/feed`); the assistant's panel before the guide's (`ui/shell`, in a browser, run by `ci` alone). No call to an AI was made.

Closes on merging: `n2rth6sey` (ui/home).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
