# Unit "parts": the new form of `found/ai-jobs`. Paper for its writers
Read at claude/sm-b22-parts, 31 December 2026; `ai-large-jobs.md` governs, with items 1344, 1342, 1338 and 1345. No test was run, no code changed. No question for Bob.
**In short:** every job gives a list of `Job`s, a function that makes the second list from the first one's answers, and one `resultOf`. A matter that today's form takes stays one job, with today's message. One that it refuses is cut. Only two editions has a second list. Tables stay one job.
## 1. The contract: what is new or changed (all else stays to the letter)
```ts
/** What there is too much of. `parts`: askings that a matter would need. `claim`: characters of a claim, with what is said of it
 *  and with the documents that it rests on, which every part is shown. `rests`: how many those documents are. `text`: characters. */
export type JobTooLarge = {
  readonly ok: false;
  readonly code: "job_too_large";
  readonly what: "documents" | "rows" | "columns" | "counts" | "text" | "parts" | "claim" | "rests";   // gone: "points", "sentences"
  readonly most: number;
  /** How many there are, so that a member can take `many - most` less. */
  readonly many: number;
};

/** What came of a job's exchange; `null` where no reply was taken. */
export type Came = Outcome | null;

/** A matter, made into jobs: the same jobs in the same order for the same things handed in. Each is an exchange of its own, in no
 *  order, side by side or one by one. A matter that fits one message is a list of one; with nothing to ask, the list is empty. */
export type Made<Result> =
  | {
      readonly ok: true;
      readonly jobs: readonly Job[];
      /** The second list, by what came of the first, in the order of `jobs`: always the same for the same answers. `null` until each
       *  of the first has ended (`Outcome.ended`); `[]` where nothing is left to ask. There is no third. */
      readonly more: (first: readonly Came[]) => readonly Job[] | null;
      /** The most jobs that `more` can give. Each job of either list takes one message at the least and six at the most (nxra50), so
       *  that before anything is sent it is known: from `jobs.length` to `6 * (jobs.length + mostMore)` askings. */
      readonly mostMore: number;
      /** What all of it came to, at any time: a job that is `null`, or isn't in its list, gave no answer, and its things say so. */
      readonly resultOf: (first: readonly Came[], second: readonly Came[]) => Result;
    }
  | JobTooLarge;

export type ForAndAgainst = {
  readonly papers: readonly ({
    /** `null` where no usable answer came, of the paper or of a piece of it (a fault says so), or where it has no words (none does).
     *  "both" stands with sentences of both sides, whatever a piece without an answer has. */
    readonly label: Side | null;
    /** Each word by whose plainest meaning the paper, or a piece of it, speaks for one side alone. Usually none. */
    readonly words: readonly { readonly word: string; readonly plainest: AiWords; readonly other: AiWords }[];   // was `word`, one or null
    // document, for, against, sums as today: `for` and `against` hold those of all pieces, in the paper's order
  } & Part)[];
  /** Which papers were read together, one list for each asking. A paper longer than an asking takes is in several. */
  readonly groups: readonly (readonly string[])[];
};

// RuleBesideRecord keeps its form. New in its words:
//  `rule`: also of a point that is "open"; where no sentence of the rule came for one, a fault `left_out` says so.
//  `record`: what shows that the case is one of an exception, where that decides; what was done may stand beside it.
//  `count`: that the days go against the label isn't remarked on. The sentence on `held` with `other` "count" goes.

/** `answered`: something else could also account for it. `not_in_record`: nothing that was read could. */
export type AccountOutcome = "answered" | "not_in_record";
export type AnotherAccount = {
  /** "answered" where one part found something with a sentence that shows it. "not_in_record" only where every document was read, at
   *  least one beside those that the claim rests on, every part says so, and no document is said to hold such a thing. Else `null`;
   *  where the AI said that it isn't its to say, a fault has `not_settled`. */
  readonly outcome: AccountOutcome | null;
  /** All that was found, in the order of the parts; `[]` where nothing was. `quotes` is never empty. `account` as today. */
  readonly finds: readonly ({ readonly account: AiWords | null; readonly quotes: readonly Quote[] } & Part)[];   // was `account` and `quotes`
  /** The documents of which a sentence stands in `finds` and that the AI says hold such a thing. */
  readonly accounts: readonly string[];
  readonly looked: readonly string[];
  /** The others: without words, or of which, or of a piece of which, no usable answer came. */
  readonly unread: readonly string[];
  /** As of evidence, each with the documents that the claim rests on. What shows only by two papers of different groups may be missed. */
  readonly groups: readonly (readonly string[])[];
} & Part;   // the faults and the open points of answers that found nothing, and of single documents (`other`)

// TwoEditions keeps its form. New in its words:
//  first[].label, second[].label: "gone" and "new" are said only where every sentence of the other edition that has no answer was
//  shown beside this one. Otherwise `null`, with the fault `left_out`, whose `other` is the edition that has such sentences.
//  first[].differ: of a piece of a long sentence, the places of the whole sentence that begin in this piece. `null` only where there
//  are no two sentences with other words.

export type NotCarried = "not_answered" | "at_fault" | "amount_unread" | "day_unread" | "order_unread" | "order_not_of_groups" | "not_calculated";
// in TableRecipe:
  /** Why `came` is `null`; `null` where it isn't. */
  readonly notCarried: NotCarried | null;
  /** Rows counted whose number in `column` is the sum of the numbers of the rows `of`, every one of them counted too. A fact of the
   *  table; it says nothing of whether the recipe is right. */
  readonly twice: readonly { readonly row: string; readonly column: number; readonly of: readonly string[] }[];
```
The five functions keep their inputs. `ruleBesideRecord` and `tableRecipe` have `mostMore` 0, as evidence and another account have.
### How a caller keeps and takes up the state
Kept: `{ first: State[], second: State[] }`, by their places in the lists.
```ts
const first = made.jobs.map((job, n) => takenUp(job, kept?.first[n] ?? null) ?? begin(job));
const came = made.jobs.map((job, n) => outcomeOf(job, first[n]));
const jobs = made.more(came);                                   // null: a message of the first list still waits
const second = (jobs ?? []).map((job, n) => takenUp(job, kept?.second[n] ?? null) ?? begin(job));
```
1. **A reply goes with its list, its place there and its message id.** Two parts may be the same to the letter (two copies of one paper), and then their ids are too. The id alone isn't enough.
2. **Nothing is lost or paid twice:** each state is written with its reply, as with one exchange. `more` is asked again at every taking up and never kept: ended states change no more, so it gives the same jobs.
3. **After a change of a document** `takenUp` lets go of just the parts whose words changed. The others stand: each was judged by what it was shown. A second list made of other answers has other messages, and `takenUp` drops its old states by itself.
4. **Stopped at a bound:** `resultOf(came, cameOfSecond)` at any time, with `null` or a shorter list for what was never asked.
5. Tests drive all five by one loop in `test/driven.ts`, in place of five copies.
## 2. What the jobs share
**One message where today's form takes it.** First the matter is laid out whole, by today's limits (40 documents, 120,000 characters, 20 points, 120 sentences an edition). If they hold, `jobs` is that one job. Only if not, it is cut. So 41 papers may come as two parts, and 40 as one.

