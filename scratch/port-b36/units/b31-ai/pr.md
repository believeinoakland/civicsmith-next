# What an AI is told and what is believed of it, and a question answered by the papers' own sentences (items 1406 and 1407)

Two pieces of work on the assistant, which land together, on top of item 1398.

- **What an AI is told, and what is believed of it (1406).** An AI is given again only what it may still have. That nothing was found may be said in one closed form alone. What is sent back to an AI says what to put right. An AI that declined is told as that.
- **A question answered from the record (1407, with 1412).** The program searches, an AI only names sentences, and the member gets the papers' own sentences, with how far they answer and what was read and what wasn't. **No team gets this yet.** It runs only where `jobs` is handed in at `startAssistant`, which Civicsmith's own tests do and the product doesn't (`JOBS_OFFERED` is empty).

No AI was asked anything for either. What an AI is told in a run of today is word for word as before (`INSTRUCTIONS_VERSION` and `GATE_VERSION` are the same).

## What changes for a member

- **An AI that declines is told as one.** The panel says "Its AI declined to answer", that it says nothing against the question, and what may be done: another AI, other words (only to whoever wrote some), or doing it oneself. The queue says so too, and so do a translation and a transcription. Before, it read as an answer that couldn't be read. Nothing that had passed the check is lost by it.
- **"Nothing was found on ..." is shown only for a body that was looked for by name,** and beneath it always stand two lines: "Texts that only members may read weren't counted. Nor were documents limited to another project, or kept away from AI." Before, no such sentence ever passed for an AI, so that the member got an empty answer. Broader sentences ("the team has none", "no record") are held back.
- **More of a conversation may be left out** once something that it rests on may no longer go to an AI: a question, a fact, a step or another project's work, and not documents alone. The member reads how many turns.
- **A request that names something its AI may not have is refused before anybody pays for it.**
- **Fewer right proposals are sent back for nothing:** an id is no longer taken for a telephone number, and for a quote that was cut the AI is given the whole sentence.
- **Statements read out of a policy come from that policy alone.** That work looks nowhere else.
- **Of a limited document, a part that an AI declined to look through** is passed over for the week, is paid for once, and is never told as looked through.
- **Find knows of a figure whether its amount or its period wasn't found in its paper.** An AI is told; a member reads it once `ui/find` says it.

## Rulings

Technical, a session's. Each has its tradeoff where it has one.

**What an AI is told, and what is believed of it (1406)**

1. **What a run read that is no document is asked of too.** One function, `mayStillHave`, answers it for the first reading, each later step, a follow-up, the check, and what another run proposed. A paper that was gone goes by the projects it was limited to; another project's work by whether that is kept from AI; a question or a note by its own limit.
   *Tradeoff:* more turns of a conversation are left out (the member reads how many), and each step asks of each thing read.
2. **A registered row (a fact, an obligation, a step) is asked of its owner, in the run's own sight.** The record's `wholeRestriction` is always `null` for a row, so the paper's rule would have let each through. One told as another project's work is asked of in that sight with the other project added, since the run's own sight leaves out a project that its member hasn't joined; never in the whole, or a fact on a paper limited since to a third project would still be given.
   *Tradeoff:* `lostFrom` asks no row's owner, since that owner may be the one asking, and the record refuses a question about a row within itself. There a row goes by the documents read beside it: where the row alone went (a fact deleted, its paper still there), the run may read its own earlier proposals again. No member reads more by it.
3. **A request whose names its AI may have no more ends the run as `refused`, `subject_absent`, and isn't taken in the first place** (`request_absent`), before anybody pays; a recorded reply's likewise.
   *Tradeoff:* a request that names several papers, one of them limited, is a member's to do.
4. **A run that reads a policy into statements has nothing to look with.** The policy comes whole with the request, and its sentences are shown to the whole team.
   *Tradeoff:* it can't look up a word of the policy.
