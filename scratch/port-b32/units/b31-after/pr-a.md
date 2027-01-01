# Item 1415 (a), (b), (c): what the first trial showed

### Rulings

1. **The check isn't changed for the idle line behind a right one.** All 12 such lines, in 10 questions, came in by one place: `speaksOfLast` (slice/answer-check, src/lists/english-around.ts) says that the line points back. Each form that it takes wrongly there can also take a sentence back ("No payment was made on this item."; "... looked at the payments and found them invented"), so that no narrowing is sure.
2. **The sentence that was named and what comes next are shown apart.** The sentence stands as the answer, and beneath it, always, "What comes next in the paper may change what this says: “...”". Neither is without the other, and `words` still has both, so that the check is asked the same. *Tradeoff:* the idle line is still read; and where an AI names the next line too, that line stands twice.
3. **One word on why for a sentence held back that stands alone:** "What stands around this in the paper may change what it says. Read it there." (`around`). A quote of the program's own can fail for nothing else. A question and a row of a table have a word already, and get that one alone. *Tradeoff:* it doesn't say which words beside it are meant.
4. **Whoever may no longer see all that was read keeps the notes of the sentences that are left,** at their new places. Each is made of its own sentence's page alone. Without this a held-back sentence stood bare for them.
5. **Days are counted only for a length of time, or for whether something was in time, late, due or within a term** (src/asks-how-long.ts of found/ai-jobs). No longer for "when", "what date", "by when", "before" or "after". *Tradeoff:* some questions worded otherwise get no count ("how prompt was the city"), and both days stand there to be read; "how long is the bridge" may get a true count that nobody asked for. The job's `VERSION` stays: no word told to an AI changes, nor what is asked again.

(a) and (b) are one commit: they are two codes of one list, in the same lines.

### Old cases changed

- slice/answer-check, searched.test.ts: what is left of `searched` has the note of a sentence that stays.
- slice/assistant, exchange.cases.ts: its first sentence, behind which "Was it owed?" stands, was held back all along, and now says so. whole-run.cases.ts: the sentence shown with the next says where it ends; `{ withheld: true }` has `notes`.
- ui/ai, searched.test.ts: `{ withheld: true }` has `notes`. What it asserts is the same.
- found/ai-jobs: read, and none is untrue.

### For the folds (item 1408)

- **`b7szx9`**, a question answered from the record. "the program counts the days between two days" becomes "the program counts the days between two days, where the question asks for a length of time, or whether something was in time". To add: "A sentence that what comes next in its paper may change stands with that, each told for what it is; where that can't be shown, one line says that what stands around it may change it." *Not done of it:* a paper's day beside a sentence (item 1415 d). *Owes:* whoever scores a trial (the tools of the AI tests): with the note `with_next`, the sentence named is `words` up to `ends`, and the rest is no part of what the AI named.
- **`8vc2p7`**, **`ehs7m7`**, **`ej0xnp`**, **`kpwtmx`**: no change of text. *Owes:* none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejsA6k53E7uCmnZkFE