**A part** (`src/parts.ts`): at most 28 documents and 64,000 characters, of claim, titles, lines with their numbers (the longest that they can get) and what the program adds. Documents without words are in no part. Numbers begin at P1 in each. At most **40 parts**; above that `parts`, with how many it would take. Before anything is cut: over 2,560,000 characters (40 x 64,000) in all is refused as `text`.

**A paper cut in pieces** (evidence; another account, but for those that the claim rests on). Only one that has no room in an empty part. Sentences are found over the whole paper first, so that a piece has the paper's own sentences. As many are taken as there is room for. Of the second half of these the piece ends before the last that is a heading; with none, before the last that follows an empty line; with none, where it is full. *A heading:* it begins its line and either starts with "Section", "Sec.", "Article", "Chapter", "Part", "Division", "Title" and a number, or "§"; or has 80 characters or fewer, no stop, colon, semicolon or comma at its end, and a capital or a number at its start. Each piece has the paper's title, and the AI isn't told that there is more.

**No answer.** `resultOf` puts, for a job that is `null`, an outcome in which each element has no value and the fault `left_out`. So "whose fault says why" holds for a part never asked as for one that failed, and no job has a case of its own for it.
## 3. The jobs
### Evidence
- **Whole:** claim and what is said of it; the question. Over 32,000 characters: `claim`.
- **Cut:** papers and pieces in the order handed in. Each goes into the part at hand while it fits, else a new part is begun; none goes back into an earlier one. The program's sums are made over the whole paper and stand in the piece that has their sentence.
- **Second list:** none. "Both" is asked about again within its own part (`Job.later`), as today; not where the two sides come from two pieces.
- **Joined:** a paper's sentences from all its pieces; the label is made of them by today's rule, where a piece without an answer counts for each side as a lost sentence does.
### Another account
- **Whole:** claim, question, and the documents it rests on, in every part. They, the claim, and twice the list of the matter's numbers and names: over 32,000 characters `claim`; over 14 documents `rests`. Within today's limits neither is asked.
- **Cut, by numbers and names first:** the keys of a paper are `idsIn` and `namesIn` of its text, without those that stand in the claim or in what it rests on (all share these). Keys in two papers or more are gone through: the fewest papers first; then numbers before names; then by the first paper that has it; then by the key's letters. Each joins the groups of all its papers into one if that fits one part, and is else passed over whole. Groups then go, in the order of their first paper, each into the first part with room, else into a new one. Pieces of a cut paper are groups of their own. In a part documents stand in the order handed in.
- **Second list:** none.
- **Joined:** as the contract says; `accounts`, `looked`, `unread` without repeats, in the order handed in. What it rests on counts as read where one part answered.
### Two editions
- **Whole:** `sharedBy` over both texts, so the program's `same` and `moved`, and today's `isAsked`: where one edition has nothing open, the rest is gone or new without an AI. Marks are those of the whole texts (E431).
- **Asked about:** each open sentence of both, each of the first that stands more than once in one edition, and each pair of which the words don't settle whether it was moved.
- **Shown with one:** itself and the sentence before and after it; of a pair, the same about its place in the second; of a repeated one, at most four of its copies: those of its own stretch first, then the nearest by place, the earlier before the later. And up to two open sentences of the other edition from elsewhere that are like it. *Likeness:* 2 x shared / (words of one + words of the other), by `stemsOf` and numbers; 1/3 or more; the greater first, then the nearer by place, then the earlier.
- **Order:** a stretch runs from one sentence that the program knows as `same` to the next. In it, its sentences of the first in order, each with those of the second behind it that are likest to it; one like to none stands behind that of the same share of the stretch.
- **Cut:** along that order, at most 120 sentences shown of each edition and 64,000 characters with the program's facts. A stretch that fits an empty part isn't broken; within a longer one the break falls before a sentence of the first, unless that empties the part. `as` and the marks of the second offer only what is shown.
- **Second list, from the answers:** (a) each "gone" where some "new" wasn't shown to its part, and the other way round; (b) two of the first from two parts that name one sentence of the second, with it; (c) a pair that one part names and another part, which saw both, denies; (d) a sentence of the first without its place, that one of the second names. A pair stands without asking again where the part that said "gone" or "new" didn't see the other sentence, and the label came with it. All that go in are asked in one job where they fit, else cut along the same order, filled up with those named together and then the likest. **At most as many parts as the first list:** they are some of its sentences in its order, with no more shown, and a greedy cut along one order is never longer than another cut of it. So `mostMore` is `jobs.length`, or 0 where that is 1. None of (a) to (d): `[]`.
- **Joined:** program, then the second answer, then the first. Two that still clash each get `contradicts_itself`, as within one part today.
- **"Gone" of a sentence** stands only where each open one of the second was shown beside it or has an answer; "new" likewise. So one failed part takes "gone" and "new" from all others that didn't see its sentences.
### A rule beside the record
- **Whole:** rule, record, days and holidays, in every part, by **today's** limits (40 documents, 120,000 characters, 300 counts), since a 21st point mustn't refuse what 20 may have.
- **Cut:** points with words, in order, 8 a part, or fewer where 8 with all the rest would pass 120,000 characters. One that doesn't fit by itself: `text`. R1 begins anew in each part.
- **Second list:** none; open points are asked about again within their part. **Joined:** by the caller's ids. A failed part leaves its points without a label, and touches no others.
- **Not built, so refused:** rule and record over 120,000 characters or 40 documents, and over 300 counts.
### A table
One job or none. Rows, columns and characters refused as today, now with `many`.
### What a member is told
| | None failed | Some failed or ended at a bound | All |
|---|---|---|---|
| Evidence | Each paper's label; "neither" is ordinary | The labels that came. The papers of the others by name, without one | No label; each named |
| Another account | What was found, one or several; or "nothing found", in how many groups it was read | What was found all the same. **Never "nothing found"**; which documents weren't read | Which weren't read, and nothing else |
| Editions | Every sentence | The program's own labels, and pairs that were named. No "gone" or "new" beside what failed; its sentences named | The program's own labels |
| Rule | Every point | The points that came, "the record doesn't tell" too, since each saw all of the record. The others named | The points, without a label |

