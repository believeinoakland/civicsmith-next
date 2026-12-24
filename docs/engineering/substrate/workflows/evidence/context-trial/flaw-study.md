# Why one flaw of `slice/docket` kept coming back

Final, 24 December 2026. Read only: I ran no test and no probe. "By reading" marks what I conclude from the lines alone.

## In short

- The flaw is one question: **by which arrival did this response come, and did whoever gave that arrival withdraw it?** Sixteen commits in some nine hours answered it. The newest mend has been read only by its writer.
- **Bob's suspicion is half right.** Fixes did undo fixes, and three commits broke *other* promises, twice the one that keeps a home address out of public. But the workers hadn't read too little: those whose reading we have read the contract widely. What nobody held was *everything that can be true of an arrival*.
- **Did they know what they undid?** Mostly yes, for the round just before; for anything older, no. They weren't told, and none looked.
- **A finding I hadn't expected: four of these faults were written down by their own authors before any checker found them,** as a "tradeoff" or as "left open". The checkers were told not to read those notes.

## What was seen

Commits and diffs, contracts, checkers' reports, `units.js`, pull request 407, parts of the sessions' events; and the answers of three workers (Ports #10, #11, #12) who read the transcripts of the workers concerned and quoted them. Not to be had: any worker's thinking (the blocks are kept empty), and nearly all wrote no free text. "Nothing said" means nothing in commands, code, comments or reports. I didn't read Port #11's events 06:44-10:54 or Port #12's 11:15-13:29 myself.

## The rounds

| # | UTC, commit | Rule written | What it left or broke | Found by |
|---|---|---|---|---|
| 0 | 05:29 e51937ac | none; the builder hands on the gap: a recorded withdrawal goes unnoticed | open | a mender |
| 1 | 05:38 90ef57ce | "whether **a giver** of the document has withdrawn"; `none` if any arrival is no one's | wrong person; old withdrawal ends a new letter; a web fetch lifts the hold; later sending; expunged | second check (9 of 13 findings) |
| 2 | 06:12 6c281f52 | asked of one arrival; `cameWith` **guesses** which | arrival of an item not counted as taken; pulled ones put last | third check R1-1, R1-2 |
| 3 | 06:27 923b092d | both mended | the guess stays, as a "known limit" | divided (496) |
| 4 | 07:48 a4022cb8 | one holder, `FILING.came`; asked where several fit; "**the only one there is**" taken unasked; `null` where nobody is stated to have given it | both exceptions | docket 3 H1-1, H2-1, H2c-1 |
| 5 | 08:20 62088b6d | an unknown day "may fit any" | in a copy put back every old withdrawal counts | docket 2 H1-2 |
| 6 | 09:31 1aca9ddc | mended; bytes somebody sent are theirs though the team made the same | opens the matter of copies | later checks |
| 7 | 09:59 0c78bbac | a sole arrival is judged too; one stated no one's is kept | an unknown day is taken for the one; fetched ones not asked for their day | next check, 3 serious here |
| 8 | 10:26 cbc4fd75 | an unknown day is **never** taken (reverses 5 and 7) | | |
| 9 | 10:45 c7202fe2 | `ARRIVAL_TABLE`, one test walks it | the original of a redacted copy; an inner archive expunged | next check, 2 serious |
| 10 | 10:59 02d51dea | what the original came by is never a response's | a file cut from a covered archive | known at once |
| 11 | 11:30 466f063f | such a file is the team's copy (`isTeamsCopy`) | statements and reactions refused; `covered` believed | next check, 4 |
| 12 | 11:50 6e11ac40 | not where it came whole in any way | once the archive is expunged | its writer, "still open" |
| 13 | 13:11 1e9f43f8 | stays the team's once expunged | true files refused; bar on a home address lifted | next check, 3 |
| 14 | 13:27 f26f744a | any archive that held the bytes may be the original | the original's arrival named wrongly | its writer, then the check, 3 |
| 15 | 14:28 89e73a3e | what can't be told is the original's; `covered` never believed of a cut file | a true original's arrival dropped | next check, 1 |
| 16 | 14:52 b7a0c4d6 | `ARRIVAL_TABLE.stood`, `cutFrom` written anew | **unread** | |

The list I was given lacked H2-3 to H2-5, docket 1 H1-5, docket 2 H1-1 and rounds 8 to 16. **Today:** by reading, the neighbor's withdrawal no longer ends the subject's response on `claude/p11-docket`. 407 is unmerged and all work on it stopped at 14:54.

## Question 1: did those who undid a fix know of it?

| Undone or lost | Told? | Could it see? | What it wrote |
|---|---|---|---|
| Round 2 loses what round 1 did right (a knocker's own withdrawal) | the findings, not this | yes, the code was before it | "What came through the inbox is filed as its item, as a rule." No word of a knock in the docket. Rule 12 (likes) had been read; the report names likes, not this one |
| Round 4 loses a giver corrected later | told to carry the old code but to write the arrival anew | **yes, and it opened it:** `cameWith`, `givenArrivals`, the tests (07:35-07:43), and "a later statement governs" | nothing |
| Round 8 reverses 5 and 7 | the finding said "brought in by this mend" | yes | the new rule and its reason; not that it reverses one |
| Round 12 cuts back 11 | **yes:** "SERIOUS (brought in by 466f063f)" and its whole account | yes | "no longer the team's copy because a redacted archive holds it too" |
| Round 13 replaces 12's decision | yes | yes | "This replaces the earlier decision that such a gap doesn't count." Of `covered`, only that `isCovered` changed, not what follows |
| Round 14 cuts back 13 | **yes:** "SERIOUS (new in 1e9f43f8)" | yes | "Replaces the earlier decision 4" |
| Round 15 restores the rule on `covered` from before 11 | **no** | yes, in git; it looked back two commits | "it reverses an old expectation". That this had been the rule until 11:30 it never learned |

- **So the swing of rounds 11 to 14 was not ignorance of the last fix.** Each knew it, cured its error, and made the opposite one.
- **Nobody saw the whole swing.** Of the five workers of rounds 11 to 15, none opened the previous diff of `arrival.ts`, where it all happened: they opened a summary, or the diff without that file, and read the file as it stood. None wrote out the cases before the first edit, but for one probe script with the archive held and expunged.
- The fixer's template gives the account and the findings of *one* round. No one is handed the history of a function.

## Question 2: did a fix for this fact break another promise?

**Yes, in three of the sixteen commits:**
1. **1e9f43f8, the clearest.** Its task: a file cut from a redacted archive "is never what somebody sent by that arrival ... by `isTeamsCopy`, the one holder of that fact ... Nothing else is changed". It let `isCovered` rest on `isTeamsCopy` as well. So a file whose redacted archive was gone could be called covered, and **the bar on a home address (`home_to_cover`) was lifted.** The next finding: "In 6e11ac40 `isCovered` was false for a file whose copy was gone, so `home_to_cover` stood." The account names the change and not its effect.
2. **466f063f.** (a) A document that had come whole was taken for the team's copy, so **a statement or a reaction on it was refused**, and what a docket owes couldn't be filed. (b) It widened `covered` to cut files, thinking this a like ("was read as `to_cover`, so the entry was barred for good. Mended"). The contract said the narrower thing. (c) `fileToDocket` and `mayPublish` could go round without end.
3. **90ef57ce, a small one.** The new bar stopped a signed entry, whose signer was then told "Prepare it again and sign it" beside "not to be listed" (second check H2-7, by reading).

**So the thing Bob suspected happened, though it is the smaller part.** By a rough count of the serious faults on this fact, about twenty are the fact itself (wrong arrival taken, or a right one refused), and three or four are another promise broken. And "didn't see the other items" isn't quite the cause: the writer of 90ef57ce had read the docket's whole contract and all four canon entries by 05:30:40. The writer of 1e9f43f8 changed `isCovered` on purpose. What failed is that one function answered two questions with opposite safe sides. For *is this what somebody sent*, doubt should ask the member. For *is this covered*, doubt should bar.

## The four faults their authors had written down

| Written | Words | Found by a checker |
|---|---|---|
| 07:48, a4022cb8, `left.md` | "The only arrival there is, is the one, **even if another filing has it or it is earlier than the day stated** ... Against: a letter filed before its own upload takes a neighbor's." It stood in 407's text too | docket 3 H1-1, some two hours later |
| 08:27, 62088b6d, pull request | "every withdrawal by its giver counts. *Tradeoff:* one made before the sending holds it too" | docket 2 H1-2, 09:22 |
| 11:31, 466f063f, account | "WHAT I COULDN'T CLOSE (**a checker will find it; it can still happen**)" | carried by the next as "still open", mended 13:11 |
| 13:12 and 13:28, 1e9f43f8 and f26f744a | "If somebody sent the redacted archive itself before the team made the same one ... only the arrival may be misnamed" | 14:30, V1, serious |

- The first two are the faults of the second check again. The worker of 07:48 had the design's stricter rule before it ("of those a person gave on the day the response came or since, not another filing's: if one is left, that one"), and its prompt said of the 15 known faults "each must be impossible".
- **The checkers of 08:04 and 09:16 all had "the only one there is" on their screens, and none said a word on it.** Their prompt says to leave the builder's page until the findings are made, and `left.md` unread throughout.
- This is Bob's own point from the other side: rule 8 says that a fault "isn't put off to a list". Calling it a tradeoff did just that.

## The explanations, weighed

- **A, ping-pong: true from round 7 on, and the worst of rounds 11 to 15.** Not two contract items through workers who each saw one, but one fact with two opposite errors. *Against:* rounds 1 to 3 were chiefly new cases.
- **B, only the case described: true, the main cause to round 8.** *Against:* likes were looked for and reported. The search went to neighboring *functions*, not to other *ways of arriving*.
- **C, the contract: true at the start.** On main it excepted responses from withdrawals, and nothing said which arrival counts. Two of the wrong rules were first written *into* it. *Against:* from round 2 the promise was plain, and was broken.
- **D, the fact lies next door: true of the archives.** `intake/capture` can't tell, once an archive is expunged, what the docket needs. The writer of round 13 had read "`false` is no proof of a sending ... answer that it can't be told", and struck out the line asking capture for more. *Against:* nobody was barred; `intake/sources` was changed at need.
- **E, knowledge lost: true of older rounds, false of the last one** (question 1).
- **F, added late without design: the root.** Prompt at 05:30, first edit at 05:34. The task itself, written by Port #10, asked "of which **documents** a giver's withdrawal was recorded", the wrong thing to ask about. The worker had been shown "each arrival has its own giver", wrote "a giver of the document" all the same, and said nothing of it.
- **G, the checking: true.** Each finding is one path and each mend cures that path; known limits were kept from the checkers; the table's test expects what the same table says.
- **`readings-compared.md` (34 old, 12 badly mended, 3 brought in) understates A here.** Docket 3 H2-1/H2c-1 was brought in by the rewriting of round 4, and the count stops before the swing. Of 11 faults classed "b" or "c" in docket and docket-signing, by their reports and diffs, 9 fit B (docket 2 H1-2, H1-4, H1-5; docket 3 H1-1, H1-2; signing 3 H1-2, H1-3, H2-3, H2-5) and 2 fit A (docket 2 H2-3; docket 3 H2-1).

## What would have prevented it, and what would have ended it

1. **A page of the fact, before code.** Every way the bytes can come and all that can change later, taken from the neighbors' own types, field by field; for each case: this arrival, not this one, or *can't be told*, with the promise it serves. A second worker answers the same cases without seeing the first's answers. Where they differ is an open point of design.
2. **At the second finding on one fact, no single mend.** The fixer gets the page and *all* earlier findings and mends of that fact, and answers the whole page again. The test's expectations come from the page.
3. **One function, one question.** Before a function gets a second user, say for both users what doubt should do.
4. **A tradeoff that lets a promise fail is a fault.** Its author mends it or raises it. The checker, once its own findings are in, gets every such note and judges it. This costs almost nothing, needs no trial, and would have shown four of these faults about one to two hours sooner.

A table alone isn't the cure: round 9 made one, without the columns that then failed, though its prompt asked for every case.

## The trial

**What it asks:** does a page made beforehand hold the cases that sixteen rounds found one by one?

**I recommend only the new way, in two steps, the first on paper.** Today's way has been run from this very start: 90ef57ce, and we know what it missed. Running it again would cost as much and tell little more.

**Beforehand, by the coordinating session.** The case list is written from the reports of rounds 1 to 15, about 22 cases: some 13 on whose withdrawal, some 9 on copies and archives. Each has its set-up, the right answer and the promise that says so. Every refusal has its opposite beside it, so that "always ask the member" can't pass. Someone who builds nothing here checks the list. It is then closed: its fingerprint goes to Bob before the start, and nothing in it changes afterward.

**Kept from the builders.** Each works in a copy of the repository holding only the starting commit: no later commits or branches, no GitHub, none of the evidence pages, and none of this study's words. Their commands are searched afterward for any look outside; one such look voids the run. Their prompt says "take every field and value of the neighbors' types". It names no column and no case, because my own list above is hindsight.

| | Step 1, paper | Step 2, code, only if step 1 passes |
|---|---|---|
| Built | the page of the fact | round 1's task by that page, in `slice/docket` and `intake/sources`, with one test that takes its expectations from the page |
| Start | contracts at `4efc64ae`, the commit before 90ef57ce; then, that page being closed, a second part on copies and archives from the contracts at `6e11ac40`, in a fresh copy (these already hold answers to the first part) | `4efc64ae` |
| By | two fresh workers, the second blind to the first's answers; a third settles where they differ, or says "open" | one fresh writer; no checker, no fixer |
| Reads | the contracts of `slice/docket`, `intake/sources` and `intake/capture`, the canon entries cited, `qa60sa6pq` with option 1 as the task has it; no code | the page, the same contracts, the code |
| Scored by | a fourth worker, who alone has the case list: is there a row for the case, and is its answer right? | the same, by running the 13 withdrawal cases as probes |
| **Passes** | at least 20 of 22, and all five serious faults of the second and third checks | at least 12 of 13, and no other promise broken |
| **Fails** | 4 or more missed | 3 or more missed |
| Cost | about 550,000 tokens | about 400,000 |

- **Between the marks** the result is "unclear" and is told so; it isn't run until it passes.
- **To compare:** by the reports, 90ef57ce fails at least 7 of the 13. The scorer can run them on it for little.
- **How I got the cost.** Seen peaks: checker 227,000, fixer 174,000 (Port #12, 14:32-14:52); mending workers 288,000 to 339,000 (docket's builder). Paper workers open no code, so I reckon 200,000, 150,000, 100,000 and 100,000; for step 2 a writer of 250,000 and a scorer of 150,000. These are guesses to within about half. For comparison, the workflow of rounds 2 and 3 alone counted 1.4 million by 06:19, before it ended.
- **What it can't show.** One run is one run. The list holds *known* faults, so it says nothing of those nobody has found. Step 1 shows that the cases can be foreseen, not that code will follow them; step 2 shows that only for the withdrawal. Whoever writes the prompts knows the answers, and could lean toward them unawares; so a session that hasn't read this study should write them. And this fact is one that a page suits: slips, about a fifth of the serious faults, it won't touch.

**Cheaper still, and nearly as good: step 1 alone.** It tests the one doubtful claim, that the cases can be foreseen. If it fails, the idea is dead for 550,000 tokens. If it passes, the page isn't wasted: brought up to date, it is what `arrival.ts` needs before anybody mends it a seventeenth time. I'd ask Bob for step 1 only, and for step 2 when its result is in.
