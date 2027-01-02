# The paper on (d) to (g), read blind: this governs over paper.md

Read at 740624df0a, by reading alone. My own list was made from the code before the paper was opened. No test was run, no code changed, no AI asked, nothing held back opened. (One pattern of amounts.ts was tried in a one-line script, for g1.) as/ = slice/assistant/src/, aj/ = found/ai-jobs/src/. **W** = weighs.

| Part | Verdict |
|---|---|
| (d) first part | READY TO BUILD, as mended in d1 to d6 |
| (d) second part (a day that nobody drew) | Not now: it goes out of this landing, and its question goes to Arch |
| (e) the list | READY TO BUILD, as mended in e2, e3 |
| (e) the fourth value, "no_question" | Not to be built: e1 |
| (f) | NOT READY: its words for an AI wait for Arch, and the handing over is drawn anew (f1 to f8) |
| (g) | READY TO BUILD, as mended in g1 to g5; the member's words as written here, shown to Arch |

## (d) The page and the day

**d1. W. A meeting or a hearing isn't the paper's own day.** substrate/time src/dated-facts.ts:482-486 says it of every kind but the "made" ones: "The others say what it is about". The contract says that a document's own date and the happening it may attest are never held as one thing (`DatedFact`, 5w9vtw). A notice whose one date is a hearing on 5 June would be told to the AI as "(5 June 2051; page 1)", a paper of that day. And a notice issued on 1 May for that hearing would lose its true day, since two differ. So:
- The day is looked for among the made kinds alone. `hearing` goes out altogether.
- `meeting` counts only where the paper has no usable date of a made kind, and **only with its kind beside it, in both places**: the member reads "Meeting: 14 March 2051"; the AI would read "meeting of 14 March 2051" in the title line.
- Those two words are told to an AI, so they wait for Arch. Until then the message has `null` for such a paper. The member's line is built now.

**d2. W. `edited` goes out too.** `RecordPaper` (found/ai-jobs contract.ts:546-550) says: "a day on which it came in or was changed is no such day". The kinds are five: `adopted`, `signed`, `entered`, `issued`, `published`. Where several give the same day, the first in this order is the one named.

**d3. The rest of the table stands:** exactly one day, known to the day (`dayNamed`), `inText` true and not stale. Two days, or a made date with `inText` true that isn't known to the day: `null`. Stale, `inText` false or `null`: passed over. The claim that `ownDaysOf` lets `inText` `null` pass is right (`datesMade`, :502, leaves out only 0). Leave `ownDaysOf` as it is, since the office's parts go by it (app/plane compose.ts:1722).

**d4. The reader, not the op: agreed.** 40 searches, 50 reads and one browse make 91 of 100 looks (searching.ts:140-143, bounds.ts:59), and a look refused for its bound sets `short`, which ends the run as `bound` (using.ts:133-138). 28 more don't fit. The reader takes the run's context (`state.sees`), one statement, `AssistantStart.paperDays?`. Ask it in `papersOf` once for each search. A paper that stands in both messages keeps the day of the first.

**d5. One day for each paper, not one for each sentence.** `searched.days: { document, kind, day }[]`, only for papers of which a sentence is shown, those under (g) among them. A list beside `sentences` by place would have to be moved each time one is left out, as `differ` and `notes` are (exchange.ts, `places`). By its paper it can't come to stand beside the wrong one. It is only for papers with a day: nothing says of another that it has none, or why. It goes with `searched` in `resultWithout`. (b) now keeps the notes there: `days` is **not** kept.

**d6. The panel.** PDF pages are "page 3" (found/reading src/rules/units.ts:20): only `^page (\d+)$` becomes `screen.document.page`. All else as it is written ("slide 4", "¶12", "image on page 3").

**d7. "No day is known for N of these papers":** keep `withoutDay`, as Arch settled it. It is untrue of a paper with two days, so the words are "No one day is known for {count} of these papers." (to Arch, with the others). It counts the papers read whose day is `null` in the result's sense: one with a meeting day alone has a day.

**d8. The second part goes out of this landing.** It is another package, its contract is at 99,996 bytes, and it brings a day for agendas, minutes and staff reports alone; for the first two it is a meeting's, so it waits for d1 too. That reading without keeping is smaller than drawing is right, and `f49wsh` could stay. But Arch ruled "has it drawn", so Arch changes that, not we.