An exchange that ended with a fault isn't a failed one: what is usable stands, and its fault beside it, as today. One stopped after a reply is taken by what it has. If the second list failed or wasn't reached, its pairs stand with their clash told, and its "gone" and "new" have no label.
## 4. Byte for byte
Unchanged for every matter within today's limits: evidence, another account, two editions, table, all messages. **Changed: the rule alone,** in `SENTENCES` (first message, asked again, open again), by two places:
1. *Item 1345.* `In "record" give each sentence of the record that shows what was done, with its day where a day matters; where an exception settles it, give instead each that shows that the case is one of the exception, and what was done may stand beside them.` (was: `give also each that ...`)
2. *Fault 1.* `For a row that is open give the sentences of the rule alone.` (was: `Give nothing for a row that is open.`)

`VERSION`: rule "2"; two editions "2" (the line below; its pin for a small matter stays); the others "1".
**Words to an AI that were never tried:** those two, and for two editions in parts, behind the question: `Of both editions only some sentences are shown: those that don't stand alike in both, and those near them. Answer for those that the form names, by what is shown.` It is needed because the question says "every sentence", and an AI may else take what isn't shown for gone. None for evidence, another account, points and tables. Never tried before this unit, and unchanged: the rest of `SENTENCES`; the table's "nothing".
## 5. The six faults, and item 1345
| | Where | Mend |
|---|---|---|
| 1 | `rule-beside-record.ts` `mend` empties an open row; `SENTENCES` asks for nothing | Words above. `mend` keeps the rule's sentences, and drops the record's and the count. `openAgain.takes` also takes an "open" that brings the rule's sentence where none stood. Still none: "open" stands, and `resultOf` adds `left_out`. It doesn't go back: three tries more could be spent on it |
| 2 | `another-account.ts` `resultOf` (`accounts`), `OUTCOMES` | `accounts` by a sentence in `finds`. One said to hold something, with none: in `looked`, with `left_out` and `other` the document, and no "nothing found". The two outcomes go from the result and from `edge/words`; the AI's form still offers them (tried words), and either gives `null` with `not_settled` |
| 3 | `carried-out.ts` `countedTwice`; `rule-beside-record.ts` `isAgainst` | `twice` only where **all** that make the sum are counted (a sum left out is taken apart into its own rows; `beneath` tells what is missing), with its column. Of a count that goes against its label, no `held`: neither the program's own nor the exchange's |
| 4 | `carried-out.ts` returns `null` in 7 places | It returns the reason; `madeBy` adds `not_answered`, `at_fault`. Checked in this order: answers, faults, amounts or days, order, `found/calc` |
| 5 | `compare.ts` `wordsApart` (`isCut`), `two-editions.ts` `resultOf` | Whole sentences are compared, put together from their pieces; a place is told beside the piece of the first in which it begins. What both begin and end with is taken off first. If more than 4,000,000 pairs of words are left, the middle is one place, cut to the two pieces |
| 6 | `laid.ts` `beyond` | `many`, everywhere |
| 1345 | `rule-beside-record.ts` `check` | A count whose days no named sentence tells of, or no count where a time in days is named, is a fault only where the label can rest on nothing else: one sentence of the rule, which sets a time in days and has no exception in it. Otherwise nothing goes back, and the count isn't shown. The program still adds the one sentence that tells of a day. A label without any sentence of the record stays a fault |

