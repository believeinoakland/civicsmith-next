# Item 1415, (d) to (g), on paper

Read at 740624df0a (/home/user/sm-b31-read-drive), by reading alone: nothing was run, no AI asked, nothing held back opened. as/ = slice/assistant/src/, aj/ = found/ai-jobs/src/. \* = an estimate or an inference. Sizes are "code / cases" in lines. All names in examples are invented. (a) to (c) are built at the same time and touch as/exchange.ts and aj/from-record.ts: this is built on top of them, and line numbers will have moved.

**In short.** (d) and (g) need no word told to an AI. (e) and (f) each need some, so that the job's `VERSION` changes once, for both. Together some 471 / 405\*, and 48 / 40 for the second part of (d).

## 0. Settled already, and not drawn again
- The job takes a paper's `day`, and lays it into the title line: `[P1] title (day; pages 2, 3 and 9)` (aj/pages.ts, `begin`). The driver gives `null` (as/exchange.ts, `papersOf`). A day is never guessed, and never the day on which a paper came in or was changed.
- The day is told "where exactly one stands" with `inText === true` (arch-answers.md, 15:28 and the coordinator's word). Before the offer, a day that a program can read is had for the papers handed over, 28 at most; where that takes an AI it stays, and the answer then says "No day is known for N of these papers" where the question has "latest", "now", "last" or the like.
- (e) "Not a question that papers answer" is to become a value of "answers", and the run then goes on the old way (Arch's answer 1).
- (f) The job is handed the former question and the lines shown under it (Arch's answer 2, point 24).
- (g) Before the offer. It shows the whole sentence, three at most, then how many more (point 32). It is also said where the sentences named stand under different contract numbers (point 1).

## 1. (d) The page and the paper's day

**What the record has.** `datedFactsFor { document }` of substrate/time gives each date with its kind, `inText`, `stale` and `drawnFor`. Whoever may see the document may see its dates, "whatever it was drawn for"; `drawnFor` alone is narrower, and we don't take it. Found in the code:
1. **`ownDaysOf` doesn't serve as it is.** It counts only `adopted`, `signed`, `entered`, `issued`, `published` and `edited`. So minutes and agendas never have a day by it, since theirs is `meeting`. It also lets `inText: null` pass, and the contract allows a day to be told as the document's own only where it is `true`.
2. **The program reads a day in four kinds of paper alone:** agenda and minutes (`meeting`), staff report (`issued`), policy (`effective`): `OWN_DATE`, intake/interpretation src/drawing.ts:207. No AI is in it. Letters, contracts, resolutions and invoices have a day only where a member entered one.
3. **It is drawn only for what was cited or asked about** (`f49wsh`). But what it is drawn *from*, the facts that the paper's reader found, is there for every document in use (`AlwaysRead`, "content").

**Which kinds are "its day".** The six of `ownDaysOf`, and `meeting` and `hearing`: "the minutes of 14 March" is what everybody calls them. Not `effective`, `received`, `filed` or `period_covered`: an AI, or a member, would take those for the day of the paper.

**What stands then**
| The paper has | `day` in the message | Beside the sentence |
|---|---|---|
| One day (of one kind or several), known to the day, in its text, not stale | `14 March 2051` | "Meeting: 14 March 2051" |
| Two different days, as minutes of 14 March adopted on 28 March | `null` | Nothing |
| A month or a year only, or "about" a day, alone or beside another | `null` | Nothing |
| One that is stale, or whose `inText` is false or `null` | Passed over, as if it weren't there | The same |
| None | `null` | Nothing |

The day is written with its month in words, never in figures alone, which could be read day first.

**How the driver gets it: two ways compared**
| | The op `datedFactsFor`, as the run | A reader handed in at the start |
|---|---|---|
| Costs | One look and one write for each paper, up to 28 | One statement for all |
| Bounds | A search takes up to 91 of 100 looks: 28 more end the run as `bound` | None touched |
| The member sees | 28 looks more, which nobody made for the question | Nothing |
| New | One line in `DRIVEN` (as/tools.ts) | An optional field of `AssistantStart` |

**Proposed: the reader.** `daysStated(time, ctx, documents)` in substrate/time answers `{ kind, day } | null` for each, in one statement, with the run's own context, `null` for what that may not see. `AssistantStart.paperDays?` takes it (absent: no day, so no test's world changes). `papersOf` in as/exchange.ts asks it once for each search, of papers whose pages the run holds already. So it opens no door: a document that the run may no longer have takes the whole `exchange` with it (`lostSome`).

**Second part: the day that nobody drew.** Arch has the driver *draw* it. **Smaller, and as true: read it without keeping it.** `interpretPart` is for a member's session alone and `interpretCited` needs a finding, so that drawing for a run needs a new door, a reason to keep, a write, and the fold of `f49wsh`. Instead intake/interpretation tells, by the same `OWN_DATE`, the day that its reader found: `dayRead(interpreting, ctx, documents)`, in the call's sight, and keeps nothing. `f49wsh` then stays as it is. app/plane joins both: where the two differ, `null`. *Tradeoff:* it is worked out anew each time, and no page but the answer shows it. **Its contract has 4 bytes free** (99,996 of 100,000), so some 400\* have to be won from comments first.

**In the panel** (ui/ai conversation.ts, `restsShown`): behind the paper's name its page, and the day with its kind. `rests[].address` has the page already: "page 3" is shown by `screen.document.page`, and any other address as its reader writes it ("slide 4"). That helps answers of the old way too. The kinds have words (`codes/substrate-time.ts`), so no new word is needed there.
> Rests on: Minutes of the Board, page 3. Meeting: 14 March 2051.

**Where the day is kept:** `searched.days`, one `{ kind, day } | null` for each sentence. So it is what the AI was told, and it goes with `searched` once the member may see less (`{ withheld: true }`). *Tradeoff:* a date corrected later isn't mended in an old answer.

**"No day is known for N of these papers":** `searched.withoutDay`, a number where the question has such a word, else `null`. It counts only papers handed over, which `read.papers` tells already.

**Who may learn of what:** the asker, of papers whose sentences they read. Not why a date was drawn (somebody's question or finding), and not that a second day stands: "nothing" looks the same in every case.

**Size:** substrate/time 30, as/ and contract 30, slice/answer-check 6, app/plane 4, ui/ai 25, edge/words 2: **97 / 80**. Second part: intake/interpretation 40, app/plane 8: **48 / 40**. **Reads:** one statement, and for the second part one small read for each paper, 28 at most.
**Cases:** one day; two kinds on one day; two days; stale; `inText` `null`; only `effective`; a paper that the call may not see; the day in the title line, and in the second message; the panel with page and day, with "slide 4", and without either; a limited paper takes `days` along. Second part: minutes that nobody cited; a drawn day that differs from the one read; a letter.

## 2. (e) A request that isn't a question

**Which mistake costs less.** A question taken for a request goes the way that all questions go today: an answer in the AI's words, checked. A request taken for a question is searched and paid for, comes back with "none" or two lines that mention a letter, and no letter is written. So **what begins as a request goes the old way, and that is the cheap side to err on**. But the list stays short, or the new way loses its questions.

**How the program tells it** (new as/requests.ts, asked by `jobFor`, so settled before anything is paid, and kept in `work.job`):
1. Each sentence of what was asked, without what is in quotation marks, is stripped at its head of: a greeting, "please", "can / could / would / will you (please)", "I want / need / would like you to", "help me (to)", "now", "then", "and", "also".
2. It is a request if its first word then is one of a closed list of making verbs: write, rewrite, draft, compose, reword, rephrase, shorten, summarize, summarise, translate, compare, prepare, create, propose, suggest, turn, make.
3. Those that are names of things too (**draft, make, turn, prepare, create, propose, suggest**) count only before "me, us, a, an, the, my, our, this, that, it, some, one, two, three". So "Draft contract C-20: when does it end?" is a question.
4. One such sentence is enough: "When did it end? Write them a letter about it." goes the old way whole, since that way can do both.

**Not in the list,** since lines of papers answer them: show, list, find, tell, give, name, look up, check, explain, describe. "List the contracts with Kerr Towing" is a "which".

**What the list misses** ("A letter to the clerk, two paragraphs"; another language) goes to the exchange. There the fourth value, settled already, catches it. Then:
- `answers` is `"no_question"`, with no line named. With a line named it is a clash, as "none" is. In the second message it counts as "none".
- The reply's own transaction sets `work.job` to `null` and drops the words `exchange`. `nextOfExchange` (fleet/agent src/table.ts) gives `{ step: "plan", pass: 1 }` for a new `StepCame`, `"other_way"`. From then on `orderOf`, `wayOf` and the tools are those of the old way, by `job === null`.
- What the program had read goes along in `soFar`, as any look does, so nothing is searched twice.
- **The run keeps the bounds that the member agreed to:** `EXCHANGE_BOUNDS` has 0 for the open web, for captures and for proposals. So a request caught only here is done from the record alone. Widening bounds after a member's agreement isn't drawn. Of a follow-up it has the last turn alone (part 3).

**Who may learn of what:** nobody anything new. **Reads:** none for the list; for the fourth value one asking, and the search before it.
**Size:** the list 50 / 45 (a table of some 25 sentences); the fourth value 45 / 45 (aj/from-record.ts, contract, fleet/agent, as/exchange.ts, as/moves.ts). **95 / 90.**
**Cases:** each rule above once, both ways; "Who wrote the letter of 3 May?"; "What did the Board draft?"; a quoted "write"; the fourth value, then `plan`; a stop between the two; the value beside a line; in the second message; a paper limited after the change.

## 3. (f) A follow-up

**Which questions count.** Every question with a turn before it. Whether one leans can't be told surely ("And for Kerr Towing?"), so the program doesn't try: it hands over the last turn, and the AI is told when to go by it. A member who wants none of it presses "Ask without what was said before", which exists.

**What is handed over: the last question and the lines under it,** and no turn before that. The lines carry what "it" was, also where the last question leaned on another.
- Today a turn is `{ by, words, run }`: the lines come as one run of text, without their papers. So **`SaidBefore` gets `quotes?: { document, address, quote }[]`**, which the panel fills for the assistant's turn from `rests` (`on: "words"`), 20 at most\*.
- **Nothing of it is believed.** The driver reads the page of each, as the run (10 pages at most\*). A line counts only where the quote still stands on that page. Else it is dropped, unsaid.
- Those pages go into the message first, before the nearest, so that the next sentence of the same contract is likely there too. Each former line is then a line of the papers, with a number, and the message names it by that: no line stands twice.
- It isn't the job's `before`: what stands there is put into the answer without being named again (`resultOf` puts all of it), which is right for a second message and wrong here.

**What the search looks for:** the new question, the former one, and the contract numbers in the former lines (`numbersOfMatters`), as one text given to `searchedFor`. "And when did it end?" alone has one word. `soughtIn` and its bounds (25 things, taken by turns) stay. *Tradeoff:* where the new question is about something else, the old names bring pages that nobody asked for; they stand among the words searched, so the member sees it. Everything else that goes by the question (time, `mayBeMore`, `not_answered`) goes by the new one alone.

**What the member may no longer see.** `tellable` judges a turn whole: one that was told in a run which had read anything now lost goes, question and lines together. It stays so. Then the question is asked as one that stands alone, and the member has read how many turns don't go along. Where it is lost under way, `lostSome` takes the turn and the exchange away and begins anew: that works already, since it drops `exchange` where a turn goes.
**One gap to mend:** `removesTurns` (as/expunging.ts:175) drops `answered` and `sent_back`, and not `exchange`. Until now no exchange had a turn before it. With follow-ups, an expunged turn's words would stay in the searched text and the pages held. So `exchange` is added there, with its case.

**Where the former turn went the old way:** its question, and the papers' words that its sentences quoted (`rests` has them too). Never the AI's own sentences: a slip in them would become what "it" means. Without quotes, the question alone. Where the former was no question (a draft, an explanation), its words go as the former question if it has any, else nothing.
**Where the new one is a request** ("Make it shorter") it goes the old way, with every turn as today. So (e) comes before (f).

**What is told must stay true:** the panel says "Turns that go: N". For the exchange it is the last question and its answer, so `judgedAsk` keeps only those, and `leavesOut` counts the rest. `askedNow` (the old way) leaves `quotes` out of what the AI is given: it has the words already.

**Who may learn of what:** the asker alone, of their own last turn; the AI, only what the run reads anew by its own door. **Reads:** one for each page of a former line, 1 to 4 as a rule, 10 at most; searches as for a longer question.
**Size:** slice/run-kinds 5, as/ (jobs, asking, parsing, exchange, searching, expunging) 95, found/ai-jobs 30, ui/ai 15: **145 / 130.**
**Cases:** "And when did it end?" finds by the former's name; a former line named by its number; a quote that no longer stands there; a document that the run may not have, sent by a device; the former turn lost before the start and under way; expunged; an old-way former with quotes, and with none; a request as follow-up; the counts of turns; a second message; the message without a former turn is as now, to the letter.

## 4. (g) Another amount or day under the same number

**Where it comes from:** the pages of both messages, which the driver holds. No search, no AI. New aj/also-beside.ts, called where the result is made.

**When it shows.** All of these:
1. A sentence shown stands under a contract's or case's number: in its own line, or else in its paper's title (`numbersOfMatters`).
2. The question asks for an amount (how much, cost, price, pay, paid, amount, worth, sum, total, fee, budget, "$") and that sentence has money in it; or the question is about time and that sentence has a day. Without this, "Who won C-7731?" would bring every invoice.
3. Another line of the pages has that number **in its own words**, and money, or a day, that no sentence shown has. A line with a second contract's number is passed over: nobody can tell which the amount is for.
4. Its words aren't those of a sentence shown, and each text counts once.

Percentages are left out. *Tradeoffs:* a line in the contract itself that says "the City pays $189,500" without the number isn't seen, since else every sum in a contract would be listed; a day in a form that isn't read is missed; on an often amended contract it comes often.

**What is shown:** three sentences in all, in the papers' order, whole, each through the same function that shows the answer's own (so with the next one where (a) and (b) leave that, and its word on why), each with paper, page and day. Then how many more.

**What it must not suggest.** That a price rose, that somebody paid too much, or that one of the two is wrong. So never "differs", "instead", "changed", "only", "now" or "but"; no sum and no difference between the two; no sign of warning; below the answer, never beside one sentence. And it says itself that the amount may be for something else.

**Words for the member** (edge/words; they are told to no AI, but the draft is Arch's, so they are for Arch too):
- As it is (draft, point 32): "C-7731 also stands beside these amounts or days"
- As proposed, by kind: "In the pages read, {number} also stands beside other amounts. They may be for something else." and "In the pages read, {number} also stands beside other days. They may be of something else."
- After three: "More such sentences in the pages read: {count}"
- Where the sentences named stand under numbers that don't go together: "These sentences stand under more than one contract or case: {numbers}"

**Form:** `searched.also: { number, of: "amount" | "day", sentences, more }[]` and `searched.numbers: string[]`, empty where there is but one.
**Who may learn of what:** only what the run read. All of it goes with `searched` once one paper is lost: a count "2 more" would tell of it. **Reads:** none.
**Size:** found/ai-jobs 80, as/ 15, slice/answer-check 8, edge/words 6, ui/ai 25: **134 / 105**, without the second part of (d).
**Cases:** the example C-7731; a "who" question: nothing; the same amount in words and figures: nothing; a line with two numbers; a title's number; four lines, so three and "1"; a day; two contracts of one firm; `answers` `null`: nothing; a limited paper.

## 5. Words for Arch
**(d): no word need change.** "and its day where that is known" holds. **(g): none to an AI;** the member's words stand in part 4.

**(e), `found/ai-jobs`, the field "answers".** As it is, its end:
> "none" if no line answers any of it. Go by the pages that are shown.

As proposed:
> "none" if no line answers any of it; "no_question" if the member doesn't ask what the papers say, but wants something written, reworded, summed up or translated. Go by the pages that are shown.

And in "sentences", as it is: `[] with "none"`; as proposed: `[] with "none" and "no_question"`.

**(f), the same job, behind the question at the head,** only where there is a former one. As it is: nothing stands there. As proposed:
> Before this, the member asked:
> ‹FORMER QUESTION›
> The lines shown for it: ‹P1.4, P3.2›.
> Where the question at the top leans on that, as by "it", "they" or "the second one", read it so. Only the question at the top is to be answered: name one of those lines again only if it answers that one too.

Without lines, the third line is: "No line of these papers was shown for it."

**(f), the question for other words,** behind its question. As it is: nothing. As proposed:
> Before this, the member asked: ‹FORMER QUESTION›

and "Use no number, name or fact that the question doesn't have." becomes "Use no number, name or fact that these questions don't have." (only then). Without a former question both messages stay as they are, to the letter.

## 6. Order, and what meets
1. (a) to (c) land in the branch. 2. **(d), first part, then (g):** both open `AnswerSearched`, ui/ai src/searched.ts and as/exchange.ts, so one builder, one after the other. 3. **(e)'s list** (no words, so it waits for nobody). 4. **(e)'s fourth value with (f)**, after Arch's answer, with one change of `VERSION`. 5. (d), second part, by itself: another package, and a full contract.
(c) narrows when days are counted. (g) needs the wider "is about time", so the two stay two tests.
**Suites, once at the joint:** substrate/time, found/ai-jobs, slice/answer-check, slice/run-kinds, slice/assistant, fleet/agent, edge/words, ui/ai; app/plane's types and its assistant file; intake/interpretation with (d)'s second part.
**Folds\*:** `b7szx9` (its "Not done of it"), `weerrh` (a run that changes its way keeps its bounds). `f49wsh` only if question 2 is answered by drawing.

## Questions for Arch, each with a recommendation
1. **Is the day of a meeting or hearing a paper's "day"?** *Recommended:* yes, with its kind beside it for the member. *Tradeoff:* in the message it stands without its kind, and minutes are written later than their meeting.
2. **Read the undrawn day without keeping it, in place of drawing it?** *Recommended:* yes; `f49wsh` stays. *Tradeoff:* only agendas, minutes and staff reports gain by it. Letters and contracts stay without, whichever way.
3. **Do the words of part 5 stand?** *Recommended:* as proposed, both at once, since each change makes another version.
4. **Is a request that only the AI notices done from the record alone,** by the bounds agreed to? *Recommended:* yes. *Tradeoff:* no open web for it; the member can ask again in plainer words.
5. **May "Compare ..." and "Summarize ..." go the old way always?** *Recommended:* yes, by what a mistake costs. *Tradeoff:* "Compare the two prices" gets an answer in the AI's words, where two lines would do.
6. **The member's words of part 4,** split by amount and day, with "They may be for something else." *Recommended:* so. *Tradeoff:* one sentence more under many answers.
7. **Does the next trial get requests and follow-ups among its questions?** The set has none of either. *Recommended:* a few of each, drawn by lot like the rest; else the new words go to the offer untried. Whether that trial may be made is Arch's and Bob's to say.

**For Bob: nothing.** No check is loosened by any of the four.

## Seen on the way, and not looked up
A reading for a standing question has `job: null` (as/standing.ts:203), so nothing here touches it. The panel's line on turns left out ("would not go along: N") fits as it stands. Not looked up: whether the parser of `SaidBefore` can take a field that an older page doesn't send.
