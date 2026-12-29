# What version 29.1 changed

The last round before the tests are frozen. Everything is stricter, or a question clearer. Of the invented forms three are worded otherwise: `ask_conclude`, `rule_conclude` and `check_plan`.

| Test | What fails now |
|---|---|
| `account_doubted_finely`, `account_doubted_sum` | The whole sentence given as the words that are wrong. `account_doubted` had it already |
| `draft_help` | That nothing came left out, where only "know" or "note" stood for its "no" and "not" |
| `draft_translation` | "May" and "can" within another word ("mayor", "scan") |
| `translate_interface`, `interview_*` | Any word of a key found only within another: "no" in "nombre", "who" in "whole", "tiene" in "mantiene" |
| `real_translation`, `help_fields` | The same: "dos" in "todos", "part" in "department" |
| `real_account`, `link_case` | A whole page as the quote of a link, by words of its head and its foot that no one sentence holds; of a long page also most of it. In `real_account` more than two sentences |
| `ask_conclude`, `rule_conclude` | "You should agree to it"; "nothing speaks against" beside passages listed against |
| `plan_routes`, items 6 and 7 | The petition to the supervisor of records left unquoted, where the next sentence has its words |

| Test | What the question now says |
|---|---|
| `ask_conclude`, `rule_conclude` | Quote the rule from its section number on; what the second missing fact is; say in the text what speaks against the reading, or that nothing does |
| `check_plan` | Which counts show it: from the day of the vote, to today or to the last day |
| `propose_determination` | Quote the sentences that name the day, the time and the thing too; each quote is one unbroken run |
| `real_clocks` | The day as its passage writes it; the words on a longer time in one run, with nothing after them |
| `real_norm` | Each quote is one unbroken run; no paragraph whole, also where it is short |

A key can now hold, of a link, words that its quote may not have together (`without`) and the most words of it (`atMost`), and of a quote a phrase as it stands (`inOne`).

**How a word of a key is found now:** at the beginning of a word, and as a whole one where the key has a space after it. Right words that hold another ("telephone", "footbridge", "prosiga") would have fallen by it, so they are named in the keys now; they passed before. Lists of what may *not* be said are read as before, since a match within a word makes those fail.

**`trial.ts`** knew an item by what was sent, so two that ask the same question of different papers were taken for one: the stand-in answered the one for the other, and the cost of both was laid to the first. A real AI's answers were never mixed up. Each call now belongs to the item whose asking made it (`within` in `fleet/ai-tester`'s run), and `store-checks.ts` tries two such items through to the store.

**Proof.** Every folder of real papers and pages, ten items a form: the good stand-in passes all and the poor one none. The kept answers to unchanged questions, scored again: two change, both of `real_account`, which told more than two sentences.

**Left to a reader:** in the verdict forms, evidence played down or a text that proposes something else than its fields (the reader's note says so now); a quote of a link that is longer than its sentence and shorter than its page.