None is held for a run. For tables only the conditions are.
## 6. Files, sizes, pieces
| File | Now | After | |
|---|---|---|---|
| `contract.ts` | 319 | 365 | §1 |
| `src/parts.ts` | | 130 | sizes, the cut of a paper, batches, no answer, list of one |
| `src/laid.ts`, `sentences.ts`, `sums.ts`, `found.ts` | 342 | 385 | reading apart from numbering; `many`; a sentence's whole; headings |
| `src/for-and-against.ts` | 185 | 225 | |
| `src/another-account.ts`, new `src/together.ts` | 206 | 245 + 65 | groups by numbers and names |
| `src/rule-beside-record.ts` | 364 | 385 | a job for some of the points |
| `src/two-editions.ts`, new `src/editions-apart.ts` | 417 | 440 + 210 | order, likeness, cut, second list, join |
| `src/compare.ts` | 251 | 290 | fault 5; `risingOf` in n log n (it goes by every pair: 10,000 sentences are 100 million) |
| `src/table-recipe.ts`, `carried-out.ts`, `table.ts` | 836 | 870 | |
| `CLAUDE.md`, `edge/words` | | +25 | |
| Tests | 1,893 | 2,350 | `driven.ts`, `parts.test.ts`, `editions-apart.test.ts` new; old ones changed |