**Claims that hold:** the title line has the day already; no word of the job changes for the made kinds; a file that gave way hides the answer with its day; the size (a day adds some 20 characters a paper, far under the job's 120,000).

## (e) Requests

**e1. W. The fourth value goes out: a run that changes its way midway loses.**
- The old way would go on with what the search left: 9 looks at worst, 20 calls and not 30, no web, no captures, no proposals (bounds.ts:45 and :60). A look refused sets `short`, and the run then ends as `bound`, perhaps with no letter written.
- `soFarOf` (desk.ts) gives the old way **every** use whole: up to 40 searches of 50 hits and 50 reads, in plan, look and compose each. The member was told of no such cost, and has paid for the search and for one asking already.
- It touches fleet/agent, the moves, the desk and the bounds for what the list misses.
What a missed request comes to without it is true: nothing in the papers answers it, and the member can say it otherwise. So nothing is built, `answers` stays as it is, and its words in part 5 go out. Arch's answer 1 (arch-answers.md:15) said that the run goes on the old way: **this goes back to Arch with these reasons.** If it is wanted all the same, the member starts a second run by their own press, with its own estimate; never the same run turned.

**e2. The list is agreed,** in `jobFor`, settled before the quote. `wayOf` goes by `work.job`, so a run under way keeps its way; a quote from before a release is caught by `changedSince` ("bounds") and shown anew. Mends:
- A first word is whole with its hyphen and apostrophe: "Write-offs in 2051?" is no "write".
- "I want / need / would like" is stripped only with "you to" behind it.
- Words in quotation marks are taken out first, as the paper has it.

**e3. Cases:** one small table of some 25 sentences, in a test file of its own. No case through the whole run beside one, that a request gets `job: null`.

## (f) Follow-ups

**f1. W. Only some follow-ups go the new way; each other goes the old way, as today.** "Shorter, please" or "And in Spanish?" after a letter is no request by the list, and by the paper would be searched as a question and answered with "none": today it works. So `jobFor` gives the job to a question with turns before it only where **all** of this holds of the last run named in `before` as it was sent:
1. `tellable` keeps its turns;
2. `runKept` says that it was opened by `ask`;
3. its member's words aren't a request by the list of (e);
4. its assistant's turn brings at least one quote.
Else `null`: the old way with the turns that may go, as now. That takes out the paper's cases "no quotes", "a draft or an explanation before" and "the former turn lost before the start". A page from before the change sends no quotes, so its request goes the old way and loses nothing.

**f2. W. "The last turn" is the last that was sent, never the last that is left.** If that one may not be told, an earlier one must not step into its place: "Before this, the member asked" would be untrue, and "it" would mean another thing. f1 settles it, as (1) is asked of the last one sent.

**f3. W. Reading the former pages by their address doesn't work as drawn.**
- `readText` takes a place, not an address (intake/text contract.ts:677), and nothing makes a place of "¶12" or "slide 4".
- It brings no title: a paper that the search didn't find would stand as "Untitled" (searching.ts, `titleOf`), which is untrue of it.
- 10 reads on top of 91 looks pass the bound of 100 and end the run (d4).
**Instead, search each former quote as a quotation,** inside `nearestOf`, out of its own 40 searches:
- The first five quotes, each by its first 40 words as a phrase. A hit counts only in the document that the quote names, and only where the page, once read, has the quote word for word. Its page and title come with the hit, in the run's own sight.
- Those pages go into the message first. The numbers of contracts in the quotes found (`numbersOfMatters`) are searched too. Of a quote not found nothing is used and nothing is said.
- Where everything in scope fits the message (`wholeOf`), no such search is made.
So a quote is `{ document, quote }`; no address is sent.

**f4. Form and bounds of `quotes`.** `fields` (values.ts:41) refuses a field that it doesn't know and one that is lacking, so the parser takes a turn in either form, with and without `quotes`. This answers the paper's "not looked up". At most 20 for a turn; they count into `ASSISTANT_LIMITS.before` and pass `frontMatterCarries`, or a device could send any amount. `judged` takes them out where the job is `null`, so `askedNow` needs no change, and nothing of the old way is told them. The digest of what was shown stays made of what was sent.

**f5. W. An expunged turn stays in two places, and the paper mends one.** `removesTurns` (as/expunging.ts:175-213) leaves `exchange`, as the paper says. It also leaves `result`, whose `searched.words` and `unsearched` would then have the former question's names, word for word. So there:
- drop `exchange` of the answer worked at;
- put `searched: { withheld: true }` into a kept `result` that has `searched`, and leave its sentences. By (b)'s form, the notes of those sentences stay.
One case for a run at work, one for an answer that waits for its device. The other ways are covered: `lostSome` and `removesFrom` go through `resultWithout`, and `toldTo` asks `seesAsked`.

**f6. What is searched must be one text everywhere.** The former question goes into `searchedFor`, and also into `searchedFurther` (it compares with `soughtIn(question)`; else it searches the old words again) and into `asked` of `isShown` (exchange.ts), or an AI's word that leans on the former question is held back. The tests for time, `mayBeMore`, `notAnswered` and the check's `asked` go by the new question alone: agreed.

**f7. Former lines in the message.** A line counts as a former one where it is of the quote's document and stands in the quote. Only those that stand in **this** message are named: in the second message the papers are others. Where none does, the sentence on lines is left out. "No line of these papers was shown for it" goes out: it would be untrue of a line that was shown and has merely not been found again.

**f8. A turn lost under way** begins the search anew, and its looks are counted again (`askedSince` blanks what each was asked, so `recordLooks` knows none). A long search may then end as `bound`, which the member is told. That is how it stands today. No change.

**Claims that hold:** `tellable` judges a turn whole; `lostSome` drops `exchange`; the job's `before` is the wrong place for former lines; the count of turns that go is true once `judged` keeps the last run's turns alone.

## (g) Another amount or day under the same number

**g1. W. Not every figure that `hasTwo` takes for money is money.** The fourth pattern of `MONEY` (aj/amounts.ts:47) takes a bare figure in thousands. "Contract C-7731 Acreage: 12,500" would be told as "C-7731 also stands beside other amounts", which is untrue. For (g) only the first three count: behind "$", or before "dollars" in figures or in words. `hasTwo` itself stays as it is. A table's bare figures are missed: a tradeoff to take.

**g2. W. The papers under it would have no name.** `namesIn` (ui/ai conversation.ts) asks names for `result.sentences` alone, so each would read "a document". Add the sentences of `searched.also`. They don't go into `wordsOf`, so they are no part of what is given back as said.

**g3. W. No sentence under it may stand bare,** by (b). Instead of a second set of notes: a sentence that the check wouldn't show alone isn't shown here, and is only counted. One that fails as `quote_not_read` is neither shown nor counted. Nothing of `also` stands where a sentence of the answer was left out (`isAll` false), where `answers` is `null` or "none", or where `searched` is withheld.

**g4. W. `searched.numbers` and its line go out.** They weren't asked for in (g). And the line can be untrue: `numbersOfMatters` takes the number of a resolution, an ordinance, a permit or a claim too, so a resolution that approves contract C-20, beside that contract, would be told as "more than one contract or case", when it is one matter. If Arch wants its point 1 built later: "These sentences stand under different numbers: {numbers}. They may be of one matter or of several."

**g5. Conditions 1 to 4 are agreed.** Numbers are compared in the form of `plain` (from-record.ts), amounts by their value, so "$1.2 million" and "$1,200,000" are one. "Other" means: in no sentence shown, its copies among them. The pages are those of `kept.first.papers` and `kept.papers` together, as for the next sentence (exchange.ts, `resultOf`). For days the wide `ABOUT_TIME` stays as the test; (c)'s is the narrow one.

**The member's words:**
- "In the pages read, {number} also stands beside other amounts. They may be for something else."
- "In the pages read, {number} also stands beside other days. They may be of something else."
- "Such sentences not shown here: {count}" (in place of "More such sentences in the pages read": by g3 there may be none above it)
**Form:** `searched.also: { number, of: "amount" | "day", sentences, more }[]`, three sentences in all. The count is of what the run read, and it goes with `searched`.

## The paper's own decisions
| Decision | |
|---|---|
| A reader handed in at the start, not the op | Agreed |
| Six kinds, and `meeting` and `hearing` | Overruled: d1, d2 |
| The day kept for each sentence | Overruled: for each paper, d5 |
| A date corrected later isn't mended in an old answer | Agreed: it is what the AI was told |
| Page and day in `restsShown`, for answers of the old way too | Agreed; those have the page alone |
| What begins as a request goes the old way, by a closed list | Agreed |
| The run changes its way by a fourth value | Overruled: e1 |
| Every question with a turn before it goes the new way | Overruled: f1 |
| The last question and its lines only, and never the AI's own sentences | Agreed |
| Former pages read by address, 10 at most | Overruled: f3 |
| Nothing that a device sends is believed | Agreed, and it holds with f3 and f4 |
| (g) without a search or an AI; no sum, no difference, no sign of warning | Agreed |
| (g)'s line on several numbers | Out: g4 |

## Its seven questions
1. **Is a meeting's or hearing's day the paper's day?** Overruled. A hearing: no. A meeting: only under its own name, to the member now, and to an AI as "meeting of 14 March 2051" once Arch says yes.
2. **Read the undrawn day without keeping it?** The better way, and Arch's to change. Not in this landing.
3. **Do the words of part 5 stand?** Those of (e) go out. Those of (f) go to Arch, mended: without "No line of these papers was shown for it." (f7). And since the question stands again behind the papers (`around`, laid.ts), "the question at the top" is unclear there: say "the member's question" and "the question before it". The change to the question for other words is agreed. Without a former question both messages stay as they are, to the letter.
4. **A request that only an AI notices, done from the record alone?** Falls away with e1.
5. **"Compare ..." and "Summarize ..." the old way always?** Agreed, by what a mistake costs.
6. **The member's words of part 4?** Agreed as they stand under (g) here.
7. **Requests and follow-ups in the next trial?** Nothing to build, and not ours to order. With e1 no request reaches the job, so requests need no trial. Follow-ups do, once Arch's words stand. Arch and Bob say when.

## Order
1. (a) to (c), then (d) first part, then (g), by one builder: all three open `AnswerSearched` and as/exchange.ts. 2. (e)'s list, at any time. 3. (f), after Arch's answer, on top of (e): it alone changes `VERSION`.
Suites for 1 and 2, once at the joint: substrate/time, found/ai-jobs, slice/answer-check, slice/assistant, edge/words, ui/ai, app/plane's types. fleet/agent, slice/run-kinds and intake/interpretation fall away until (f) or d8 is built.

**To Arch, in one message:** "meeting of 14 March 2051" in the title line (d1); e1 against its answer 1; the words of (f) as mended; whether an undrawn day is read or drawn (d8); the member's words of d7 and (g); that its point 1 waits (g4).
