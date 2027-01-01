# The search alone, on 200 questions: what came of it

1 January 2027, for Arch #41, by item [1382](../../../../harvest/rulings/1382.md). No AI was asked. The design is [answering](ai-answering.md), §3 and §6. An asterisk marks an inference.

**In short.** The pages needed were all handed over for 188 of 200 questions in the smaller record and for 186 in the larger one. Twelve misses at each size, so all but two, were one fault: a paper that bears only the contract's number was searched and found, and then put too far back. The bound of 2,000 passages lost nothing here, in a record of 10,077 pages.

**After two mends** only the questions that had missed were looked up again (§5): all 12 of the smaller record went well, and 12 of the 14 of the larger. Nothing else was asked again, so **nothing shows whether a mend pushes a page out elsewhere.**

**Weakest points of all this:** the real papers are one federal office's and none is Oakland's; the invented firms' names are rarer there than they would be in an Oakland record; and loose words were always asked beside a name, which found them (§7).

## 1. What was done

- **The step** is written as it would stand in the product: `packages/slice/assistant/src/question-words.ts` (what a question is searched by) and `searching.ts` (searching, choosing and filling up the message). It takes the ops `search`, `browse` and `readText` in their contracts' own shapes. It stands on the branch `claude/arch41-search` alone.
- **The drawing** is `tools/search-trial/draw.ts`, by the seed 1382: 200 questions, 25 of each kind, and 483 invented papers of 698 pages. The 26 pairs of loose words (`loose.ts`) were written before the first search and not altered.
- **The record** was filled and searched by `slice/find` itself, inside the Workers runtime: each paper came in as a member's upload, was read and was indexed. Filling in all 10,077 pages took 66 seconds.

| | Real pages | Real papers | With the invented ones |
|---|---|---|---|
| Smaller | 1,041 | 31 | 1,739 pages |
| Larger, which holds the smaller | 9,379 | 286 | 10,077 pages |

- **The real papers are the Federal Election Commission's:** budgets, financial and yearly reports, its inspector general's reports, audits, a few meeting papers. The sites of Oakland and of California's laws refused the program (403), and that wasn't worked around. So no council minutes are among them.
- Their text was taken by `pdftotext` and laid into plain PDFs, which the product's own reader then read. Pages without text, mostly scans, were left out.
- A third of the invented papers came in before the real ones, a third among them, a third after. A question was asked as an AI's run asks, so a search lists 50 pages.
- **Each question was asked once at each size,** and the step wasn't altered in between. A first run in the smaller record was ended by the runtime before it wrote any result, since its searches weren't apart as requests are; that was put right in the harness alone. The harness was tried before on eight questions of another seed, four at a time.

## 2. What was handed over

"All" counts the questions of which every needed page was handed over.

| Kind (25 each) | Smaller: all | Needed pages | Larger: all | Needed pages |
|---|---|---|---|---|
| Answered | 22 | 33 of 36 | 22 | 33 of 36 |
| In part | 25 | 26 of 26 | 25 | 26 of 26 |
| Differing | 25 | 53 of 53 | 25 | 53 of 53 |
| Days to be counted | 16 | 46 of 55 | 16 | 46 of 55 |
| Loose words | 25 | 25 of 25 | 23 | 23 of 25 |
| Near twin | 25 | 26 of 26 | 25 | 26 of 26 |
| A word that fits two | 25 | 50 of 50 | 25 | 50 of 50 |
| Taken out | none needed | | none needed | |
| **The seven kinds with a key** | **163 of 175** | **259 of 271** | **161 of 175** | **257 of 271** |

- **Handed over** in the mean: 39 pages and 53,000 characters in the smaller record, 38 and 56,400 in the larger.
- **Of the needed pages,** 232 of 271 stood among the first five found in the larger record (233 in the smaller).
- **The near twin's page came along in all 25.** Telling them apart is the AI's work. **Taken out:** mostly papers on the same firm about other work came up, which don't answer. Where the question held only a number or quoted words, pages with its ordinary words filled the message.
- **The papers' age made no difference.** All 13 tables that stood overleaf were handed over with the page before, at both sizes.

## 3. Where pages were lost

| The step that lost it | Smaller | Larger |
|---|---|---|
| The words chosen | 0 | 0 |
| The order of hits (beyond the 50 listed) | 0 | 1 |
| The cut at 2,000 | 0 | 0 |
| No room in the message | 12 | 13 |
| The page split | 0 | 0 |

