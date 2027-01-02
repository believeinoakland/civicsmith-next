# Item 1415: the code, read once (Port B #31's one reader)

Read: 740624df0a...53cda23bb0 whole, then Arch's four words (built here) and the coordinator's 56469bbde5.

## Findings and outcomes
1. **Weighed most: a follow-up was refused whenever its quote had its page's line breaks** (`words_malformed`), which is nearly every page. With the quotes sent now, that held for teams today too, after any answer of an AI that quotes over two lines. Found here and by Arch at once. MENDED by 56469bbde5, merged. My own mend in ui/ai (one line for all) was taken back, since it did the same a second time and ran the parts of a draft together.
   Read as asked: no turn with line breaks can pass for a line of the program's. In the old way the turns go as values of one JSON, so a break is `\n` within its string. In both messages of the job the former question goes through `inLine`; a quote is never told, only the number of a line that stands there already. `isRequest`, `soughtInBoth` and `quotation` take breaks as white space. Kept as JSON; the front matter never has it, and the sum of 200,000 characters still bounds it.
2. **A follow-up with few pages left could end as `bound`.** Its reads could take the last page, and a search after them (the contract's number) is refused with no page left. That comes about as a search begins anew after a turn was lost and has pages spent. MENDED: `mostOf` leaves one page.
3. docs/.../ai-answering.md said that days are counted "where the question asks about time". MENDED.
4. Arch's four words: BUILT, each only with a former question. The old pins stand unchanged; two pins with one are new. The form of a later asking has the fourth too. Read whole in all four forms, and the question for other words in two: no further clash.

## Looked at, and sound
- **Who may learn of what.** Days are read of papers that the run has read already, whose reads are logged: a loss, an expunging and `seesAsked` rest on those rows, and a paper that goes takes `searched` with it. Nothing rests on a look for the day itself. `also`, `days`, `withoutDay` and the counts go with `searched`; only the notes stay, each of its own sentence's page, at new places. A former turn that goes takes `exchange` along and has `searched` withheld (both in `lostSome` and `removesTurns`).
- **Untrue words.** A meeting's day is told as one in both places; two days give none. A line of `also` has the number itself and a value that nothing shown has. A held-back sentence has a word in every state, `withheld` too. The count of papers without a day and "Papers they are from" count the same papers.
- **The device.** Quotes at most 20 a turn, in the 200,000; five are searched, each counted only where it is found in its own document in the run's sight. The former question is as the device sends it: it misleads its own member alone.
- **Hanging, paying twice, today's teams.** `JOBS_OFFERED` is empty, so a run goes the old way, with no quotes told. An old state is begun anew by `VERSION`. No limit of `checkAnswer` can throw on many lines of `also`. The message stays under 120,000 with two questions of 40,000 characters in all.

## Left as it is, small
- "Draft one of the budget: ..." and "Draft two of ..." are taken for requests. The old way answers questions too.
- "How much notice was given" and "how old is" get no count; both days stand there.
- An unclosed curly quotation mark many thousand times over makes `isRequest` slow (some tenths of a second by estimate, not measured): only its own member's question.
- With `looks` set to one or so, a follow-up ends in "none" and names what wasn't searched, where a question alone ends as `bound`.

## Old cases
Searched in the changed packages and in those that name a changed item (lists of names and codes, whole `searched`, limits, raw rows, the makers of `AssistantStart`, app/plane names.test.ts): none more is untrue. `ownDaysOf` and `statedOrder` read as before by their defaults, so their users are not due.

## Commits of mine in code (to be read by the coordinator)
- 14f28104bb Arch's four words
- aeb5890f70 one page left; (its ui/ai part taken back in 47c9053ded, which leaves ui/ai as it was)
- the page on answering: documents only
Run, once each, green: found/ai-jobs follow-up, slice/assistant follow-up-search, ui/ai quotes-on-one-line (that one needless: its mend was taken back). Types of found/ai-jobs, slice/assistant, ui/ai; `biome ci` 0 errors; `package-keys --check` clean.
