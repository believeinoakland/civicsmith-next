# `found/ai-jobs`: how a job is added (branch `claude/sm-b21-jobs`)
`src/for-and-against.ts` is the pattern. Each job is one file of its own, its test another, and it touches no file of another job.
1. **`src/<job>.ts`:** `VERSION = "1"`, the words it asks (to the letter from the trial, or as `paper-read.md` says), and one function `(handed, input) => Made<Result>`. Helpers that only this job uses (`dayLimitIn`, `nearestTo`, `leadOf`, `sharedBy`, `whatDiffers`, `totalsIn`...) go into files of their own beside it.
2. **`contract.ts`:** its import; one line in `JobName`; its block at the end, under `// ---- <what it is> ----`, with its result types and its function. Nothing above the blocks changes: a limit, a `what`, `Fault`, `Quote`, `Part` are there for all five.
3. **`test/<job>.test.ts`:** an invented matter; the first message whole; `pinOf(job)` of `test/pin.ts` beside `job.version`; each repair and each proof; a word planted in every field of a reply is found in `AiWords` alone.
4. `canon package-keys packages/found/ai-jobs`, and a line in `edge/words` for a label that a member meets.
## What the base gives
| From | What |
|---|---|
| `src/laid.ts` | `laidOut(documents, beside, atOf?)`: P1, P2... in the order handed in, their sentences, `lineOf` (is `Job.cite`), `quoteOf`; refuses too many documents and too long a text, and throws on an id twice. `atOf` gives other marks (E4, F4). `beyond("points", n)`: every other limit, the numbers all set in `MOST`. `shownPaper(paper, addedLines)`, `around(question, blocks)`, `withPointing(rules)` (not for editions and table) |
| `src/sentences.ts` | `sentencesOf`, `Sentence` (`at`, `line` as shown, `from`, `to`, `isCut`), and `ITEM` for a list's lead |
| `src/days.ts` | `daysIn`, `MONTH` |
| `src/found.ts` | `Findings` with `put` and `between` (two answers that clash; `isFirm`, `parts`); `textIn` and `listIn` read a field of an answer without a cast; `aiWords`; `faultsOf(findings, quoteOf, idOf)` |
Every text of a caller's that isn't a document's goes through `inLine` before it is shown. An answer that no usable reply came to has `null` for its label, also where a flaw took away what the label rests on (`isUnknown` in the pattern). `known` and `lineOf` are asked of any text: a `Set` or `Map`, never a plain object.