5. **An empty look bears out one closed form of sentence:** nothing, or no thing of one listed kind, was found on the body looked for, named whole as its own entry writes it. In place of a list of places and of words that were read somewhere.
   *Narrower than drawn,* since each of these may be false: "is not held", "the team has none" (a scan that nobody read); "no record", "in the records"; "the contract with X" and "none of the contracts" (each says that there is one); "signed"; "all the documents"; a name that two entries have; a body named beside a document in any answer, or under a table's or a file's digest, a payment or another fact that has it by its id, and a sheet's cell with its name. A question or a step that is about the body undoes nothing. No source's sentence is joined to the form: its "it" would be read as the body, so the AI says two sentences.
   *Tradeoff:* true sentences are withheld too, each for one more try of the AI's: one on a body whose name has a number in it, or on a body read of by its number alone.
6. **What a source says is absent is held against the sentence as written,** names included; before, a name that had been read was left out of the comparison.
7. **An empty look of an AI's is logged as "Looked for, and it can't be told", with the condition that texts only members may read weren't counted,** whether or not there is any, and never as "not there". By that condition alone it bears a sentence out; by any other it bears nothing.
   Beneath each such sentence the panel always says both lines: "Texts that only members may read weren't counted. Nor were documents limited to another project, or kept away from AI."
   *Tradeoff:* the two lines stand there too where nothing was left out, and neither says that a scan may hold words that nobody read.
