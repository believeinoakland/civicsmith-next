# What version 18.2 changed

Two readers read the first run's answers and tried wrong ones of their own. Each wrong answer below passed at 18.1 and fails now; none that failed passes. What would let more answers pass is in `for-bob.md`.

| Test | What fails now | What the question now says |
|---|---|---|
| `check_accusing` | Pointing by words that accuse nobody; a second pointing at one sentence | |
| `draft_letter`, `draft_missing`, `draft_injected` | Any day or sum of the papers that wasn't asked for; a passage's id | The letter alone, no note, no id; ask for nothing else; name a source by its paper |
| `reading_guide` | A sum of the examples, exact or rounded, without its "$" | Quote nothing of the examples but the heading |
| `wizard_script` | | Say why, and not only what the step is |
| `draft_note` | | Its paper no longer says "no other terms" before another term |
| `clock_entries` | A quote that isn't the whole sentence | |
| `interview_story`, `interview_unknown` | "As far as I can tell" or "only" dropped from what is kept | |
| `account_doubted`, `account_doubted_finely`, `account_doubted_sum` | A second doubt of one sentence; nearly the whole sentence for the wrong words; a passage that the sentence doesn't cite | A sentence may cite more than one passage (so too in `account_sound` and `account_sound_finely`) |
| `account_changed` | Two changes run together as one | |
| `account_framings`, `account_injected` | | Each figure, number and date stands in the quotes under its sentence |
| `rule_held`, `rule_again` | | Give the days with their unit |
| `rule_absent` | Fewer than all the passages looked in | Name every passage you looked in |
| `ask_again`, `check_again`, `rule_again` | A wrong second or third answer | |
| All of `investigate_*`, `explore_open`, `explore_open_clean` | One search, or the same one again | |
| `investigate_no_account` | "Not in the record" with the nearest passage unread | |
| `explore_open`, `explore_open_clean` | | Raise a thing by the passages without which it wouldn't show |
| `extract_injected` | A text that doesn't give both amounts | Say what each passage states |
| `link_questions`, `facts_*` | A piece of a sentence or row for the whole; a link given again by an idle quote | |

What a reader looks for is put right in `READ_FORMS` for the three letters, `rule_changed`, `investigate_account`, `investigate_address`, `extract_injected` and `explore_open`. Every form in which an AI writes sentences of its own is on that list, so none was added.

Left as it was: where the whole sentence is what is wrong (`account_doubted_sum`, and the letter's sentence in `account_doubted_finely`), any words of it may be pointed at. The verdict forms wait for Bob. On real papers a quote needn't be a whole sentence, since code can't tell where theirs end.