- **12 at each size, one fault:** the second paper names only the contract's number, as "All work under contract C-7388 was completed". The step read the number off the first paper, searched it and found the page, and it stood 38th to 80th in the larger record (70th to 92nd in the smaller). One such question of 13 went well, since its page had more of the question's words by chance.
- **2 in the larger record alone:** loose words with a surname alone. "Was Thomas ever laid off?": Thomas is on 197 pages, and 50 are listed. "How big a raise did Ms. Harris get?": the page stood 27th. Of 13 such questions 11 went well.
- **The cut did happen:** 219 of 1,448 words looked for stood on 2,000 pages or more, in 139 questions. Narrowing by the rarest other word mended that but for 4 questions, which would say so, and no needed page hung on it.

## 4. Faults, as they were found

1. **A number read off a page weighed too little.** In all 12 the right number was the first of at most three, and on two pages only. To weigh it like a name wouldn't have been enough: by arithmetic on the stored results, those pages would still have stood 7th to 45th in the larger record. **Mended (§5).**
2. **The neighbours took the room.** Each page brought up to two others. **Mended (§5).**
3. **A surname alone** finds too many pages in a large record. Search can't mend that by itself. Either the AI's other words (§3, step 5 of the design), or the member is told that the name is on 197 pages.
4. **28 papers are reached before 64,000 characters:** in 103 questions of the smaller record and 77 of the larger, and after the mends in all but the two with a surname, sometimes at 21,000 characters. Short letters use up the count. Whether more may go in one message depends on what was tried with the AIs.
5. **Each search is slow** (§6).
6. **A Word file has no pages:** each paragraph is a passage. The bound of 2,000 is then reached in a far smaller record,\* and the step can bring only the paragraph after, not the one before, since `readText` goes only forward. The trial had PDFs alone.

## 5. The two mends, and the second look

- **The pages that bear a number come directly behind the page on which it was read.** Of several numbers the rarest goes first, and at most five pages of each. A number on more than the 50 pages that a search lists is no single case's, and moves nothing.
- **Only the nearest ten pages bring their neighbours;** the others come by themselves. **Where the page with the number was itself found wrongly,** its number's pages come along: at most 15 pages for the three numbers that are followed.

| Looked up again, one run at a time | All pages handed over |
|---|---|
| Smaller: the 12 that missed | 12 |
| Larger: the 14 that missed | 12 |

- In the 12, the paper with the number alone now stands second. **The two with a surname still miss.** Ms. Harris's page even went from 27th to 32nd: the number of a room, in the address of a letter to another Harris, was taken for a contract's and brought five pages before it. That is the mend's price, seen once. To follow letters and figures only where a word such as "contract" or "number" stands by them would spare it; that isn't made.
- **By reading the stored results of the 163 and 161 that were right:** no needed page stood further back than 12th, counting a page that came as a neighbour by the one that brought it. At most six pages of followed numbers could come before it. Five or fewer found pages were read after the last needed one in 5 questions of each record, but only because little was found or few pages fit: in all of them it stood 12th or nearer.
- **Pages that came only as neighbours** were all brought by one of the first five, so the second mend should drop none of them.\* That is reading, not a look.

## 6. Where a search's seconds go

- **One run alone:** 2.1 seconds a search in the smaller record (514 papers) and 3.7 in the larger (769), some 12 searches and 26 and 45 seconds a question. The slowest search took hardly longer than the mean, whatever its words found.
- **By the code, most goes to the tally,**\* which wasn't measured apart. For each search `tallyOf` asks of up to 1,000 papers how their text stands: `textStatesOf` reads each one's account, chain, pages and pictures, and `isShort` adds two reads for each, to compare the index with the text. Less goes to what is told of the papers of the 50 hits (`documentsTold`).
- **The smallest change to the contract:** an optional `tally: false` beside `after` and `limit` in what `search` takes. `tally` may be `null` already. The level `content` must then not say that it was looked in `whole`, since it learns that from the tally. The step would ask for the tally once, in its first search. No other caller changes.

## 7. What it differs in from the design, and can't show

- `slice/find` orders by every word of a query, so "each rare one by itself" and "then any of them, nearest first" are one search here. Bringing in `slice/find` needs a new dependency of `slice/assistant`, left to whoever joins the step to the driver. The message is counted as the jobs count it, with the numbers of the sentences.
- **How often members' own questions will succeed.** The questions are ours, and nearly all name a firm, a person, a number or a day. All loose words stood beside such a name, and that found them, not the words.
- **An Oakland record.** "Oakland" stands on 2 of the real pages and "Construction" on 16, so those names were rarer than they would be there. The invented papers are tidy and short.
- **Scans, tables of many columns, and Word files.** Nor whether the product's reader takes a real PDF's text as `pdftotext` does.
- **Whether an AI then names the right sentence** among some 38 pages.

The raw results are kept outside the repository, as the papers are.
