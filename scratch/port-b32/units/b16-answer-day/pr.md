# Answer check: a page's number beside a month is no day of a source

**The flaw (`n5at9k6yv`).** "Page 3 March 2024" in a source was read as stating 3 March 2024, so an answer could give a day that nothing read states. Now a day counts in a source only where its number and its month stand together, with no empty line between them, and the number isn't that of a page, an item, a section or the like. It is one rule with `found/ai-gate` (pull request 1295), whose label words it takes over.

**An override for some offices.** What `record_policy_override` says of itself now tells that the override holds for every office, and that one reaching only some can't be recorded yet and is to be left out (`nx4h7x`).

## Rulings (a session's; none is in Bob's words)

- **Only what was read is read more strictly.** A day that an answer gives must stand in a source by the stricter rule. "No 3 March meeting" in an answer keeps today's reading, so a true answer isn't refused for a word that looks like a label. Cost: an answer that itself writes "page 3 March 2024" still stands by a source that states 3 March 2024.
- **An answer may repeat its source's own "page 3 March 2024".** Such a place gives a key of its own, which bears out only the same said again. Cost: one more kind of key.
- **The place in the source decides, and not the words cut from it.** A quote that begins after "page" is still read with it, and a label at the end of a line above ("Number", then "15 July 2053" in a table) takes no day away. So each sentence of a source knows where it stands.
- **A dash with spaces, or a comma, ends a label's reach:** "Page 2 - 3 March 2024" holds 3 March. "Pages 2 and 3 March" and "pages 2-3 March" hold no day.
- **Of what is no day, the month and the year still count,** and its day of the week doesn't.
- **Nothing refused before passes.** The number after a month counts as before, so "3 March 17" still gives 17 March alone here. Cost: 3 March is not found there, where `found/ai-gate` finds both.
- **A true day right after a word such as "no" or "item" in a source is refused** ("there was no 3 March hearing"), unless the source states the day elsewhere. That is the cost of one rule with `found/ai-gate`.
- **The words of the override ask for no reason to be left.** A reason is kept only with an override that is recorded, so there is no place for one that is left out, and the sentence promises none.

## Tests

`packages/slice/answer-check/test/days.test.ts`, new: which days a source states, in one table; and through the whole check, that such a day is refused, also when quoted without its label or held by the record, while a true day and the source's own words stand. Then `slice/answer-check` and `edge/words`, both green.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
