# The sums of a document (decision 8), on claude/br-3b, in packages/found/rule-questions/contract.ts
Rule in its head: "every sum is answered for".
- `sumsIn(text, place): readonly { start, end, figure: Figure | null }[]`: every sum of money in a text, whatever it is called; `null` where money stands that makes no one amount.
- `sameSum(one: Figure, other: Figure): boolean`: one sum however written.
- `SumBeside<D> = { read: WordsRead<D>; said: string | null }`: a sum's own words (just the sum, by its place's extent) and what else it is in a member's words.
- `Laid<D>.sums: { each: readonly SumBeside<D>[]; through: ReadThrough } | null`: every sum of the document, the one laid among them, of whichever kind the document is; `null` for a question that takes no amount (for one that does, `null` is as read in part).
- `NotReadCode` more: `sum_unanswered`. `workOut` itself holds it: a sum that is neither an amount read in a passage of the same document before the same question nor has `said`, or that can't be read (said or not), leaves the question `not_known`. What is said of a sum holds wherever `sameSum` stands in that document.
For the checker (br-4b): run `sumsIn` over the document's words it carries; each sum found must be in some `sums.each` of a passage laid from that document (by `sameSum`, or for `figure: null` by its words), and `sums.through` must be `whole`; else the outcome isn't borne out. `said` is printed as the team's word.
The published form (br-4a) needs `sums` beside `elsewhere`.
