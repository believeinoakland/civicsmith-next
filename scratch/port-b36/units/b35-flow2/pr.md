# An answer says which sentence another replaces, where two amounts stand, and which of two contracts each sentence is on

Piece 2 of the AI flow (item 1433; `docs/engineering/slices/port/owed/ai-flow.md` §5), with the types that piece 3 needs. No team is offered the job yet, so no member meets any of it.

**What a member sees**
- A sentence that the AI says another here replaces stands first beneath that one: "The AI says that the sentence above replaces this:". Where anything stands between, the number is told ("sentence 2 replaces this"); where several may have replaced it, none is named.
- "Two amounts stand here for this. The other is in sentence 3. They may be for two things."
- Where sentences on two or three contracts answer one thing and the question names none: a heading for each number, each with its own fold.
- Beyond four sentences to be read with one, the rest folds.
- Whoever may see less than the run read still sees which sentence goes with which. They never see an old sentence without what replaces it, nor a heading or condition alone as if it answered.

## Rulings (technical; for Bob to overturn)
1. **That one sentence replaces another is told as the AI's word, and nothing is said of when.** No code can prove that it replaces all of it, and a change may hold only from a day to come. *Tradeoff:* more words than "This held before".
2. **The mark only falls, and nobody is told that it fell.** It falls where the old sentence answers or differs; where what stands against it only proposes (by its own words, by those of a line it is to be read with, such as "Recommended action", or by its papers' titles, an agenda's and a staff report's among them) or asks; where its paper is the later one, by the earliest day of each; where equal words stand in a second paper of which the AI said nothing. *Tradeoff:* some true marks are lost; "Read this with it:" stands then.
3. **Nobody is shown a replaced sentence without all that may have replaced it,** unless another entry for it is whole; and what stood only beneath sentences that went goes with them. *Tradeoff:* a member loses sentences that they may see. Their papers stay open to them; saying "replaced by something you can't see" would tell of the hidden paper.
4. **After a second reply, a replaced sentence of which it says nothing stays beneath what replaced it only if all of that is named again;** else it is "named at first". *Tradeoff:* it may go to the fold.
5. **Two amounts are told only where the question is about money and there are exactly two, one in each sentence, for one unit.** *Tradeoff:* three amounts, rows, ranges and percentages get nothing.
6. **Headings go by numbers that a word such as "contract" names.** None where anything ties two of them, as one sentence or title with both numbers and "renewed", a paper on the one that says it replaces the other, "1204-1" beside "1204-2", or "2051-014" beside "51-14". Two votes on one contract do get two headings; these say only where each number stands. *Tradeoff:* persons, and contracts without numbers, stand mixed, each with its paper's title.
7. **No days are counted from a day that only a replaced sentence gives.** *Tradeoff:* fewer counts.
8. **What is left for whoever may see less has a list only where it isn't empty,** so that nothing there or missing tells of what went.

**Told to an AI:** one field changes, `"with"`, in the words that Arch settled on 2 January 2027, 14:00 UTC. `VERSION` 7, with its pin. Nothing else told to an AI changes, but that the sentences said before now carry these same labels (`saidWithNext`), and there a replaced sentence stands behind all that is to be read with the one above it, or an AI would read a condition on the new one as said of the old.

## Where the code differs from the papers
- `slice/answer-check` exports two functions, `wentAlong` and `searchedLeft`. The papers had none: the same rule is needed where a member may see less, where our own check drops a sentence and where a question before is expunged, and it stands once.
- An entry in which only some lines may replace the old one comes out as two entries.
- A number with letters and a year before its last part ("C-2051-14" beside "C-2051-22") gives no headings: two amendments of contract C-2051 look the same.
- Any entry of `with` whose members have different numbers takes the headings away, also where two contracts need one common heading.
- `counted.at` is filled here; an older answer gets two empty lists (`ofNow`). `AnswerSearched.parts` and its `counted.at` are left to piece 3.

## For the folds
**`b7szx9`**, in "Answering a question from the record". In place of "Those that the AI says another sentence here replaces or repeats stand last, beneath a line that says that the AI set them apart. None that differs from another, or that may change another, is among them, and never all.":
> One that the AI says another here replaces stands beneath that one and is told so, as the AI's word; nothing is said of when. It isn't told so where it answers itself or differs, where what stands against it only proposes or asks, or where its own paper is the later one. What a sentence is to be read with stands beneath it, and beyond four the rest folds. Where the question asks for an amount and exactly two stand for it, each says where the other is, and that they may be for two things. Where the sentences stand under two or three numbers of contracts, cases or the like and no question names one, each number has its heading, unless anything ties two of them. Whoever may see less than was read is still told which sentence goes with which, and is never shown a replaced one without what may have replaced it, nor one that was only to be read with another as if it answered.

What the code does NOT do of it: nothing. Packages that still owe something by it: none for this piece (papers hardly read and the member's changes are pieces 1 and 3).

**`24z7dk`:** unchanged by this piece; a mark that falls is a doubt that changes nothing and isn't shown.

`docs/engineering/slices/port/owed/ai-answering-third.md` §2 quotes the field `"with"` as it was; `ai-flow.md` §4 and §5 still say "This held before". Both are Arch's pages and weren't touched.

## Notices met
- `nxkz54ejr` (`slice/assistant` `readRun`, flaw): closed by this landing, by `src/left.ts` of `slice/answer-check`, `asShown` and `removesTurns` of `slice/assistant`, and `bodyOf` of `ui/ai`.
- The three flaws on `found/ai-jobs` (`ProposedRecipe`, `sentences`, `RecordPaper`) aren't touched.

## Old cases changed (not run)
- found/ai-jobs: `from-record` (three empty fields, headings in the eighth case, `at`, the pin), `named-parts`, `clash-kept`, `counted-in-part`.
- slice/assistant: `exchange.cases`, `second-look.cases` (three empty lists). `standing-to` was changed and has passed.
- ui/ai: `replaced-shown` (one order of what is said to an AI, by the first reader; not run since).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcecL7iAcuTd7mCjezAG
