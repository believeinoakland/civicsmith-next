# The exchange in the product: the first three jobs

31 December 2026, by Arch #37. **For Bob to read. Nothing of it is in the product yet, and nothing is folded.** Four of the six tests held on fresh questions with `gpt-6-luna` ([the trials](ai-exchange-design.md), §16). They stand for three jobs of the Assistant. Reading a rule beside a record and working from a table wait for item [1325](../../../../harvest/rulings/1325.md) to be tried.

## 1. The jobs, and what a member sees

| Job | Test | Fresh questions right | What a member sees |
|---|---|---|---|
| Which documents speak for a claim, and which against it | `hard_sides` | 18 of 20 (534 of 539 documents) | Each document under "for", "against" or both, with the very sentences. Those that show neither are listed as read |
| Whether something else in the record could account for what a claim rests on | `investigate_no_account`, `investigate_account` | 20 of 20 | Another account in a sentence or two with its sources, or "nothing found", with what was looked in |
| What changed between two editions of a text | `hard_editions` | 9 of 10 | Each sentence as same, moved, reworded, changed, gone or new; of a changed one the words that differ |

All of it is a proposal, which a member takes, changes or leaves, as today. **They are still no jobs that Luna is found capable of:** ten or twenty questions don't show that, and it was told trial rules (§5).

## 2. Who does what

| Step | The program | The AI |
|---|---|---|
| **Before** | Collects the documents that the member may see and numbers their sentences. For editions: finds every sentence that stands in both. For another account: notes which case numbers and names each document has | For a claim, once 1325 is tried: says which of its words can be read in two ways |
| **Asking** | Puts the claim and what each answer means first, then the documents, then the claim again | Reads and judges, and points at sentences by number |
| **Reading the reply** | Takes any form whose meaning is plain. Sets in the quotes, finds the words that differ, names what was read | |
| **Checking** | Looks for what it can prove: a sentence that doesn't exist, two answers that clash, a figure that its source doesn't have. It puts right what it can | |
| **Sending back** | Only what it proved and can't put right: what stands, the one fault, both things that clash, the smallest change | Changes that alone, or keeps its answer and names the sentence that shows it |
| **At the end** | Keeps the best version of each part by its codes, and hands over with its code whatever still falls short | |

**Most answers need one call.** In the last run nothing had to go back in any of the 70. Looking for another account takes about five calls more, in which the AI searches the record as it does today.

## 3. When it doesn't come right

1. At most six tries, and it stops sooner when a try brings nothing better.
2. Then another AI, if the team has one whose privacy checks allow the material and which did better at that job. *Not built, and never tried.*
3. Then the member, with all that is good, and beside it each part that falls short, with what is wrong and its source.

**What none of this catches** is a wrong judgment that breaks no rule of form, such as a document wrongly set aside. In the last run that was 5 of 539 documents. No doubt is shown for it, since the AI's own second look was wrong 19 times in 20. The member's protection is that every document is listed with what was made of it, the ones set aside too.

## 4. Where it stands in the code

- **`found/ai-exchange`,** new: the rounds, the codes, the reading of replies. It calls nobody and stores nothing.
- **A new package beside it for the kinds of work:** each says how its documents are laid out, its form and its checks. The tests and the Assistant take the same one, so a test runs what members run (item [1310](../../../../harvest/rulings/1310.md)).
- **`slice/assistant`** drives it: it asks through its one seam, keeps the state so that a stopped run goes on, and turns the result into the proposals that exist today.
- **`slice/answer-check`** judges the words that an AI writes itself, as today. Here that is only the sentence on another account; all else is choices and numbers of sentences. So its checks needn't be moved, as the first design had feared.
- **`found/ai-gate`** asks these four tests through the new package. The pass marks stay as they are.
- **Kept of a member's run:** counts, codes, tokens and times, and no words.

*Tradeoff:* for a while there are two ways of asking an AI, the new one for three jobs and the old one for the rest. Moving all at once would build on jobs that haven't been tried in the new way.

## 5. The rules an AI is told

Luna was told trial rules (item [1316](../../../../harvest/rulings/1316.md)). In these jobs they differ from the approved 24 in three ways:

| Approved | Tried | Why |
|---|---|---|
| Quote each source word for word | Give the number of the sentence; the program sets in its words | A third of the faults that code could notice were bad copies |
| Use nothing from your own knowledge | The same, but for what everybody can look up and nobody disputes, and say so | It read that a firm is in San Francisco, and wouldn't say that this is in California |
| Four rules on searching | Left out where there is nothing to search | They speak of tools that aren't offered |

The product goes on telling the approved rules. The changes come to Bob together, at the end, and the jobs are then tested under the final ones.

## 6. What comes when

1. 1325 is built and tried, if Bob allows that run.
2. Bob reads this page. What he changes is changed, and it is folded.
3. The two packages are built, and the Assistant takes them in. Until the rules are final no team is offered these jobs in the new way.
4. The jobs that are most like these come next, each tried before it is built on.
