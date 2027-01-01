# The second look, the lines and the proof, read (Port B #31, 1 January 2027)
Read: everything after 09f8864093, and the whole path of a run asked as a job from `startRun` to `runProgress`, `answerTaken` and the panel. Branch claude/sm-b31-read-drive: **1f34d3e27d** (code, words, one new test file) and **b16816d5ea** (a comment of slice/run-states' contract). as/ = slice/assistant/src/.
**Verdict: SOUND with these.** Every new branch hangs on `work.job`, or on `searched`, which only such a run's answer has; `JOBS_OFFERED` is empty. I found no way by which somebody learns of a paper that they may not see.

## Mended
1. **Ruling 20 (weighs most).** To the second message an AI may well answer "none", meaning the new pages. With the first's sentences standing, the job makes `null` of it, and the member lost "some" and what was left open. Now: "none" with nothing more named leaves the first's "some", by all the pages read; one that never settles and names nothing more leaves the first answer as it stood. **Where it names something more and never settles, `null` stays:** the first's "some" might be untrue beside the new sentence. The papers ask for what stands, and that it isn't said to be settled; both are kept. Case: test/workers/second-answer.cases.ts, first.
2. **An AI was asked for other words with no look left,** so that nobody could search by them: a paid call for nothing. Case: the same file, second.
3. **An accusing word could be shown.** `checkJoiningWords` tells of the first sentence alone that fails, and two reasons are let through: a phrase of two sentences, the first unknown and the second accusing, passed. Such a phrase is dropped now. No case.
4. **Ruling 22: "The papers don't agree on this:" stood above sentences that don't differ.** With `differ` [0, 2] the sentence 1 seemed to be one of them, and so did any after the last; and both may be of one paper. Now each has "Another sentence here gives this differently." beneath it. This goes from Arch's draft (ai-answering-faults.md, 31): Arch may want to know.
5. **"Nothing found for: ..." was untrue** where only a sum or a count is missing, which the job puts in the same field. Now "No sentence here answers:". From the same draft.
6. **"More pages were found than were counted, and those weren't read"** was untrue where another word found those pages. Now "A search found more pages than it lists, so some may be neither counted here nor read."
7. **slice/run-states said that a run keeps one version of its instructions** but after a release; a second look gives three in turn. The comment says so.

## The rulings weighed
- **16: agrees.** ai-answering.md §3 (5) asks for other words "if something is left open", and the question for them has "the whole question" as a part left open. Where no page was found its sentence "A search found nothing" is truest. One asking, under the run's bounds.
- **15: agrees.** Where everything went in, there is nothing to search. A second look is also made where "some" only means that a sum is missing; the program can't tell the two apart, and it costs two askings at most beside the tries.
- **18: agrees, with mend 3.** pr.md now says what still passes: an accusing word of a language without a list, and a name that the AI thought of, both marked as the AI's.
- **22: changed (4).**

## Tried, and held
- **A loss, a limit or an expunging between or within the rounds:** both rounds' looks stand in `rests`, also pages that were only listed; any of them lost drops the whole `exchange` (papers, first answer, left pages, words) and the search begins anew. A search at work then finds its step gone (`stillAt`, `enters`) and writes nothing.
- **An AI's other words** are made of the question alone, since that message has no paper. Shown, they go with `searched` as soon as the member may not see something held.
- **Counts:** `{ withheld }` for whoever lost anything held, and the panel then shows what it shows of any answer with something left out. The flags without an id behind them are finding 10 of code-read-1.md; the second look adds none of another kind.
- **A reply against another message:** each stage sets `sent` to `null`, and `givesOut` sets it as the message goes out.
- **Hanging, looping, paying twice:** the stages go one way; six tries each at most; a loss begins anew, within the run's bounds; two `next` at once share the second search as they do the first.
- **Sizes:** the second message's papers and named sentences stay within 28 and 64,000; the job takes 40 and 120,000.
- **The panel:** "all the text that the assistant could look in" stands only where no field of `notRead` holds, field by field; after a second look never, since `withoutText` is `null` there. All in edge/words.
- **Today's runs:** `toldTo`, `orders`, `comesOf` and the panel's `bodyOf` do the same as before where there is no job and no `searched`.

## Left, none against merging
- A second search that a stop cut off after the run's last look doesn't take up what it had found (`mayLook` is asked before what is held is looked up). The answer then says that a search was cut. Rare, and nothing untrue.
- Where the first answer names sentences of all 28 papers, the second look has no room for a new one: its words are asked for in vain.
- A teammate who sees a run's conditions can tell by the versions that the first answer left something open (now in ruling 10).
- origin/main isn't taken in.

## Runs
Types of slice/assistant, ui/ai and slice/run-states, green. test/second-answer.test.ts once, passed. No whole suite. The old cases of slice/assistant, and ui/ai test/searched.test.ts (its title changed, what it asserts didn't), weren't run on the mended code: they are due with the suites. Needless runs: 0.
Another reading: not needed; the coordinator reads the two commits.