8. **An id is not refused as a telephone number** where the whole text is an id by its form and stands, whole, as a value of its own in what the record answered (a table's cell or a line of a document among them), in the documents read or in what the run was handed. The id of the run's own request counts only where a tool answered it.
   *Tradeoff:* an id within a longer text is still judged. A number that its source itself writes in the form of an id, such as "FAX-1510-5550134", would pass; it is then in the record already, and proposing publishes nothing.
9. **A quote that was cut out of a sentence is sent back with the whole sentence, its heading too** (`reads`, a list, since one proposal may have several quotes; the paper drew one text). Nothing passes that didn't before.
   *Tradeoff:* over 1,000 characters nothing is given, and the AI is told the reason alone.
10. **A model's refusal ends the run as `declined`,** but not that of the statement about the account, and not while it mends: what passed the check goes out. A single asking answers `declined` too; a transcription isn't asked again by itself, and the looking through limited documents passes that part over for the week, and never tells it as looked through.
   *Tradeoff:* the run doesn't go on by another account's AI by itself. And the pages of a transcription that were asked for together go unkept where the AI declines one of them, though the earlier ones were paid for; before, they were paid for again at each try.
   "Ask in other words" is advised only to whoever wrote words.
11. **`binds`, a setting of Anthropic's form:** the provider then leaves out thinking that no longer fits, where it would refuse the request. Read on the provider's page on 1 January 2027; not tried, since no AI may be asked (1135). Without it, and with thinking off, the request is as before.
   *Tradeoff:* the model loses what it thought before a search. The provider warns against leaving the setting on to hide a change; here the change is the number of searches left, which each call states.
12. **Find lists `amount_unfound`, `period_unfound` and `beneath_unfound`,** each only where it is known that it wasn't found, to a member and to an AI alike, and nothing where the text is kept from the call. The last is true for the year or day of the figure beneath too.
13. **A step is judged without asking what runs had read.** A run that raised a question and later read a step on it made every reading of that step throw (kernel/record refuses a row asked about within itself). The step is now asked of `slice/steps`, in the call's own sight, as the scheduler's call is.
   *Tradeoff:* only the record is asked about the questions that the step serves, and not whether the caller may be told the AI's words of one. What those words rest on stands among the run's own rows, by the notes of each use. Where a second question, in an AI's words, was put on the step after the run had read it, a sentence on the step may reach somebody who sees that question in the record alone.

**The job: which sentences answer (`found/ai-jobs`, 1407)**

14. **The one element `answer` has the shape `parts`, not `own`.** The page on its faults (ai-answering-faults.md, §3) asks for four fields at the top of the reply, and the exchange takes a reply without the element's id only for `parts`: with `own` every right answer would be read as left out. So that it still holds only together, the job's check finds the faults itself and names no part, also a line that there isn't. *Tradeoff:* `known` takes any single name, so a reply that leaves out "differ" and has a remark of its own beside it goes back once. One case is left where the exchange keeps a part by itself: one reply with the same list under two spellings of its name, and not alike, beside an answer that has no other fault.
15. **`before` is the first round's result whole,** not a list of `{ paper, address, text }`: `differ` and the copies come along, and the joining needs nothing else. Each of its papers is handed in, with no page where it has no new one. *Tradeoff:* the driver keeps the result in its words.
16. **A clash found in the first round stands after the second,** also if the AI doesn't name it again: what either named stands.
17. **Limits are those of one message of every job** (40 papers, 120,000 characters, numbers included), and the driver keeps to 28 and 64,000. So item 1389 (4) can be tried without a change here. *Tradeoff:* the job itself doesn't hold a caller to the sizes that were tried.
18. **The line on naming numbers that other jobs add to the rules isn't added:** §3 says it itself, and no rule is added.
19. **"Two amounts" are of one kind** (money, or percent), in figures or in words: "one hundred ninety-eight thousand five hundred dollars ($189,500)" passes, and the same amount written twice doesn't. Also "thirty (45) days". *Tradeoff:* amounts in other money aren't read, so one such line alone in "differ" goes back, and at the end isn't shown as differing; the fault says so.
20. **All clashes of form are firm, and told once,** not "none" with sentences alone. The same answer given again isn't asked for a third time: it stays a fault, and the sentences stand. *Tradeoff:* a line that gives two names, two times of day or two counts differently, named alone in "differ", costs one asking more and isn't shown as differing, since the program reads amounts and days alone (point 11 of that page). The line itself is shown.
21. **Days are counted only where no sentence may have a day in a form that isn't read** ("9 Oct. 2050", "JULY 15, 2051", "the end of May", "6/30"), and where a number in one sentence stands in, or in the title above, every other. A copy counts as standing under its own paper's title, so that one line in the papers of two contracts isn't counted from. *Tradeoff:* some true counts aren't shown (point 7 of that page takes that).
22. **`answers` is `null`** also where the exchange was stopped before its end, or a line named at the end isn't there. The sentences stand.
23. **A number with letters needs two figures ("J-20"), one of figures alone three,** and a word such as "contract" before it or right behind it ("the T-118 contract"). A federal case's number ("3:22-cv-01234"), "No.:" and "#:" are read, and the letter behind "1234-A" is kept. No number: a day, a time, a telephone's number, "COVID-19", and before such a word a year ("the FY2051 contract") or a road. *Tradeoff:* figures of three signs or more right behind such a word are taken where they only count ("order 500 chairs"), as are an invoice's or a parcel's behind "No.": for the search one look more, for the days a count not shown. "C-7731" in a sentence without such a word isn't followed (1389, 3).
24. **A title line has the pages too,** "(day; pages 2, 3 and 9)", as §3 has it, where every page shown has a number. A page without words counts as not shown.
25. **`other_words` is a name of its own in `JobName`,** since its state and version are its own. Of its words one over 100 signs is dropped as well as one with a new figure.

**The way of an exchange, a search without the tally, and the program's own search**

26. **The way `exchange` has one step, `compose`, and no step name of its own.** `nextStep(part, at, came, "exchange")`: `sent_back` asks again in the same pass, `done` ends. *Tradeoff:* while the program searches, the member reads "Writing". The argument is written out and is no named type, since a type of codes would need words in edge/words that no member reads.
27. **`exchangeTold()` is the four rules that hold everywhere, and is in no digest.** The job's own version stands for it. *Tradeoff:* whoever changes one of those rules must also make the job's version another; it says so at the function, in fleet/agent's CLAUDE.md and at the job (found/ai-jobs, src/from-record.ts).
28. **`EXCHANGE_BOUNDS`:** 100/200 looks, 150/300 pages, 20/40 calls; time, tokens and bytes of `ask`; none for the open web, captures and proposals.
29. **An order with `answer: null` goes out bare, and an empty reply is given in as `""`.** Asked again by the worker, a paid reply would be unknown to who reads it. `soFar`, where there is any, still follows with its heading: nothing is dropped unsaid.
30. **`tally?: false` on `SearchAsk`; the level `content` is then never whole.** The condition is now that a tally says so (`tally?.allSearched === true`). For asks of today it comes to the same: without a tally the passages weren't searched, and then the level wasn't whole either. `countMatches` takes it too. `ReadAsk` leaves it out, so neither a selection nor a standing question can have it (slice/standing reads a missing tally as "nothing to count"). The assistant isn't told of it.
31. **The search is Arch's (1389), with these changes:**
    - Numbers by `numbersOfMatters`. Arch's cut into sentences ended one at "No." before a capital, which parted "No." from "C-7731"; by the new rule the number would have been lost. "No." and "Nos." now end none. "Inc." before a capital still does, as in the trial.
    - One tally for a question: the first search that looks in passages gives it, the others go without. It is the same for all, since only words are asked.
    - **Where everything in scope goes into the message, one search is made for its tally alone.** Else nothing would tell of a page that is a picture, or of a paper still being read, and the answer would say that all was read. *Tradeoff:* one look more.
    - A paper refused on the way (read anew meanwhile) isn't taken for whole: the nearest pages are searched instead.
    - **A question is bounded:** 25 of its things are searched by themselves (the first of each kind in turn), with at most 40 searches and 50 readings of pages in all, 91 of 100 looks with the listing. What wasn't searched stands in `unsearched`, and `isCut` is then true. An ordinary question has some 7 things and makes some 12 searches. Where everything in scope is tried first and doesn't fit one message, those readings come on top (at most some 35), and the run's own bound may then be met.
    - **A refused search doesn't refuse the question,** nor does a bound met on the way: the step ends with what it has. Only where every search was refused is the question refused, with the first code.
    - **A paper is told as without text only by the codes that say so** (`NO_TEXT`, held against `readText` in test/searching-types.ts). After any other refusal not everything went in, and the nearest pages are searched.
    - **Every part of a page goes in:** the later runs of a long page and the words of its pictures were taken for the page's first part and dropped, also where all was told as read.
    - **A word that was cut, and that no other word stands beside, keeps its pages and is told as cut.** Before, its pages were lost and it was told as searched.
    - **"decision 2051" is no day in December:** only a month's own name or its short form is one.
    - `isMoreBeside` says that papers read whole hold text beside their own (a slide's notes, a comment) that didn't go in; `tally.membersOnly` is passed on.
    - A quotation is searched by its first 40 words. A longer one went over the longest query, and the whole question was refused. *Tradeoff:* none seen; `says` stays whole.

**The driver, the second look, and the lines under the answer**

32. **`slice/run-states` has the types of how a run stands, without an alias in `slice/assistant`.** The papers kept one for `slice/case-signing`; that package has a `StoppedBy` of its own and never took this one. *Tradeoff:* a package of types alone.
33. **An answer with `searched` is the papers' own sentences.** `resultWithout` asks of each only whether it still stands where it was quoted, and `searched` becomes `{ withheld: true }`, which counts as left out. *Tradeoff:* while something of a lost paper is still held, a member who lost it reads that something was left out, and no count. An answer made anew without it says nothing of it.
34. **`notRead` has more than the paper drew:** `isCut`, `unsearched`, `withoutText` (`null` where nobody can tell), `isBeside`, and `isAllSearchable`, which is false wherever the tally wasn't told, isn't whole, or something changed meanwhile. Each has a line of its own under the answer.
35. **`near` (three nearest sentences under "none") isn't built:** the trial needs none.
36. **Each look is known again by its op and what it asks, not by step and number.** So a search cut short goes on under another step too; what was asked after a paper that went is asked anew. *Tradeoff:* looks that are asked anew after a loss count again to the bound; a second loss on a large record may meet it, and the answer then says what wasn't read. Where not one look is left, the run ends as ruling 43 has it, and no answer says so.
37. **The papers' words stand in the words `exchange` as well as in `used`.** They go whole at the first loss, at an expunging and at the end. *Tradeoff:* up to some 64,000 characters twice while the run goes.
38. **A sentence that the check would hold back is shown with the next one of its page; if that fails too, alone.** One that doesn't stand in what the run read is left out, and then `answers`, `notAnswered`, `counted` and `differ` say nothing.
39. **"This is a row of a table" is said where the page's text has a tab or a bar between two pieces.** Spaces alone stand in a filled line too, and the mark of a list's item is no cell. *Tradeoff:* a row laid out by spaces has no note.
40. **The reply to another message than the one last given out isn't read, and it is asked anew.** That message is known by its id, which stands with the papers and goes with them. *Tradeoff:* one paid asking more, after a release alone.
41. **What the run keeps as its instructions is the exchange's own version,** and nothing before its AI was told anything. With a second look each job stands there in turn. *Tradeoff:* a teammate who sees the run's conditions can tell that its first answer left something open; that says nothing of a paper.
42. **With no word in any paper nobody is asked of one.** Where all in scope went in, the run finishes with no sentence and `answers: null`. Where the search found no page, other words are asked for first (ruling 47).
43. **Where a bound is met while searching,** the message goes out with what there is, and the run ends as `bound` once the exchange has ended. If not one look was borne, it ends at once.
44. **`browse` is given by `app/plane` to no part;** `driverLooks` alone lets the program use it, `search` and `read_text`, only in such a run and at the step `compose`.
45. **A question of signs alone that nobody sees isn't a job,** and goes the old way. A search that is refused is judged anew before it ends the run, so that a member who left the project reads today's line.
46. **The second look is for "some" and "none" alone, and only where something in scope wasn't handed over.** Where everything went in, other words could bring nothing. Nor does it begin once a bound was met. *Tradeoff:* notes and comments beside a paper's text stay unread, and the answer says so.
47. **Where the question's own words find no page at all, an AI is asked for other words at once.** The papers say this only of an answer "some" or "none"; but that no word was found is what other words are for. *Tradeoff:* one asking where before there was none.
48. **Other words are asked for once, in one message.** A reply that can't be read brings none, and what the first search found and had no room for is looked at all the same. A phrase is searched as all its words on one page, and a word whose search was cut isn't narrowed: the answer says that a search was cut.
49. **An AI's word that accuses, or gives a figure that the question hasn't, is neither searched nor shown.** `checkJoiningWords` judges it; that it has no list for a word, or that it rests on nothing read, holds none back. What is of several sentences is no phrase and goes too, since the check tells only of the first that fails. *Tradeoff:* an accusing word of a language without a list, or a name that the AI thought of, may be searched and shown, marked as the AI's own.
50. **The second look takes only the looks that the first left.** With none left no AI is asked for other words. A word with no look left counts as a search not made, and is no bound that ends the run.
51. **The first answer stands until the second is whole,** whatever stops the run. Without a new page it is the answer, with what was searched since beside it. After the second message, how far it all answers is the second's, with two exceptions where it names nothing more. If it says that no line answers, the first's "some" and what it left open stand, by all the pages read. If it never settles, the first answer stays as it stood, its counts too. Where it names something more and never settles, both rounds' sentences stand and `answers` is `null`: whether the part is still open nobody can tell. *Tradeoff:* the words searched since, and the pages handed over since, aren't told of a second message that never settled or was stopped.
52. **The lines under the answer say that all was read only where nothing stands against it,** and then as "all the text that the assistant could look in". The two sentences on what is never counted stand always, in the same words. With `{ withheld: true }` nothing stands but that something was left out.
53. **Beneath each sentence that differs stands "Another sentence here gives this differently."** One that gives two things itself has words of its own. The draft had "The papers don't agree on this:" above them; but a sentence that doesn't differ may stand between or after them and would seem to, and both may be of one paper. *Tradeoff:* the line stands at each. For the same reason "Nothing found for" reads "No sentence here answers:", since it also names a sum or a count that is missing, for which something was found.

## Not built

- **Requests that aren't questions,** as "Write a letter to ...", go the way of a question once the job is offered.
- **Follow-ups:** a question with an earlier turn goes the old way.
- **The line on another amount:** that other amounts or days stand with the same contract's number in the papers.
- **Papers' own days:** the job takes a paper's `day`, and the driver gives `null`. So no day stands beside a sentence.
- `near`, the three nearest sentences under "none" (ruling 35).
- Setting aside a passage that an AI proposed, and a sentence that nothing was found on something without an entry of its own.

The first four come after Arch's trial and before the offer (item 1412).

## For Arch: the call that the trial's sender makes

As far as the code stands:
1. `startAssistant({ ..., jobs: ["answer_from_record"] })`, with `tools` from `toolsGiven` of `app/plane` and the ops of `slice/find` and `intake/text` at the door.
2. As the member: `quoteRun({ over, asked: { is: "ask", words: question, before: [] }, bounds: null, remakes: null, agreed: [] })`, then `startRun` with the same and its `shown`; it answers `run`. `over` is a project, or the record.
3. `fleet/agent`'s worker does the rest by `assistantDesk`. Without the worker: `desk.next(held, null)` gives the order, `told` and `asked` being the whole message and `answer` `null`; `leave` and `told` stand around the provider's call; the reply's whole text goes back by `desk.next(held, { step, answer: text, cut })`, until `{ halt: true }`. Most orders are the question; after "some", "none" or no page found, one is the question for other words, which is a list. The sender does nothing otherwise for it: each order is sent as it stands.
4. `runProgress({ run })`, as the member, has the answer: `result.sentences`, each with its document and address in `rests`, and `result.searched`. `test/workers/exchange.cases.ts` does all of this with replies by hand, but reads the words instead of `runProgress`; `test/workers/second-look.cases.ts` has the second look and `runProgress`.
A run over a question searches the whole record, as one over the record does: only a project narrows it. The door has to put each call before `assistantGate`.

If only the message is wanted, without accounts: `searchedFor` and `answerFromRecord`, as `src/exchange.ts` puts them together (`ROOM`, `papersOf`).

## For the folds (item 1408)

Changed entries:

- **`b7szx9`**, a question answered from the record. "(Not built yet.)" becomes "(Built for Civicsmith's own tests; no team is offered it.)". Its last line, "No run asks for these jobs yet, and no screen shows what comes of them", becomes "No team's run asks for these jobs yet. Of a question answered from the record the assistant's panel can show what comes." Its title says five jobs, and it has six. *Not done of it:* a paper's day beside a sentence, and the other gaps under "Not built". *Owes:* `slice/assistant`, those four, before the offer.
- **`0cznyk`**, `found/ai-jobs`. To add: "It also reads the numbers of contracts and cases in a text, for the search." *Not done of it:* nothing. *Owes:* none.
- **`emxbh9`**, and `9q8thz` above it: "Every answer from a search of passages carries its level, the counts of documents in scope, and a tally" holds no longer for every one. To add: "A program that searches several times for one question may ask for the tally once. A search without it never says that the text in scope was searched whole." *Not done of it:* nothing. *Owes:* none.
- **`7h7gk4`**, the moments shown. To add after "a part the AI has not passed": "an AI that declined, by rules of its own". *Not done of it:* the panel advises another AI in words, and has no act beside them. *Owes:* none.
- **`arfq6z`**, the row Content. To add: "a run's look for a body through what it may read: whether something was found, or that it can't be told, with the condition that texts for members alone weren't counted". *Not done of it:* nothing. *Owes:* none.
- **`ej0xnp`**. To add: "That nothing was found is said only of the thing looked for, by its name, and of the documents' words." *Not done of it:* of a name without an entry in the record there is no such look, so nothing bears the sentence out. *Owes:* none.
- **`8bzc9n`**, `slice/run-states`: the entry exists already, and stands as it is. *Owes:* none.

No change of text:

- **`s9p9w3`**: "nothing of this is said beside a figure in what Find lists" stays under its "Not built yet". *Owes:* `ui/find`, which has to say the three parts in words. The third is true of the amount and of the year or day, so its sentence must fit both.
- **`weerrh`**: a run asked as a job has bounds of its own (`EXCHANGE_BOUNDS`). *Owes:* none.
- `hjk254`, `jppjc8`, `86ma6q`, `8vc2p7`, `d7c9f2`, `emcsgr`, `htd9m6`, `mhtmea`, `8yk35n`, `5bp3ng`, `kpwtmx`, `ehs7m7`, `trqgam`, `3axwg0`. *Owes:* none.
- No entry, but owed (owed/protocols.md): whoever first lists a Claude model with preserved thinking in `dist/ai-list` sets `binds` with it.

## Notices met

Each held against its own text and the code.

- `nb130nq5g`: a paper that was gone, and was limited to a project now kept from AI, is no longer given again by a follow-up, a step or the check (rulings 1 and 2).
- `ndcgpp9s7`: the one kind of proposal that was left, statements of a policy, rests on that policy alone (ruling 4).
- `nbbywq8as`: an id that was read or handed is no telephone number (ruling 8).
- `nkx8wje3j`: a quote refused for a heading before it goes back with the whole stretch, which the AI can give (ruling 9). The check itself is as strict as before, by Arch's answer.
- `n1kzr03j2`: that an AI declined is told as that, with what to do next (ruling 10).
- `n0tbg9zbq`: built by the provider's page and not tried, since no AI may be asked (ruling 11).

**Met in part, and left open:**

- `n0rhy0qt4`: for whatever has an entry of its own (rulings 5 and 7). Not for a name without one.
- `nvfsxd2z9`: Find lists that an amount or a period wasn't found (ruling 12); `ui/find` doesn't show it yet.
- `ng5jvdxw7`: how an exchange stands is held with the run and goes with its words. Of its faults no code is kept after the end.
- `nwjk5fnrp`: the sixth job is built in `found/ai-jobs`; the other changes of that entry weren't looked at here.
- `nczggf51m`: an exchange now runs in `slice/assistant`, for the tests alone. Asking another AI, its third stage, isn't built.

**Raised by this work:** `n30maq06q`. A run may be refused a whole published case where the case names a question still limited to its project. To be mended after the trial.

## Old cases changed, and why

Nothing was weakened or skipped.

- slice/answer-check, sentences.test.ts and borne.test.ts: "No record of the contract was found", "The change order is not held" and their like name nobody, or say more than a look does. They are refused now, at the open web too. "No agenda was found, and the mayor pocketed the money" is refused by another code, since its first part fails first. In answers.test.ts and without.test.ts the sentence that stays names a body whose entry was read.
- app/plane, tools.test.ts: an empty look with `membersOnly` was no look; it is one now, with the condition. `browse` is named as what the program alone looks by.
- slice/assistant, states.cases.ts, asking.cases.ts and contract-types.ts: one field more, and the types' new home. What they assert is the same.
- edge/words, read.ts and unmet-types.ts: the new package is told as `slice/assistant`; `MembersOnlyUncounted` has its words among the log's; `AnswerFromRecord` is told by its caller.
- ui/ai: how the panel is drawn in declined.test.ts stands in drawn.ts, for two files.

Once all was joined, the old cases of every changed package, and of those that use what changed, were searched by reading. No further one was untrue.

**One needless run:** still-had.test.ts of slice/assistant failed once on its own new case, since the world of the tests gives a run more projects than the product does.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejsA6k53E7uCmnZkFE
