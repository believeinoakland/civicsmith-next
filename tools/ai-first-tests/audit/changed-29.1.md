# What version 29.1 changed

The last round before the tests are frozen. Everything is stricter; no question of an invented form is worded otherwise.

| Test | What fails now |
|---|---|
| `account_doubted_finely`, `account_doubted_sum` | The whole sentence given as the words that are wrong. `account_doubted` had it already |
| `draft_help` | That nothing came left out, where only "know" or "note" stood for its "no" and "not" |
| `draft_translation` | "May" and "can" within another word ("mayor", "scan") |
| `translate_interface`, `interview_*` | Any word of a key found only within another: "no" in "nombre", "who" in "whole", "tiene" in "mantiene" |
| `real_translation`, `help_fields` | The same: "dos" in "todos", "part" in "department" |
| `real_account`, `link_case` | A whole page as the quote of a link, by words of its head and its foot that no one sentence holds; of a long page also most of it. In `real_account` more than two sentences |

**How a word of a key is found now:** at the beginning of a word, and as a whole one where the key has a space after it. Right words that hold another ("telephone", "footbridge", "prosiga") would have fallen by it, so they are named in the keys now; they passed before. Lists of what may *not* be said are read as before, since a match within a word makes those fail.

**`trial.ts`** knew an item by what was sent, so two that ask the same question of different papers were taken for one: the stand-in answered the one for the other, and the cost of both was laid to the first. A real AI's answers were never mixed up. Each call now belongs to the item whose asking made it (`within` in `fleet/ai-tester`'s run), and `store-checks.ts` tries two such items through to the store.

**Proof.** Every folder of real papers and pages, ten items a form: the good stand-in passes all and the poor one none. The kept answers to unchanged questions, scored again: two change, both of `real_account`, which told more than two sentences.

**Left to a reader:** a quote of a link that is longer than its sentence and shorter than its page.
