**A member starts the assistant on work that stands in their queue** (item to be numbered; closes `np97jx0rb`)

Part 2 of `docs/engineering/slices/contracts/asked-work.md`. A request in a member's queue now has "Start the assistant on it", where the assistant could take it: it does that kind of work, and an AI account serves this member. The press opens a run that spends nothing until the member accepts what it would take. Where there is no assistant nothing offers it, and all else works as before.

**What the member reads**
- It waits for their yes, or for something else of theirs: the request stays in the queue and says so. The assistant's own item about that wait is left out, so one thing to do stands there once.
- It works: the request is in no list and no count, for there is nothing to do.
- It has ended: the request is back, with how many proposals the member can see, or that there is none, or that it was stopped, came to a limit, couldn't go on, or ended for its time or a fault. Each says what to do next: decide or do it oneself, mark it done, and ask anew to have the assistant look again. It stays until the member marks it done.

**Built**
- `ui/feed`: `startAssistantOn`; how a run stands, read of the run at each look; `asked_handed`, a note that a request was given over, which goes with the request; `expungeAskedWords` answers the run that still holds what was asked.
- `app/plane`: `src/asked-runs.ts`.
- `ui/home`, `edge/words`: the act and its words. The buttons that ask say that the assistant can be started on it, but for the three kinds it doesn't take now.
- Mended from part 1: asking how two sides may differ, whether pairs conflict, and for a wizard made from another was always refused `asked_unknown`, for the root didn't name the packages it asks. The start now names any look the root takes whose package it lacks. Every row of the table was read through: each can be answered.

**Decisions, all technical**
1. A run's end never marks a request done. That stands since part 1.
2. While the run waits for its member, `ui/feed` leaves the assistant's own item `run_waits` out of their feed and count, and the request says it: that one tells what was asked, and of what. Where the request isn't in their queue (marked done, out of sight), or says something else (its project was closed), `run_waits` stands as before.
3. A wait that ends by itself (a limit's day, a capture, a provider nobody waits for) counts as work.
4. Proposals are counted as "that you can see", not as things to decide: what became of each is its own package's to say.
5. A request has one run, as `assistantRoute` has it. To have the assistant look anew, the member marks it done and asks again; the item and the refusal say so. A member who left what it would take unanswered until its time was over is told the same.
6. Why something can't be done any more goes before how the run stands.
7. A refusal of the assistant's is passed on in its own code, and the request is as it was.

**Texts for the canon, to fold with this merge**
- `epwtsj`, added to part 1's text: "It hands a request to the assistant when its member says so."
- `6mjkke`, acts: "Start the assistant on work asked for". It must show: "Of work the assistant has: that it waits for the member's yes, or has ended, and what it proposed."
- `72p2gr`, as item 1190 folded it, stands: nothing in it changes with this part.

No call to an AI was made; the tests play the worker.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
