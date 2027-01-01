# Findings, story 6 (copy s6, main at c8aa3b89c5; wide, as ann unless said)

## 6-1. Calculation. Without an AI, "Ask how to work it out" promises work in one's own queue, and is refused over a switch that isn't there. Weight 3
- Get there: a copy with no AI (`s6 up`) > Calculation of Pier 7's rent (/app/calculation/CALC-2027-g926c0be3t2v4rur) > Ask how to work it out > "What is worked out" filled in > Ask how to work it out.
- Stands there, above: "What you ask goes to your queue: do it yourself, or start the assistant on it if you have one. You must have switched on the assistant's suggestions in your settings." After: "Refused. You have not switched on the assistant's suggestions. You can switch them on in your settings. Nothing was changed."
- On Settings > Your AI with no account there is no such switch (only "Show this for work in", "Add an account of my own"). So it can't be done at all, while the same kind of button on a question, a plan and an action does go to the queue.
- Should: 3f1ekm, "each thing the assistant would do has a member's own way". Ask it into the queue without the switch, or don't offer it where no AI can be had.
- Code: substrate/analysis-proposals src/asking.ts:119. Picture a6-calc.png. Nothing logged. Made once; the code says so always.

## 6-2. Queue. One request for options of a plan: "Yours" to who asked, "Nobody's yet" to another in the project, at the same moment. Weight 3
- Get there: Ann, Pier 7's plan > Ask for options > Queue, as Ann and as Ben.
- Ann: "You asked for options for this plan. … Yours … Mark it done | Take this on | Pass it on". Ben: "ann asked for options for this plan … Nobody's yet … Take this on".
- Should: one truth for both: it is offered to the project, nobody has taken it (0rc6yv, "addressed to somebody or honestly unassigned"). Ann is told it is hers and then offered to take it on.
- Pictures a4-queue.png. Nothing logged.

## 6-3. Everywhere. The mark "Reasoned" says that one is asked why, and no reason is asked. Weight 3
- Get there: as Fay, AI providers > Test an AI that isn't listed > fill in > "Add this AI · Reasoned": taken at once. "Run the test · Reasoned": its box says "You are asked why, and your reason becomes part of the record." and beneath it asks for the password alone. So too as Cleo at "Connect this account · Reasoned"; and "Switch on · Reasoned" and "Set the limit · Reasoned" are done at once.
- Should: the sentence only where there is a field for it. The record has no reason of any of these.
- Code: ui/shell src/acts.ts draws the mark's sentence by the op's weight, and the field by `asksReason(op, options.reason)`; the two differ where a screen says `reason: "none"`. Sentence: edge/words src/words/marks.ts:19.
- Made five times. Pictures b4-added.png, b7-running.png, c7.png. Nothing logged.

## 6-4. The panel. "Show where it looked" says "Nothing here" of every run, though the run searched and read. Weight 3
- Get there: as Cleo with an account of her own > The assistant > ask anything > What it searched, and where it looked > Show where it looked.
- Stands there, of "What did the board approve for the contract with Dray and Sons?": "Searches and reads: 6. Pages read: 3. Proposals: 0. | Nothing here". Of the question that nothing held answers: "Searches and reads: 1 … | Nothing here". Before the run begins it was said: "Each search it makes in what your team holds is kept in your team's log of searches."
- So it is of all runs: `run_log` answers `items: []` for each of Cleo's five, while stand-in.log has the searches ("lease rent pier", within whole) and the three documents read.
- Should: ej0xnp, "Where nothing is held, it says so, says where it looked, and offers what would find it"; d7c9f2; and the plan's row 4. A member can't learn what was looked for or where, the one thing that shows whether an empty answer means anything.
- Code: app/plane src/tools.ts:381 keeps a search by words out of the log on purpose ("the log keeps none of a run's words"); then the button must say that, and edge/words screens.ts:232 must not promise the contrary.
- Pictures d7-where.png, d9-where.png. Nothing logged. Made on two questions, and asked of five runs.

## 6-5. The panel and Project. A step that the assistant proposes for a project can be taken up nowhere. Weight 2. Adds to ndv3ngsqk (which lists other kinds, not this one)
- Get there: as Cleo > her project "Potholes on Tar Lane" > The assistant > "What should we do next about potholes?".
- Stands there: "What it proposed. Each waits where it is kept, until a member takes it up there or not. | Propose a step | Potholes on Tar Lane | 1". The link leads to the project's page. Neither there nor on Objective ("PROPOSALS TO DECIDE | Nothing waits to be decided."), the glance, What was set aside, Action plans, Queue or Home stands the step ("Ask the clerk for any record of this.").
- Should: w4erjg, "The member accepts or rejects each suggestion". She paid for it and is sent to look for what no page shows; its words stand nowhere, so she can't even read what was proposed.
- Code: `open_step_proposals` is asked with a project by ui/projects src/aside-kinds.ts:336 alone, of those set aside; ui/question asks for a question's. 
- Pictures e1-step.png, e2-project.png, e3-queue.png. Nothing logged. Made once; looked for on seven pages.

## 6-6. The panel. An AI that refuses to answer is told as one whose answer couldn't be read. Weight 3
- Get there: `echo refused > …/copies/s6/stand-in` > as Cleo, Home > The assistant > "How many potholes were repaired in time?". The stand-in answers with `finish_reason: "content_filter"` and no words (stand-in.log, 04:40:40).
- Stands there: "Its AI's answers couldn't be read | It ended without giving an answer." No way on is offered; the queue's words for it are "Try again, or choose another AI", and the same AI will refuse the same again.
- Should: that the AI declined, and what else there is (plan: "each told as what it was"; 4bcd76, "meets a refusal by offering the next route").
- Code: fleet/agent src/adapters/chat.ts:182 reads it as "refused"; slice/assistant src/composed.ts:179 `UNREADABLE` makes one of the two. Made once. Nothing logged. In f4-broken.png (Earlier here).
