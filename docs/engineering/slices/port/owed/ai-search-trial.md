# The search alone, on 200 questions: what came of it

1 January 2027, for Arch #41, by item [1382](../../../../harvest/rulings/1382.md). No AI was asked. The design is [answering](ai-answering.md), §3 and §6. An asterisk marks an inference.

**In short.** The pages needed were all handed over for 188 of 200 questions in the smaller record and for 186 in the larger one. Twelve misses at each size, so all but two, are one fault: a paper that bears only the contract's number was searched and found, and then put too far back. The bound of 2,000 passages lost nothing here, in a record of 10,077 pages.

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
- **The near twin's page came along in all 25.** Telling them apart is the AI's work.
- **Taken out:** mostly papers on the same firm about other work came up, which don't answer. Where the question held only a number or quoted words, pages with its ordinary words filled the message.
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

## 4. Faults, each with a mend that isn't made

1. **A number read off a page weighs too little.** Put the pages of such a number directly behind the page that it was read on. In all 12 the right number was the first of at most three, and on two pages only. To weigh it like a name isn't enough: by arithmetic on the stored results, those pages would still stand 7th to 45th in the larger record.
2. **A surname alone** finds too many pages in a large record. Search can't mend that by itself. Either the AI's other words (§3, step 5 of the design), or the member is told that the name is on 197 pages.
3. **The neighbours take the room.** Each page brings up to two others, so that in the larger record some 27 of the pages found went in, where often more than 100 were found. Give neighbours to the nearest ten alone, and the rest by themselves.\*
4. **28 papers are reached before 64,000 characters** in 103 questions of the smaller record and 77 of the larger. Short letters use up the count. Whether more papers may go in one message is a matter of what was tried with the AIs.
5. **Each search is slow:** 2.7 seconds in the smaller record, 3.9 in the larger, with four runs side by side on one machine, and a question takes about ten. That makes 26 and 41 seconds a question. Each search also counts how the text of up to 1,000 papers stands (`tallyOf` of `slice/find`), which one of the ten needs; I take most of the time to go there,\* but haven't measured it apart. The mend is a way to ask without the count, in the contract of `slice/find`.
6. **A Word file has no pages:** each paragraph is a passage. The bound of 2,000 is then reached in a far smaller record,\* and the step can bring only the paragraph after, not the one before, since `readText` goes only forward. The trial had PDFs alone.

## 5. What differs from the design

- `slice/find` orders by every word of a query, so "each rare one by itself" and "then any of them, nearest first" are one search here: what must be there, with the rest beside it.
- Bringing in `slice/find` needs a new dependency of `slice/assistant`, which the step leaves to whoever joins it to the driver.
- The message is counted as the jobs count it, with the numbers of the sentences.

## 6. What it can't show

- **How often members' own questions will succeed.** The questions are ours, and nearly all name a firm, a person, a number or a day. All loose words stood beside such a name, and that found them, not the words.
- **An Oakland record.** "Oakland" stands on 2 of the real pages and "Construction" on 16, so those names were rarer than they would be there. The invented papers are tidy and short.
- **Scans, tables of many columns, and Word files.** Nor whether the product's reader takes a real PDF's text as `pdftotext` does.
- **Whether an AI then names the right sentence** among some 38 pages.

The raw results are kept outside the repository, as the papers are.
