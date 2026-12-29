**Work asked for in a project is shared with its members, and the first who takes it has it** (item to be numbered; builds Bob's item 1190)

Part 4 of `docs/engineering/slices/contracts/asked-work.md`. A member who asks for work has it in their queue, as before. If it concerns a project, the other members who have joined that project see it too, as a Status item: "Rosa asked what might explain this", with "Take this on". The first who presses has it as a to-do, and it leaves every other list, the asker's too. They do it and mark it done, let it go, or pass it on to another member of the project. "Recently resolved" tells the asker who did it.

**Who is never reached**
- Nobody who may not see every thing the request names, judged by that member's own sight, at each look and act.
- Nobody besides the asker, for a search of the public registers, help with a calculation, and options for a plan that began as a reply was recorded.
- A request that concerns no project stays in the asker's queue alone. It is told to others only by `askedOfThing`, for the page of what it is about, and can't be taken there. No page draws that yet: that is part 3.

**Built**
- `ui/feed`: `takeAsked`, `letGoAsked`, `forwardAsked`, `askedOfThing`; the Status item `workToTake`; `asked_line`, each time one changed hands; `src/asked-whose.ts`, the one place that says who has a request and who is told of it.
- `app/plane`: which projects a request concerns (`sharedWith`), and whether a member who isn't calling may see all it names (`mayBeAskedReader`).
- `ui/home`, `edge/words`: the three acts, the Status item, a sentence for each kind of what another member asked. The buttons that ask say that the project's members see it and may take it, but for those that stay with the asker or concern no project.
- `intake/interpretation`: `openReadingProposals` gives a request's id back to a call that asks by it. Till now it was given to the asker alone, so whoever took their work wasn't told that a proposal answers it. No other package that receives such work hides it: each was read.

**Whose act it is once another has it** (by `72p2gr`, `8q441g` and `9vk4q9`)
- Marking it done, bringing it back, starting the assistant on it, passing it on, letting it go: whoever has it.
- Removing its words for good: the asker alone, whoever has it, for the words are theirs. If another member gave it to the assistant, that member's run holds a copy, which only they can remove. The act names them (`others`).

**Decisions, all technical**
1. Until somebody takes it the asker has it, as `6mjkke` says; the paper had it as nobody's. If whoever took it lets it go, leaves the team or may no longer see all it names, it is the asker's again and the others may take it. Where the asker has left, the others may still take it.
2. The asker can press "Take this on" too, which keeps the others from it. Starting the assistant on it does the same, and is undone if the assistant refuses.
3. While the assistant has it, at work or waiting, it can't be let go or passed on: a run is told to its own member alone. Once that has ended it can. The next holder may then start the assistant for themself, on their own account. So a request has one run for each member who had it, and no longer one in all.
4. A question's projects are those that draw on it or that it is limited to. A hidden project that the asker never joined isn't counted: that one of its members took the request would tell the asker of it (`yw3b6b`). For the same reason whoever has a request is named only to those who share one of its projects with them; others read that somebody has it.
5. Passing on takes no note. A note would be one more member's words to remove.
6. There is no "take back" for an asker whose request another has taken. The two settle it.
7. Something that can't be done now isn't offered to the others.
8. A member who isn't calling is judged by `awayCredentials` of `kernel/credentials`, whose text now names this use. It only reads.

**Texts for the canon, to fold with this merge**
- `72p2gr`: take out "Not built yet: as built first, a request goes to the asker alone."
- `8q441g`: take out "Not built yet: another member's taking it."; add: "If that member lets it go, leaves the team or may no longer see all it names, it is the asker's again. What it asks is the asker's own: they alone remove its words for good."
- `6mjkke`: take out "Taking it, and showing it to others than the asker, are not built yet."; acts, added: "Let go of work taken; Pass on work asked for."

Closes on merging: `nn2nkpx03` (ui/home), `nzd8hetrz` and `nn28r0xcz` (ui/feed), `ng1e526n1` (app/plane), `nnb0t148a` (intake/interpretation).

No call to an AI was made.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_012hdw2U9quhnYXN5Hy7uDbu
