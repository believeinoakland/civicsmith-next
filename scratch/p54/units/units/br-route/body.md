**Work that a member asks for is kept, and stands in the queue of the member who asked** (item 1189)

Every button that asks for work was refused with `route_absent`, for nothing registered the member's route of `kernel/work`. `ui/feed`, which keeps the queue, now is that route. A request stands as a to-do of whoever asked, leads to the page of what it is about, says what was asked in the member's own words, and is theirs to mark done and to bring back for 14 days. No AI is needed for any of it, and none is asked.

The paper is `docs/engineering/slices/contracts/asked-work.md`, read a second time and mended (its §13 says what changed). This is its part 1. Bob answered `qvs1ad53m` on 29 December 2026, "As recommended.": the project's joined members are to see a request, and the first who takes it has it. That is part 4, not built here; until then nobody but the asker is told, and the words say so.

**Built**
- `ui/feed`: `memberRoute`; the item `workAsked`; `expungeAskedWords`; two consumers, by which a request goes with a document expunged or a thing purged that it names.
- `app/plane`: `src/asked.ts`, a row for each kind of work asked for: what it names, whether the call sees all of that, and whether it can still be done. A kind of work with no row stops the start.
- `edge/words`: a sentence for each kind; the 13 acts that promised "Members see your request among the work to be done", "Ask others to read it", and every sentence that offered to start the assistant on a request now say what is so: it goes to your queue, for you to do.
- `ui/home`: one line, so that the words are shown as the member's.

**A blind reading** by somebody new mended: a case asked responses for leads to its docket, and a draft is named and led to; a request that names a payment, a table or a calculation goes with the document behind it, which it did not; the words of a request can be expunged however long ago it was marked done; three sentences.

**Decisions, all technical**
1. A request is a to-do that names no act of its own, so marking done, bringing back and "recently resolved" are the ones that stand. There is no act of taking back until teammates can see one (part 4).
2. A run's end never marks one done, nor does the last proposal's being decided. The member does.
3. One thing named that the member may not see hides the whole request, uncounted.
4. Nothing goes for its age. What names something purged is told to nobody from that commit on, and its words go at the consumer's next run; while a litigation hold stands, that waits. What names an expunged document, or something read from one that stands as a table, a payment or a calculation, goes on the same ground, by the same member, and leaves a tombstone.
5. The same asked twice, while the first is open, is refused (`asked_already`).

**Texts for the canon, to fold with this merge**
- `y3drm9`, in place of "the interface registers the member route and is always present": "The member route is `ui/feed`'s and is always present: it keeps each request with whose it is."
- `epwtsj`, added: "It keeps the work that members ask for through `kernel/work`, and is the member route."
- New, a rule under `k45v2e`: *Work a member asks for stands in their queue until they mark it done.* "A member does it on the page of what it is about. That a run of the assistant has ended doesn't end it. Who may no longer see something it names is told nothing of it. It is gone for good once something it names is." Why: "Work asked for and kept nowhere is lost, and a machine's having finished isn't a member's having decided."
- `6mjkke`, it must show: "Work the member asked for: what, of what and when; and why, where it can't be done any more."

**Not closed:** the flaw `np97jx0rb` asks also that a member can hand a request to the assistant. That is part 2, which closes it.

**For Port B:** once both are on `main`, `PLAN_WORK` needs its row in `packages/app/plane/src/asked.ts`, or the program doesn't start. Its sentence stands already.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
