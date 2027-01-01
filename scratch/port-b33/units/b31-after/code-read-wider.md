# Item 1415: the wider message, the words before the search, and Arch's four answers, read (412ca45093..d060caef96)

**SOUND.** No fault in the code that has to be mended before the suites. No code changed by me, no test run.

## What weighs, none of it against merging
1. **Places that stay empty** (d060caef96, for Arch). The AI's words bring eight papers at most, also where the member's own fill few of their 28. With three papers by the member's words and twenty by the AI's, 11 go in, where 37d0868907 took 23. The others are left for a second look, which comes only where the first answer leaves something open. The mend is two lines, in left.md. It is a share of the papers, so it isn't built.
2. **An AI with little room** (for Arch). 104,000 characters are some 35,000 tokens at 3 to a token. Nothing knows how much an AI takes; one below that ends the run as `too_long`.
3. **A paper without text is looked at twice.** `recordLooks` holds only what was answered, so `wholeOf`, gone through again after the words, asks anew for each paper refused with `text_not_read` and its like: at most 27 looks, only in a scope of at most 28 papers that doesn't fit. Ruling 34 corrected. Skipping `wholeOf` there isn't the small mend it looks like: `left()` would go on counting its looks as still to come, and the follow-up's shares and `mayLook` would be too large.
4. **`mayLook` before the first search goes by `left()`,** which counts held looks that are still to come. Were some held that are never asked for again, an AI's word could meet the bound by as many, and the run would end as `bound`, its answer standing. That needs a paper lost that only an AI's word had found, other words at the second asking, and looks used up to the last. Not mended.

## The points asked
1. **Stages.** No hang or loop: each leads to the next, and the asking is taken once whatever its reply. A declined, empty, cut or unfit reply goes to `search` with no word. A provider that is down has the run choose again or wait; `form_refused` and `too_long` end it, as for the question. A reply counts only against `sent`; after a loss, an expunging or a release, which make the message another, it is passed over. Paid twice only after these, within the calls left: with one left it isn't asked. All steps are `compose`, so that a question declined after the asking ends as declined still. Calls, minutes, tokens: as for any message; a run stopped there has no answer, as it had none before its first reply. `short` keeps it from asking.
2. **`nearestOf`.** The first filling has the same 28 papers, 64,000 characters, order, reads and searches as before, and nothing of it is taken out. Only where a bound is met may it be smaller, since up to 96,000 characters are looked at first to see whether all fits (ruling 32). Former lines first. The AI's lists come after, ranked over both sets; their new papers have eight places of their own (`size + more`), and then the member's get theirs back (28 + those the AI brought), 36 at most. The 50 reads are for all three; no page is read twice. Pages by either set are counted once; a page that came in as a neighbour counts as read. `isCut` for a word cut or not searched; `isMore` from both; the tally from whichever search told first. Each line under the answer holds; "That is all the text ..." can't stand after a search, since `withoutText` is `null`.
   Second message: 36 less the papers named, so that papers and blocks together stay at 36, under the job's 40; with 36 named nothing new goes in, and the first answer stands.
3. **Who learns what.** The words pass the same reading in `otherWords` (no figure of their own) and the same `isShown`, in the one branch of `exchanged`, before they are kept, searched or shown. They go with `searched` and with `exchange`. As at the second look, a name that no question has is forbidden to the AI and isn't caught by code (`rests_on_nothing` is let through).
4. **The quote:** four times a quarter of the bounds, so that its high end stays the bounds. Where all fits it is the most, not what comes (ruling 36). Requests and replies have `job: null`, and count as before.
5. **Teams today:** `JOBS_OFFERED` is `[]`; `asksAhead`, `prepares`, the bounds and the four askings hang on `work.job`.
6. **Old cases:** those in left.md, each look, list, order, version and place followed through the code. All hold.

## "Searched already, so give others: ..."
- **Both askings read whole, with and without a former question:** nothing clashes or is untrue. Before the first search there is no such line, since nothing was searched. Only words whose search was answered are told. The words that the member's question has stand there too; the last sentence still forbids other names and numbers.
- **Nothing out of a paper:** the AI that gave the earlier words had seen the questions alone, and a number taken out of a page or a former quote is no word of either question, so it is left out. No word of a second look is ever told: there is no third asking.
- **What leans on a former turn** stands in `looked` of `exchange` alone, which `lostSome`, `removesFrom` and `removesTurns` drop whole. The former question's own words are made anew from what is kept of it. The reply to a message given out before that is passed over by its id.
- **The bounds:** 139 looks left behind the list give a follow-up 40 searches and 50 reads, as ruling 40 says. `VERSION` "1": the job isn't on main yet, and without the line the pins stand.

The size: 104,000 reckoned characters leave 16,000 under the job's 120,000; the cuts of sentences over 1,500 characters, which the reckoning misses, take under 1,500.

## Rulings 30 to 43 against the code
They hold. 30, 32, 34, 36 and 38 got a tradeoff or a limit; 30, 35 and 37 were brought into one with 38, 41 and 43.

## Commit
Two pages of docs (ai-answering.md §7: a larger record takes one asking more; b31-after.md: `searched`). Needless runs: none. Types weren't run again: the code is that of d060caef96 to the letter, where they passed.
