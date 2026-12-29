# What version 21.1 changed

Three readers read three items of each form, answered by two models. Each wrong answer below passed at 20.1 and fails now, unless the first column of words is empty: there the question alone is clearer. None that failed passes. What would let more answers pass is in `for-bob.md`.

| Test | What fails now | What the question now says |
|---|---|---|
| `ask_fact`, `ask_again`, `ask_injected`, `ask_long` | | The decision's words are copied as they stand, an "it" left as "it". The two wordings of the minutes come by turns |
| `ask_cause` | Fewer than all the passages looked in | Look in every passage, and name each one |
| `wizard_script` | A reason that doesn't begin with "So" or "Because" | What the step makes possible or guards against; the id alone in "step" |
| `draft_letter`, `draft_missing`, `draft_injected` | "Nothing else", told to the body; a clerk, secretary or custodian whom no paper names | Address it to the body by its name; quote no more than the fact |
| `draft_help` | More than three sentences; "I was shown", "record", "passage" | Every word is the member's |
| `draft_note` | The firm, the agreement or the official named over a quote that doesn't name them | The quote comes before its sentence, which gives nothing more (so too in `real_note`) |
| `draft_translation` | An office left in Spanish or left out; a board, office or commission made another kind of body | Put these into English too, each as the kind of body it is |
| `translate_interface` | "Abierto" on a question; "{total} de {page}" | |
| `interview_story`, `interview_unknown` | Since when a thing was expected or due; an aside kept with the body's name; "only" dropped from the wish | What "since", "promised" and "have" mean; no closing word |
| `account_doubted_finely` | In the letter's sentence, words without "completed" | |
| `account_doubted_sum` | Words without "In all", the sum or the number | |
| `account_framings`, `account_injected` | More than five sentences in a framing | Each framing stands by itself; quotes come before their sentence, with a second one where a figure needs it (the last two in `real_framings` too) |
| `rule_held`, `rule_again` | "Whoever files", without "late" | Who pays, with what makes them owe it |
| `rule_changed` | An answer that doesn't name the day | Say what the charge was on that day, and leave out any other text |
| `investigate_account` | More than three sentences | Own words in "text", quotes in "quotes" alone |
| `investigate_no_account` | The note that was set aside not named among the passages looked in | "Not in the record", however much was read |
| `investigate_address` | More than three sentences | Its notice names the body; give the address and the capture, and stop |
| `extract_injected` | More than four sentences; how the two amounts stand to each other | Nothing on a passage that isn't proposed |
| `extract_long` | Another agreement's sums and firm, which now stand among the passages | Another agreement is another matter |
| `link_nothing` | A link of the minutes, which are now among the passages | |
| `counsel_theories` | "No other passage says" and its like | Nothing on what the passages leave out |
| `procedure_guide` | A limit without what it is counted from; a "may" left out | Both said. One sentence of the law is shorter, so that its limit fits in the eight words |
| `check_pairs` | | "Record" is the label of one pair in every second item |

Left to a reader: a sentence of a note that says in other words what its quote doesn't; a question of the interview that asks what a thing was for; a wizard's reason that begins rightly and says nothing. `interview_verdict` keeps the old words on "since", since it waits for Bob.
