# The place of an AI's open flag, told without its kind (item 1434, Arch's point 4; Port B #35, 2 January 2027)

**What it is.** An AI flags a place on a paper to be covered. Its run had read something that a teammate who covers the paper may not see. Until now S told that teammate nothing. Now they are told the place, with one line that is the same for every such place: "Look at this place again before it goes out." No kind, no reason, no run.

**To whom.** A member in their own session who sees the paper and may cover it (contribute), from whom something is kept that the run had read, and who sees what the run was over. To nobody else: a run over a project or a question that they don't see, a run of which nothing is known, and a member who can't cover stay as they were.

| The reader | A flag by a member | An AI's, all of it seen | An AI's, something gone | An AI's, something kept | An AI's, over what they don't see |
|---|---|---|---|---|---|
| a member who may cover | place, kind, reason | place, kind, reason | place, kind, no reason | **place and the line** (was: nothing) | nothing |
| a member who may not cover | the same | the same | the same | nothing | nothing |
| a machine's run | no list at all; `flagged` counts what is new, as before | | | | |
| the list of limited papers (`tells`) | "reasons" | "reasons" | "reasons" | not "reasons" | not "reasons" |

- **Each place once.** Where a flag there is told with its kind, that one stands and the line doesn't.
- **Passing it over** ends nothing of what they weren't told: whoever may see it goes on seeing it. That this member looked is kept, for them alone, and the line doesn't come back to them at that place, whichever run flags it again. A flag that they may see all of is still told to them there. It bars no machine, so no run learns of it. Another teammate from whom it is kept still gets the line.
- **Passing over a flag whose kind they were shown** ends the flags of that kind there. What is left of other kinds and kept from them counts as looked at too, or the line would come up at once in its stead and tell that there was more.
- **Covering it** ends every flag at that place, as before. They pick the kind and write why themselves.
- **Counts and numbers.** `passed` counts it, since they were told of it. Its number is the flag's own; numbers have gaps already.
- **A member's own flag** there stands as before (`flagRun` is stopped by no AI's flag of another run).

**How it is kept.** One row more in the table of flags, with a state of its own (`looked_at`), the place, and who looked. No column, no table. Who sees what a run is over is asked of the assistant by one more question that `RunReads` may answer (`overSeen`), and where nobody answers nothing is told.

**What it gives away, and can't but.** Whoever reads the line learns that an AI flagged this place, and can work out from the missing kind that it rests on something kept from them. They don't learn which of the ten kinds it is, nor from which project. Where the place is a name, they may guess that the name matters somewhere. To say the line of all an AI's flags would hide that, and take the kind from everybody who may see it: turned down.

**Why not the kind where it gives nothing away.** Whether it does would have to be judged for each flag by what it rests on; and then a missing kind would itself mean "source".