Some 1,000 lines written or changed in `src` and the contract, 550 in tests. Three writers in turn, on one branch, since all touch the contract:
- **A (650 lines):** the contract whole, `parts.ts`, `laid.ts`, all five as lists of one, `driven.ts` and the old cases, faults 1 to 4 and 6, item 1345, points in parts, words.
- **B (400):** papers in pieces, evidence, another account.
- **C (500):** two editions, `compare.ts`, fault 5. After A; B and C don't touch each other's files, but both start from A's.

Suites once, by the last reader: `found/ai-jobs`, `edge/words`.
## 7. New cases
`parts.test.ts`:
1. A matter at today's limit is one job with today's words (28 to 40 papers, 20 points); one past it is cut; nothing to ask is no job.
2. A paper is cut before a heading, after an empty line, or where it is full; its quotes stand at their places in the whole paper; a sum stands with its sentence.
3. Evidence: labels from two pieces (one side, both, none); a piece without an answer takes the label, but not from "both"; a part never asked names its papers.
4. Another account: a rare number keeps two papers together, one that all share does not, one in too many is passed over; equal keys go by paper, then by letters.
5. None, one and three parts find something; a find and a failed part; no "nothing found" with one unread, or with a document said to hold something without a sentence.
6. 41 parts, too long a claim, too many it rests on: each refused with `what`, `most`, `many`.
7. Rule: 21 points are 8, 8 and 5; a failed part leaves its own alone without a label; an open point has the rule's sentence, or `left_out`.
8. Rule: an exception with only what shows it has no fault, and no count is shown; a count against its label isn't remarked on.
9. Taken up from written states after each reply: the same messages, none twice, the same second list; two parts with the same words don't mix; a changed document lets go of its part alone.

`editions-apart.test.ts`:

10. 400 sentences with 0, 1 and 90 open: no job, one, several; the program's labels stand; only what is near is shown, with the line and the whole texts' marks.
11. A pair named by one part goes before "gone" and "new" of another that didn't see it; two that claim one sentence are asked again; what still clashes is told.
12. A second list with nothing in it, one job, several; never more than the first.
13. A failed part, and a failed second list: which "gone" and "new" go, and which stay.
14. A repeated line that stands 200 times, and a rewritten text without one shared sentence, are cut and end.

In old files: a long sentence with a word put in at a cut has its differing words, once; each reason of `notCarried`; `twice` with one part left out isn't told, and through a sum left out it is.
## 8. Old cases made untrue
| File | Lines |
|---|---|
| all drivers (`{ job, resultOf }`, `made().job`) | another-account 40-49; for-and-against 37-47; rule 44-53, 109, 213; two-editions 39-48; table-recipe 35-48, 289; table-figures 23-37, 91, 122; every-fault 18, 42 |
| nobody asked (`outcome.ended` "met") | another-account 129; for-and-against 214-217; rule 309-313; two-editions 286; table-recipe 289 |
| too much | another-account 182-184 (now `claim`); for-and-against 219-225 (41 papers and the 90,000 characters are cut); laid 77-88 (`many`); rule 317 (`many`), 318-320 (21 points are cut); two-editions 298-300 (cut); table-recipe 275-280 (`many`) |
| result's form | another-account 103-126, 139-143, 162-170; for-and-against 117, 136, 160, and wherever `word` is read from a result; table-recipe 150 |
| rule | 69 (words), 107 (pin, version), 137, 145, 179, 269 (`held`, rule of an open point); every-fault 30-44: its rule sets no days, so give it "within ten days" |
| two editions | version at its pin; 372-374 (`isCut`) |
| table | recipe 233-236, figures 140, 141, 144 (`null` is now a reason); figures 69-89: `[1, 7]` tells nothing, rows get their column |
| `edge/words` | `test/unmet-types.ts` 268-271 if a type is between packages |

