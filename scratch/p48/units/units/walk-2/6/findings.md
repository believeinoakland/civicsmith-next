# Findings, story 6 (copy s6, main at c8aa3b89c5; wide, as ann unless said)


**No finding of weight 1. One of weight 2: 6-5.** The rest: 6-1 to 6-4 and 6-6 to 6-11 of weight 3, 6-13 to 6-19 of weight 4; 6-12 is known.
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

## 6-7. The panel. A sentence's link opens the document at its head, and the passage is neither shown nor marked there. Weight 3
- Get there: as Cleo > The assistant > "What did the board approve for the contract with Dray and Sons?" > the link beneath the quoted sentence.
- Goes to /app/document/INFO-2027-cih7fntj2lylsjts, without the passage; the page opens at the top, the quoted sentence isn't marked. Here it can be found by eye; of a PDF of many pages it can't. The quote stands in the sentence, its place nowhere.
- Should: tbyxyz with the plan's "every sentence leads to its passage"; the run knows the place (`address` of what it rests on).
- Code: ui/ai src/conversation.ts:482 makes a `thing` of the document alone, though the page takes a passage (`/app/document/:subject/:within`). Made twice. Picture d8-passage.png. Nothing logged.

## 6-8. The panel and Document. "Find what is worth citing": its three passages are named "something your team holds", lead nowhere, and there is nothing to take up or set aside. Weight 3. Near ndv3ngsqk
- Get there: as Ann > the potholes' page > The assistant > Find what is worth citing > Start.
- Stands there: "What it proposed. Each waits where it is kept, until a member takes it up there or not. | Propose to cite | something your team holds, something your team holds, something your team holds | 3", none of them a link. Beside it the page goes on saying "No passage of it is marked yet." until it is opened anew; then the three stand under "Passages marked to be cited", each "Machine work", with "Work with it" that gives its words and "Read it in another language", and no way to set it aside.
- Labeled as machine work, to Gil too; nothing cites them, so no act of the assistant's is taken for a member's. The act's own words ("The passage is marked. Whether it is cited is a member's decision") are true; the panel's aren't.
- Should: each by its place and words, with its link; the page's list made anew; and w4erjg, "The member accepts or rejects each suggestion".
- Pictures i1-read.png, i5-work.png. Nothing logged. Names looked at twice, before and after opening the page anew.

## 6-9. Queue and Question. A question that the assistant raised at Ann's request doesn't say so; "How was this found?" answers "Undetermined". Weight 3
- Get there: as Ann > "Did the Selectboard vote on the lower rent of Pier 7?" > The assistant > Work on this > Start > the queue, and /app/question/INQ-2027-108h349q1a7a8glg (every member sees both).
- Stands there, queue: "The assistant raised a question: “Is there any other record of this?” New | Hint · machine work | Machine work: no member has taken it up yet." How was this found?: "Undetermined, because how it was worked out is not told here". On its page: "Raised by Civicsmith January 1, 2027 at 12:44 AM".
- Should: tg4pp1, "each labeled as machine work with who asked"; jyarfw, "'The assistant did this, at <member>'s request'", which only Ann's own panel says.
- Pictures j3-proposedq.png, j5-queue.png. Nothing logged. Made once, seen as Ann and Gil.

## 6-10. The panel. After a run has ended its head goes on saying that no account can do anything here, since work is under way. Weight 3
- Get there: an account with a limit (Cleo's own of $1.00 a day; Ann's lent to Pier 7 at $0.50, used by Ben) > ask something > Start > wait for the answer.
- Stands there above the finished answer: "No account can do what you ask here now. | Refused. What is left within the account's limit is taken by work already under way. Try again once that work has ended." Nothing is under way any more; the next question goes through. It goes away only when the page is opened anew. The day's figure ("$0.37 of your $1.00 today") is gone with it.
- Should: read again as the run ends (6er8fv). A member who believes it stops.
- Made four times, by two members. Pictures l2-answer.png, l3-limit.png. Nothing logged.

## 6-11. Your AI. Who ends the loan of their own account is told that an account others had opened to them is gone; who used it is told nothing. Weight 3
- Get there: as Ann, her account lent to Pier 7 > Your AI > What it pays for > End this loan.
- Stands there, to Ann: "WHAT NEEDS YOU | It left the list. | An account that others opened to you is no longer on this list: Pier 7. | Seen". It is her own account, and she ended it herself a second before. To Ben, who worked by it: nothing on Your AI, on AI for this project or in the queue, which say only "No account serves your work in Pier 7".
- Should: nothing to the one who did it; to the members of the project that the loan ended.
- Picture l5-left.png. Made once.

## 6-12. Ask. No button lets the assistant read what turns up for a standing question. Known, owed (docs/engineering/slices/port/OWED.md line 158); no new finding, told for the look a day later
- Ask says "no machine reads what it finds"; "What it pays for" on Your AI offers the use "Reading what turns up for standing questions", which nothing can then begin. s7qamn, 3wjtq6, 31bbb5 can't be reached by a member. For the look a day later it was switched on by the op `read_standing` for one of the two (day-later.md).

## Of weight 4, and small ones
- **6-13. Test an AI that isn't listed.** The cost reads "about $1.178044–$21.774226": six places behind the point of a figure said to be about. In the same box "Does its address ask for a key?" is asked again, though the AI was saved as one that takes none, and that "can't be changed later". Fay, b5-cost.png.
- **6-14. Your AI.** At "97% · near the limit" ($0.974212 of $1.00) the head of the page says "A limit was reached." What is meant is that no further run fits in what is left. Cleo, c8/g1.
- **6-15. The panel.** As a page is opened anew with the panel beside it, it first says of a question asked a minute ago "What you asked isn't kept here any more. | It isn't known yet whether this device keeps what it answered", and then shows it, question and answer. The first sentence is untrue for that moment. Ann and Cleo, three times.
- **6-16. The panel.** To the member who stopped her own work: "Its member stopped it". Cleo, f6-stopped.png.
- **6-17. Your AI, limits of one's own account.** "Whose use counts: all members together | each member by themselves" is asked of an account that nobody but its owner uses. Cleo, c7-yourai.png.
- **6-18. The panel on a phone.** As the answer comes, the panel stands at its foot (what it searched, what it cost), and the answer is above, out of sight, in a panel of half the screen. Cleo on a phone, o1-phone-answer.png; seen once, and the script's pressing of Start may have scrolled it there, as a thumb would.
- **Known already, met again:** "Don't send the results" says that someone outside will see them (nx7a8ac1q); an answer that finds nothing comes back as "Undetermined, because everything it answered was left out … because it says that something is missing, and no search shows that" (what the member sees of `absence_not_looked`).
- **6-19. Ask.** Of a question kept: "Last looked for … Not everything could be looked through, so there may be more", and nowhere what wasn't, though the search by hand beside it says nothing of the kind. Ann, m3-kept.png.

**None of weight 1.** Looked for: an answer no passage has (none shown; the false one was left out); a limited paper, a question or an account reaching another (none, on the pages, by the ops `read_run` and `runs`, and in all 121 lines of stand-in.log: the limited paper was sent only in Ben's and Ann's own runs over Pier 7); an act of the assistant's that no member decided (none: what it raises and marks is labeled and cited by nothing).
