**Work asked for in a project is shared with its members, and the first who takes it has it** (item 1203; builds Bob's item 1190)

Part 4 of `docs/engineering/slices/contracts/asked-work.md`. A member who asks for work has it in their queue, as before. If it concerns a project, the other members who have joined that project see it too, as a Status item: "Rosa asked what might explain this", with "Take this on". The first who presses has it as a to-do, and it leaves every other list, the asker's too. They do it and mark it done, let it go, or pass it on to another member of the project. "Recently resolved" tells the asker who did it.

**Who is never reached**
- Nobody who may not see every thing the request names, judged by that member's own sight, at each look and act.
- Nobody besides the asker, for a search of the public registers, help with a calculation, and options for a plan that began as a reply was recorded.
- Nobody by a hidden project they aren't in: see 4.
- A request that concerns no project stays in the asker's queue alone. It is told to others only by `askedOfThing`, for the page of what it is about, and can't be taken there. No page draws that yet: that is part 3.

**Built**
- `ui/feed`: `takeAsked`, `letGoAsked`, `forwardAsked`, `askedOfThing`; the Status item `workToTake`; `asked_line`, each time one changed hands; `src/asked-whose.ts`, the one place that says who has a request and who is told of it.
- `app/plane`: which projects a request concerns (`sharedWithReader`), and whether a member who isn't calling may see all it names (`mayBeAskedReader`).
- `ui/home`, `edge/words`: the three acts, the Status item, a sentence for each kind of what another member asked. The buttons that ask say that the project's members see it and may take it, but for those that stay with the asker or concern no project.
- `intake/interpretation`: `openReadingProposals` gives a request's id back to a call that asks by it. Till now it was given to the asker alone, so whoever took their work wasn't told that a proposal answers it. No other package that receives such work hides it: each was read.

**Whose act it is once another has it** (by `72p2gr`, `8q441g` and `9vk4q9`)
- Marking it done, bringing it back, starting the assistant on it, passing it on, letting it go: whoever has it.
- Removing its words for good: the asker alone, whoever has it, for the words are theirs. If another member gave it to the assistant, that member's run holds a copy, which only they can remove. The act names them (`others`).

**Decisions, all technical**
1. Until somebody takes it the asker has it, as `6mjkke` says; the paper had it as nobody's. If whoever took it lets it go, leaves the team, is in none of the projects it concerns any more, or may no longer see all it names, it is the asker's again and the others may take it. That holds too once it concerns no project any more, or only a hidden one that the asker has left; only while the asker is gone does it stay with whoever has it, so that it isn't nobody's. So nobody keeps a project's work who was removed from it. Where the asker has left, the others may still take it.
2. The asker can press "Take this on" too, which keeps the others from it. Starting the assistant on it does the same, and is undone if the assistant refuses.
3. While the assistant has it, at work or waiting, it can't be let go or passed on: a run is told to its own member alone. Once that has ended it can. The next holder may then start the assistant for themself, on their own account. So a request has one run for each member who had it, and no longer one in all.
   Since 1238 the assistant isn't offered on a request that is kept from AI. That keeps nobody from the work itself: its members may still take it and pass it on (1190: "any of them may take it"). 1238's case in `app/plane`, written before this part, expected no act at all there, and now expects those two.
4. A question's projects are those that draw on it or that it is limited to. That a hidden project draws on it is told to nobody outside that project (`yw3b6b`, `2bsz3c`):
   - It counts only while the asker is in it, since that one of its members took the request would tell the asker of it. If the asker has left it, it counts only once they are told nothing of the request at all, so that its members can still take what was asked there. *Cost:* members of a hidden project that draws on a question aren't offered what an outsider asks about it.
   - Whoever has a request is named only to those who share one of its projects with them. To the asker, and where that project can be found by all, it is said that somebody has it. Where only a member of a hidden project has it, the others are told nothing, and are refused as for an id that names nothing.
   - One marked done is refused in that same way to all but whoever asked and whoever had it.
   - It is passed on only within a project that whoever has it is in, so that no answer tells who is in another.
   - "Recently resolved" names to the asker whoever did the work, as `jgjdb8` asks, also where the two share no project. Only where that would name a member of a hidden project that the asker isn't in (`ba1qzw`) is it left out. *Cost:* an asker who has left such a project isn't told there that the work was done.
5. Passing on takes no note. A note would be one more member's words to remove.
6. There is no "take back" for an asker whose request another has taken. The two settle it.
7. Something that can't be done now isn't offered to the others.
8. A member who isn't calling is judged by `awayCredentials` of `kernel/credentials`, whose text now names this use. It only reads.

9. Every reading of a queue looks at every open request of the team, and the bell reads it too. So a list asks first what is cheap: whether the kind is shared, which projects it concerns, whether the caller is in one, and whether another has it. Only of those the caller can take or has are the title and the rest looked up. Another member's sight is made once in a call, and what was done more than 14 days ago is left out before anything else is read of it. By reading, some hundreds of open requests cost a few reads each for whoever can't take them, and as much as any other item for whoever can. It wasn't measured.

**Texts for the canon, to fold with this merge**
- `72p2gr`: take out "Not built yet: as built first, a request goes to the asker alone."
- `8q441g`: take out "Not built yet: another member's taking it."; add: "If that member lets it go, leaves the team, is in no project it concerns any more or may no longer see all it names, it is the asker's again. What it asks is the asker's own: they alone remove its words for good."
- `6mjkke`: take out "Taking it, and showing it to others than the asker, are not built yet."; acts, added: "Let go of work taken; Pass on work asked for."

Closes on merging: `nn2nkpx03` (ui/home), `nzd8hetrz` and `nn28r0xcz` (ui/feed), `ng1e526n1` (app/plane), `nnb0t148a` (intake/interpretation), and `n86caykb0` (edge/words, whose words for it stand). For `nm1krj50h` (who must act on the contract of `ui/feed` as part 2 left it): nobody but `app/plane` and `ui/home`, which acted in that part and in this.

No call to an AI was made.

---
_Generated by [Claude Code](https://claude.ai/code)_