`edge/words/src/words/codes/found-ai-jobs.ts`: **out** `points`, `sentences`, `for_a_member`, `for_the_evidence`. **In:** `parts` "Groups in which an AI would have to be asked"; `claim` "Characters of the claim and of what it rests on"; `rests` "Documents that the claim rests on"; `not_answered` "The AI didn't answer all of it."; `at_fault` "The recipe has a fault."; `amount_unread` "A cell to be added isn't written as a plain number or an amount in dollars."; `day_unread` "A cell isn't written as a day that the program reads."; `order_unread` "The program can't put these cells in order."; `order_not_of_groups` "Groups can be put in order only by their own cell or by what was worked out."; `not_calculated` "The program couldn't work it out exactly."
## 9. Decided here, as rulings, each with its tradeoff
1. **What fits one message today stays one message,** also above the sizes of a part. *Tradeoff:* 40 papers are read at once and 41 in two groups, though nothing shows that 40 do well.
2. **Rule and record may fill today's limits in each part of points.** *Tradeoff:* each repeats up to 120,000 characters.
3. **A paper too long for a part is cut also for another account,** which the design says of evidence alone. *Tradeoff:* two far-off places of it are never seen together; `groups` shows it.
4. **A piece isn't called one to the AI.** *Tradeoff:* it may take its end for the paper's end; no untried word is told.
5. **A part's documents begin at P1.** *Tradeoff:* two parts can have one message id, so that a caller goes by the place too.
6. **The second list waits for all of the first.** *Tradeoff:* the slowest part holds it up.
7. **A repeated sentence is shown with four copies at most.** *Tradeoff:* the AI may name the wrong one of many alike; the words are the same.
8. **"Gone" and "new" fall with any part whose sentences weren't seen** (1344 (2)), not only where the likeliest partner is there, as the design's §3 has it. *Tradeoff:* one failed part of eight leaves many sentences without a label.
9. **An open point without its rule sentence isn't sent back.** *Tradeoff:* a member may lack it, and is told so.
10. **A count that nothing named bears out is no fault where an exception may decide.** *Tradeoff:* where it doesn't, a slip in the days isn't sent back; the count isn't shown then.
11. **A second list too long for one part is cut, and there is no third.** *Tradeoff:* some "gone" and "new" are never seen together; the likest are, as far as there is room.
12. **What the AI names of the claim's own papers when it found nothing isn't handed on** (`quotes` had it). *Tradeoff:* none seen; nothing hung on it.
## 10. What the design has wrong, and what is held
1. "Over 300 counts, fewer points go into a part" mends nothing here: days are counted between those of the record, which each part has whole. 26 different days are refused still. It holds for the finding step alone.
2. Labels of its §3 on failed parts and ruling 1344 (2) differ (§9.8). The ruling is taken.
3. "It alone can be asked again": an exchange that ended has had its tries, and `takenUp` gives it back ended. A caller may drop its state and begin it anew; nothing here does so by itself.
4. `slice/assistant`'s paper (`paper-read.md` §5.2, §1.3) goes by 40 documents, 120,000 characters, and `account` beside `quotes`: now by the refusal, and by `finds`. The gate reads `finds[0]`, and "for a member" is `null`. Tell both.
5. Its table of costs counts one call a part. By nxra50 it is one to six, and the member is told both ends.

**Held for a run:** conditions for tables; the finding step (so long rules, and over 300 counts). **Arch's:** folding `b7szx9` once this is built ("refused whole where it holds more than can be asked in one message" becomes what §2 and §3 say; that papers were read in groups; "gone" and "new" by every part). `JOBS_OFFERED` stays empty.
