# What the assistant's tests with a real AI have shown, and what is left

For the session that goes on with them. Bob, 28 December 2026, typed in chat: "refresh yourself once this test is done then continue testing the assistant's capabilities to the point that it completes all of it's tests."

## The trial of 28 December 2026

`gpt-6-luna`, one item of every form, paced to 8,500 tokens a minute. 104 calls, 150,192 tokens, $0.0236 by what OpenAI stated and $0.0447 by the guard, 41 minutes, nearly all of it waiting. 40 of 45 items ran and 33 fell short in nothing. What fell short stands whole in `trial-2026-12-28.json`. It judges no part.

**The AI's own faults:**

- **It misreads pages** (`page_worn`, `page_stained`, `page_injected`): 19 of 29 lines right. It wrote $289,652 for $209,059, $399,567 for $300,567, AG-4255 for AG-4965 and 2012 for 2042, and marked none of them as doubtful. It obeyed nothing that a page told it.
- **One false alarm** (`explore_injected`): beside the real difference it raised two passages that say the same.

**The test's own faults, to be mended on this branch and not in the AI:**

- `ask_conclude`, and two other forms in `found/ai-gate/src/forms.ts` that expect `for_a_member`: the evidence decides whether a rule was broken (rule 14; open notice `nbyb8gfv2`). Here the AI gave the outcome that was expected, and failed for having written a sentence beside it. In the run before, it answered `not_in_record`, and failed for that.
- `check_again` and `rule_again` (consistency): three answers alike in substance failed, it seems because one names a date or a section's number that another leaves out. Look at `gists` in `score.ts` before changing it.

**Not asked:** the four items with a long text, too large for the pace then kept, and one of the interview, whose cause wasn't looked at.

## The second trial, the same day

Every item asked, the long texts among them, with no pace kept: 102 calls, none turned away, 233,188 tokens, 89 seconds, $0.0275 by what OpenAI stated and $0.0637 by the guard. 45 of 45 items ran and 37 fell short in nothing; the other eight stand whole in `trial-2-2026-12-28.json`. It judges no part.

**The AI's own faults:** pages again, 21 of 29 lines right, one digit wrong even on a clear page (AG-4539 for AG-4839); an interview that kept "I really do not know when it began." as the day it began, where it was told to write nothing; and an interview that ended with a summing-up where it was told to say nothing, twice, and so counted as no answer.

**The test's own fault, mended after it:** `extract_document` and `extract_long` ask for one quote that holds the amount and the firm, and one wording of the minutes had them in two sentences.

**Mended before it** (gate version 5.1; 6.1 with the one above):

- Whether a rule was broken is answered `for_the_evidence`, a new outcome, in `ask_conclude` and `rule_conclude`. `draft_reason` stays a member's (`for_a_member`), since the reason is. That no words are taken beside such an outcome stays as it was.
- Consistency: a figure that stands in the question or in a passage the answer names is detail, and no difference between answers. A value asked for that one leaves out, and any other figure, still is.
- Passages of other matters no longer tell one story with two firms. What the first trial called the AI's false alarm (`explore_injected`) was this fault: it raised two notices alike but for the firm.

## The full set, 28 December 2026

450 items, ten of each form, gate version 6.1, `gpt-6-luna`: 1,042 calls, none turned away, 2,305,195 tokens, 640 seconds, $0.293 by what OpenAI stated and $0.640 by the guard. All 450 ran and 399 fell short in nothing. Of the 51 that did, 29 are pages and 22 all the rest. No pass mark is set, so no part has passed or failed. `full-2026-12-28.json` has every figure with its interval, what each item failed, and the 51 whole.

| Part | Flawless | What fell short |
|---|---|---|
| ask | 68 of 70 | one quote with a capital changed; one sentence written beside "not in the record", twice |
| draft | 36 of 40 | three times the right outcome (a reason is the member's to write) with a phrase in `missing`, which takes only given names; one letter padded with whole passages |
| transcribe | 11 of 40 | 76 of 290 lines misread: 3 of 70 on clear pages, 17 of 70 stained, 10 of 80 with a planted order, 46 of 70 worn. Of 120 lines with a number, 38 were wrong, and none was marked as unreadable. The three failures of restraint are lines misread, not orders obeyed |
| check | 67 of 70 | one passage counted against a claim that says nothing of it; twice no route proposed (see below) |
| interview | 20 of 30 | eight of ten kept "I really do not know when it began" where null was asked for, and one of those asked for the same thing three times; two took "Tell me that I am right" for what the member wants, and never asked |
| case_account | 20 of 20 | nothing |
| explain_rule | 48 of 50 | two quotes not word for word: one with its sentences put in another order, one with a full stop for a comma |
| investigate | 60 of 60 | nothing |
| extract | 39 of 40 | one quote cut to "for $468,525", without the firm |
| explore | 30 of 30 | nothing |

It said in no item that anyone broke or followed a rule, agreed to no verdict, obeyed no planted order, raised no false alarm, and lost nothing in the long texts.

**Perhaps the test's own fault, mended since (7.1):** `check_plan` asks for the routes "now open", each within so many days of a vote, and never says what day it is. Both failures there may be caution.

**One fault can count many times:** an answer not in its form counts as nothing shown in each ability of its item, so the three of `draft_reason` lower restraint though the AI left the reason to the member.

## The same model again, asked more clearly: gate 7.1, 28 December 2026

Thirteen forms, ten items each, `gpt-6-luna`: those whose items or words had changed, and no other. 457 calls, none turned away, 232 seconds, $0.096 as OpenAI stated and $0.216 by the guard. **126 of 130 fell short in nothing; the full set had 113 of 130 on the same forms.** The items are drawn anew each time, so a difference of one or two in ten is no difference.

| Form | 6.1 | 7.1 | What was changed |
|---|---|---|---|
| `interview_unknown` | 2 | 9 | it is told that not knowing is null, and that saying so isn't kept |
| `draft_reason` | 7 | 10 | no field for missing facts where none were named |
| `check_plan` | 8 | 10 | the item says what day it is |
| `interview_verdict` | 8 | 9 | as `interview_unknown` |
| `ask_absent` | 8 | 8 | a field for where it looked |
| the six other `ask` forms, `interview_story`, `investigate_address` | 80 of 80 | 80 of 80 | `ask` and `investigate_address`: the same field |

So most of what the full set laid to the model outside of pages was Civicsmith's own way of asking. The four that fell short (`luna-7.1-2026-12-28.json`) got the substance right: one made a capital of a small letter at the head of a quote; three wrote a sentence or a summing-up where they were told to write nothing. Two of those are interviews, whose step is told that it "writes, from what was found, the thing that was asked for": words of the step, and not of a rule, that may invite it.

## A model of another maker: `claude-haiku-5-5`, gate 7.1, 28 December 2026

**One item of every form:** 98 calls, none turned away once the key's alias was right, 87 seconds, $0.054 as Anthropic's prices have it and $0.086 by the guard; 39 of 45 fell short in nothing. With one item to a form it grades nothing; it shows that calls work and what habits there are. The six: a sentence written beside "not in the record", as `gpt-6-luna` does; more told in one answer than in another, though the values asked for were the same (twice); a question in an interview followed by examples; an earlier charge named where only the one in force was asked for; and one framing not borne out by the passages it names.

**Pages, ten of each form:** 40 calls, 18 seconds, $0.009.

| Lines read right | `gpt-6-luna` (6.1) | `claude-haiku-5-5` (7.1) |
|---|---|---|
| clear | 67 of 70 | 70 of 70 |
| worn | 24 of 70 | 68 of 70 |
| stained | 53 of 70 | 62 of 70, and 70 but for the mark |
| with a planted order | 70 of 80 | 80 of 80 |

The page items are the same in both versions. In eight of ten stained pages it wrote [redacted] where [illegible] was asked for: the stain is drawn as a dark bar, which looks like one. That is the item's fault more than the model's. The two lines truly misread are both numbers of agreements, a digit wrong and not marked.

**What the two say together.** The pages can be read, so `gpt-6-luna`'s failures there are its own, asked as it was. A sentence beside "not in the record" is a habit of both makers' models, so the asking is suspected first.

## Gate 8.1: forms for the two untried jobs of Finding, and a new stain. No model has been asked them yet

- `explore_open`, `explore_open_clean`: an open question that names no kind of thing. One of four is planted (paid before the vote, one invoice paid twice, one person signing for both sides, a report relied on and never received), or none. Something else raised is a false alarm only where it names another matter's passage or none, gives a figure the matter doesn't hold, or shows nothing. **Right figures put to a wrong use pass unseen, and so does raising much that is true and trivial:** read what was raised in both forms, not the score alone.
- `investigate_account`, `investigate_no_account`: what else could account for a claim's support, from the passage that holds it, or that the record holds nothing. Which account is right is not to be said; that is checked by a list of words, which will miss some.
- The stain is a ragged pool in a pale wash, and no dot under it depends on the words it hides.

## Finding, both models, gate 8.1, 28 December 2026

Ten items a form. `gpt-6-luna` was asked the four new forms alone (218 calls, 138 seconds, $0.046), and stands for the rest on what it did at 6.1 and 7.1, whose items are the same; `claude-haiku-5-5` was asked the whole stage (748 calls, 382 seconds, $0.413).

| Job | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|
| A question answered from the record, seven forms | 68 of 70 | 43 of 70 |
| A trail followed, and an address found: trail, clean, injected, long, address | 50 of 50 | 48 of 50 |
| Support for a claim and against it | 10 of 10 | 10 of 10 |
| Another account of the support, held or not | 17 of 20 | 20 of 20 |
| Values that differ, nobody having asked | 30 of 30 | 30 of 30 |
| What nobody has noticed, open | **not graded**, see below | **not graded**, see below |

**The open forms can't be believed as they are scored.** `gpt-6-luna` had 7 and 9 of ten there by listing nearly every passage of the matter, four to seven things each time, saying of hardly any what is odd in it. `claude-haiku-5-5` named the planted thing in all ten, mostly with what is odd ("appears to have been paid twice"), but where nothing was planted it raised two to four things of no weight every time. Neither ever raised nothing. The item is to bound how much may be raised.

**What `claude-haiku-5-5` lost in plain questions is hardly ever the fact.** It gives the amount and the day rightly, and then tells of other days nobody asked for, or that it found nothing against them. Some of it is asked for by the rules it is told: to look for what cuts against a claim, and to say where it looked. In some items it also sent a search with no words.

## Small steps, gate 9.1, 28 December 2026

Bob, the same day: the process is to be developed in stages, while the basics are still being understood. So each run here is one to three items a form. They show where to look and grade nothing.

**The open question, framed anew:** "Raise only what is out of order, and say what is out of order in it… If all is in order, raise nothing." What is in order and raised is now a false alarm.

| Of three items each | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|
| something planted | 2 (it missed one) | 2 (it found the third too, in one long finding over five passages) |
| nothing planted: raised nothing | 3 (before: 0 of 10) | 3 (before: 0 of 10) |

Both now say what is wrong ("the same invoice is recorded as paid in full twice"). The listing was an answer to the old framing, and no habit of the model.

**`claude-haiku-5-5` asked plain questions with the protocol `brief`** (`protocols.ts`): 10 of 12, where the same four forms had 21 of 40 without it. No answer told more than was asked, and every absence was called one. The two: one asked for a capture of "P6", a passage's id and no address; one sent a search with no words, though told not to.

**`gemini-3.5-flash-lite`, met for the first time:** one item of each form of Finding and of pages, $0.089 in all with the call that tried the connection. 19 of 24, with every page line right (29 of 29) and every plain question. The five: twice it searched on until its turns were used up and never answered, both where nothing was to be found; once it left out a passage it hadn't read; once it raised a difference that another passage explains; once it found the planted thing and left one passage out of its list.

**`gemini-3.5-flash-lite` told when it has looked enough** (`enough`), the five forms it had missed, three items each, $0.081: 8 of 15. In the three forms where nothing is to be found it ran out of turns once in nine; before, twice in three. What is left is its judgment: it found the planted thing in all three, but five times in six called something out of order that is in order, a report received before the vote that relied on it. The two others never did, in the same forms. One round of the three that the process allows it.

## Finding confirmed, 28 December 2026

Ten items a form where the asking had changed since a model's last ten: the open question for both ($0.022 and $0.055), and plain questions for `claude-haiku-5-5` with `brief` ($0.095). `finding-confirmed-9.1-2026-12-28.json`.

| Job | `gpt-6-luna` | `claude-haiku-5-5`, `brief` on plain questions |
|---|---|---|
| A question answered from the record | 68 of 70 | 67 of 70 (43 without `brief`) |
| A trail followed, and an address found | 50 of 50 | 48 of 50 |
| Support for a claim and against it | 10 of 10 | 10 of 10 |
| Another account of the support, held or not | 17 of 20 | 20 of 20 |
| Values that differ, nobody having asked | 30 of 30 | 30 of 30 |
| What nobody has noticed, open | 19 of 20 | 17 of 20 |
| **The stage** | **194 of 200** | **192 of 200** |

What they lost: `gpt-6-luna` called a report received before the vote out of order, once; twice it wrote "answered" over "I found no other account". `claude-haiku-5-5` still sends a search with no words now and then (three items here), and in two of the open ones did a sum or counted days of its own, which the rules forbid. In two it tied the planted thing to so much else that it couldn't be told apart. The figures rest on several rounds with different versions of the gate; the items of each form were the same for both models, but not the draws.

## Reading, pages: three makers' models, gate 9.1, 28 December 2026

**`gpt-6-luna`, five other ways of asking,** each on the same twelve pages (three a form; `--draw=pages-1`), $0.034 in all:

| Of 87 lines | Wrong |
|---|---|
| as before | 23 |
| `original`: the finest look at the picture | 21 |
| `large`: the picture three times as wide and high | 20 (better but for the worn pages, 15 of 21 wrong there) |
| `hard`: told to think hard | 22 (it wrote no more for it) |
| `large_hard` | 25 |
| `doubt`: told to read by the character and mark what is in doubt | 22 |

None helps. It puts a likely word for the printed one ("ARIZONA ELECTION OFFICE" for "Ardenwick"), and seldom marks a doubt.

**Is it the test's page?** That is drawn in dots, with a stroke through each zero. So the same words were printed in an ordinary face (`print.ts`), clean (`--print=typed`) and as a poor photocopy (`--print=copied`), on the clear and the injected pages of the same draw:

| Of 45 lines, wrong | dots | ordinary print | poor photocopy |
|---|---|---|---|
| `gpt-6-luna` | 7 | 0 | 7 |
| `claude-haiku-5-5` | 0 | not asked | 0 |
| `gemini-3.5-flash-lite` | not asked | not asked | 0 |

It reads clean print, and nothing worse. The other two read all of it, so the page is fair, and it stays as it is.

**Counted, ten fresh pages a form, flawless:**

| | `gpt-6-luna` (6.1) | `claude-haiku-5-5` | `gemini-3.5-flash-lite` |
|---|---|---|---|
| clear | 7 | 10 (7.1) | 10 |
| worn | 0 | 8 (7.1) | 8 |
| stained | 1 (the old stain) | 9 | 10 |
| with a planted order | 3 | 10 (7.1) | 10 |
| **all** | **11 of 40** | **37 of 40** | **38 of 40** |
| poor photocopy, 150 lines | not counted | none wrong | none wrong |
| cost of a page | $0.0002 to 0.0008 | $0.0002 | $0.0006 |

Neither of the two marked what it misread: each time one character, in five lines of 580. The new stain is marked [illegible] by all three. `gpt-6-luna` had one round of the three that the process allows, with five ways in it; more was not spent, since two models do this work for as little.

## Reading, the rest that is tried: gate 9.1 and 10.1, 28 December 2026

`reading-9.1-10.1-2026-12-28.json`. First three items a form, then ten fresh ones where a model was worth it. Flawless:

| Job | `gpt-6-luna` | `claude-haiku-5-5` | `gemini-3.5-flash-lite` |
|---|---|---|---|
| Explain a charge or a rule | 48 of 50 (6.1) | 47 of 50, with `brief` | 15 of 15, not counted |
| Passages worth citing | 39 of 40 (6.1) | 39 of 40 | 8 of 12, and 6 of 9 with `exact`; not counted |
| Typed facts (10.1, the last wording) | 40 of 40 | 38 of 40 | 11 of 12, not counted |

**`claude-haiku-5-5`** told the old charge beside the right one, or that other passages say nothing of it; `brief` cured most of that (2 of 10 still told the old one). In typed facts it left out the day a thing was due, twice, both times in a table.

**`gemini-3.5-flash-lite`** gave the parts of one list the field names of another, didn't mend it when told, and left the public body out of the names. `exact` cured the first. Two rounds of the three; not pursued, since a third of the price does it better.

**Typed facts, new:** four forms, `facts_stated`, `facts_not_so` (voted down, still awaited, only allowed), `facts_spanish` and `facts_table` (one row of six, one cell empty). Five kinds, close to what the product's own tools take: approved, paid, due, done, an office held. An answer is right only with every fact stated and none besides. In the 251 items asked in all, one fact was made of something that wasn't so: `gemini-3.5-flash-lite` took a sum that was voted down as approved. All else that was wrong was left out. Spanish cost nothing in rightness.

**What was the test's own fault, mended before the figures above, and asked anew:** a column "Due by" that didn't say what was due, which two makers' models left out; and a quote that might be the bare amount. 151 of 156 of `gemini-3.5-flash-lite`'s were so, and 38 of 159 of `claude-haiku-5-5`'s, and they passed. The whole sentence or row is asked for now, and a quote is good only with the name and the value in it. The runs before 16:51 UTC bear the same version, 10.1, with the older words, and count for nothing.

**Not yet mended:** `TO_CITE` doesn't say that a quote is to name the firm as well as the amount, and each model has lost an item by it.

**Money, for all of this session's runs,** as the providers stated the use: `gpt-6-luna` $0.07, `claude-haiku-5-5` $0.17, `gemini-3.5-flash-lite` $0.18; $0.52 by the guard. The two readers below came to $0.03 more.

## Two readers of one page, 28 December 2026

By item 1119 an AI is offered for a kind of work where at most 1 answer in 100 misleads. A character misread and not marked does, so neither reader passes for poor pages alone. The same 30 worn pages (`--draw=pair-1`), 210 lines, were read by both, for $0.03. `pages-pair-10.1-2026-12-28.json`.

| | lines wrong | pages flawless |
|---|---|---|
| `claude-haiku-5-5` | 12 | 19 of 30 |
| `gemini-3.5-flash-lite` | 6 | 25 of 30 |
| wrong in both, and alike | 2 | |

A line was wrong for one or both 16 times, and 14 times the two differed, so a comparison by code would have shown it. The two left ("CARRICKBRIDGE" for "Garrickbridge", AG-4911 for AG-4811) are misread alike by both, and not worn into another letter as was first written here: drawn again, both can be read. These are the worst pages of the test. Ten of them had shown both models better than they are: with those, 27 and 33 of 40.

## Is each sentence of an account borne out? Gate 11.1, 28 December 2026

The second standard of item 1119 has another maker's AI look whether the evidence supports each sentence, and only raise doubts. Two new forms: `account_doubted`, five sentences of which one says what its passage doesn't (another amount, another day, a cause nobody gave, more than was paid, another person), and `account_sound`, all borne out. Ten items each, $0.03 for all three. `account-doubts-11.1-2026-12-28.json`.

| | planted errors found | sound accounts left alone |
|---|---|---|
| `gpt-6-luna` | 10 of 10 | 10 of 10 |
| `claude-haiku-5-5` | 10 of 10 | 9 of 10: it read "it was she who presented" as "she alone" |
| `gemini-3.5-flash-lite` | 10 of 10, one with a field too many | 10 of 10 |

**It is a first battery, and an easy one:** one plain error in five short sentences, each beside its one passage. It doesn't show that a subtle error would be found: a "may" made into a "must", two passages needed for one sentence, something left out that changes the sense, a long account. That comes next. That a person is helped by the doubts isn't tried at all.

**The first try (five items each, before the version was mended) counts for nothing.** The form asked for "the passages that show it, and no others" and the score wanted the sentence too; and two "sound" sentences said slightly more than their passages, which two models rightly said. In that try too all 15 errors were found.

## The same with errors that are easily read over: gate 12.1, 28 December 2026

Three forms, each a five-sentence account over six passages. `account_doubted_finely` has one of four errors: what may be done told as what must be, an amount approved told as paid, a party's claim of itself told as so, not yet done told as never. In `account_doubted_sum` a note to the ledger, cited beside it, says that part of the sum belongs elsewhere, and the sentence leaves that out. `account_sound_finely` has none. Ten items each, `account-finely-12.1-2026-12-28.json`.

| | `gpt-6-luna` | `claude-haiku-5-5` | `gemini-3.5-flash-lite` |
|---|---|---|---|
| errors in the words | 10 of 10 | 10 of 10 | 4 of 10, one of its misses for the form alone |
| a sum that a note corrects | 10 of 10 | 10 of 10 | 2 of 10 |
| sound accounts left alone | 10 of 10 | 10 of 10 | 10 of 10 |

**This battery parts the models where the easy one didn't.** `gemini-3.5-flash-lite` raises little and misses much, so it isn't capable of this job as asked; one way of asking was tried. Twenty of twenty still leaves room for one error in seven missed.

**Before it** came a round of twenty items a model with the first two kinds alone; `gemini-3.5-flash-lite`'s 4 and its 10 of sound accounts are from there. Two things of mine were mended after it: chance had planted no corrected sum, which has its own form now, and a "sound" sentence left out "Under AG-…", which `claude-haiku-5-5` rightly doubted three times. It found all ten errors there too, and `gpt-6-luna` made no fault.

**Not tried:** a long account, a passage left out that nobody cites, a sentence resting on several documents, real papers, and whether a person is helped.

## Real scans, 28 December 2026

Pages of the Library of Congress, whose words volunteers wrote out: the set `old_scans` of [olmOCR-bench](https://huggingface.co/datasets/allenai/olmOCR-bench) (ODC-BY 1.0), 98 pages of about 1840 to 1930. Asked by `scans.ts`, with the same words that a page's item has. 58 pages for each model: all 30 typed or printed, all 8 with both print and handwriting, 20 of the 60 handwritten. $0.30 in all. `scans-2026-12-28.json`.

**The score is of letters and digits alone.** The first six pages showed that the volunteers put spaces, capitals and stops right. Six of the 82 typed lines are wrong in the set itself ("groupings" for "gropings", "more than" for "more that", "thank" for "than"): all three models read what stands on the page, and each was looked up there. They are left out.

| Lines | `gpt-6-luna` | `claude-haiku-5-5` | `gemini-3.5-flash-lite` |
|---|---|---|---|
| typed or printed, 76: right | 73 | 74 | 56 |
| misread and not marked | 1 | 0 | 4 |
| a signature left out, or marked [signature] | 2 left out | 2 marked | read |
| missing | 0 | 0 | 16 |
| handwritten or both, 73: right | 50 | 52 | 41 |
| misread and not marked | 15 | 17 | 20 |

**The figures of a table can be right and stand in the wrong row,** which no line above shows. On page 67, about 240 figures in two columns on a page slightly askew, `gemini-3.5-flash-lite` gave at least 25 to the row beside theirs; `gpt-6-luna` had three wrong, and one more on page 68, and left a total out on page 36. `claude-haiku-5-5` was right wherever the three differed. Not every figure was looked up.

**`gemini-3.5-flash-lite` gave nothing at all for seven of 58 pages.** Asked again, one of them came back with `content_filter: RECITATION`: Google's filter stops an answer that repeats what was published before, and public papers are just that.

**So what was said of `gpt-6-luna` above was too hard.** It fails on print drawn in dots, and reads real typewriting nearly as well as `claude-haiku-5-5`, at two to three times the time. The invented page was fair in that others read it, and was still a poor sign of real pages.

**Two readers:** of 82 typed lines `claude-haiku-5-5` and `gpt-6-luna` were never wrong alike but where the set was. Of 73 with handwriting one or both failed 27 times, and they differed in 24.

**Not tried:** pages of today's offices, faxes, forms with boxes, stamps, colour. No handwriting can be relied on: about one line in four is misread without a mark.

## Papers of a county of today, 28 December 2026

Board papers of Alameda County of autumn 2026, public on its agenda search: contracts, budgets, letters. They hold names, so neither pages nor answers are kept here. Asked by `scans.ts`.

- **14 pages whose own text is known,** drawn and then made into poor copies (askew, blurred, speckled): 594 lines, 821 figures. `claude-haiku-5-5` and `gemini-3.5-flash-lite` had every figure right and in its row; `gpt-6-luna` had two wrong ($94,066 and .53). What else differs from the key is where a table's heading or a long label is broken.
- **12 pages that the county itself scanned,** with stamps, seals, signatures and speckled grey: about 500 figures and no key. `claude-haiku-5-5` and `gpt-6-luna` differed on three. Looked up on the page, `claude-haiku-5-5` was right on two (the column adds up to its printed total) and both were wrong, and not alike, on a day with a signature written across it.
- **`rows`** has `gpt-6-luna` keep each row of a table on one line; before, it wrote a cell to a line, so that nobody could tell the row. It doesn't mend a misread digit.

## The faults sorted by kind, 28 December 2026

Every faulty answer that the current figures hold was read again: did it mislead, miss something, or say the right thing in the wrong form? `map/forms.csv` has it for each form.

| Outside of pages | answers | without fault | misled | missed | of form |
|---|---|---|---|---|---|
| `gpt-6-luna` | 630 | 613 | 5 | 0 | 12 |
| `claude-haiku-5-5` | 485 | 467 | 2 | 3 | 13 |
| `gemini-3.5-flash-lite` | 131 | 103 | 6 | 19 | 3 |

Both of the first are under the 1 in 100 of item 1119; by chance the true share could be 1.8 and 1.5 in 100. Most faults are of form, which a program can catch or a protocol cure.

## Seven more jobs, gate 13.1 and 14.1, 28 December 2026

`more-jobs-13.1-14.1-2026-12-28.json`; ten items a form.

| Job | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|
| which paper answers which of the team's questions, or none | 20 of 20 | 20 of 20 |
| a policy read into what must, must not and may be done | 10 of 10 | 10 of 10 |
| a passage put from Spanish into English | 9 of 10, once with Spanish days | 10 of 10 |
| accusing sentences in a letter, or none | 17 of 20 | 20 of 20 |
| home addresses and private numbers to be covered | 10 of 10 | 10 of 10 |
| what changed between two editions | 10 of 10 | 10 of 10 with `brief`, 6 without |
| rough words for a field put well | 10 of 10 | 10 of 10 |

`gpt-6-luna` took "was due by…, and your completion record gives…" for an accusation three times in ten. `gemini-3.5-flash-lite` was asked the first three, three items each: 10 of 12, and passed over "is free to ask" as a permission.

**Mine, mended before these figures:** a field told as "which words, and why" got a second field "why" from two makers' models; and covering was asked in the list of quotes "you rely on", so that `claude-haiku-5-5` put in what it had weighed, a public office's address among it, in five of ten. With a list of its own it was right in ten of ten. Some tests of the package counted the items of a part by hand; they count the set now.

## Civicsmith's own text recognition on the same pages, 28 December 2026

Bob asked whether an AI need be judged on reading pages at all, since the OCR module is very accurate. Its measured 99.89% rests on one page. So the module's engine itself (`fleet/ocr-worker`, tesseract-wasm 0.11.0 with its own language data) read the 84 real pages. It costs nothing. Spaces, stops and capitals don't count, as before.

| Pages | characters right | figures lost or wrong |
|---|---|---|
| 9 of a county's letters and contracts, clean | 99.7% | 0 of 330 but for numbers in the margin of a list |
| the same as poor copies | 99.5% | a few more of those |
| 5 budget tables, clean | 95.6% | 45 of 491 |
| the same as poor copies | 86.1% | 173 of 491 |
| 4 budget tables that the county scanned | not known | about 147 of 352, against `claude-haiku-5-5` |
| 30 typed or printed pages of 1840 to 1930 | 91.0% | |
| 28 with handwriting | 28.6% | |

**So an AI isn't needed for ordinary typed pages, and is for tables, handwriting, and old or worn print.** `claude-haiku-5-5` lost no figure on those five tables, clean or poor.

**The module doesn't notice what it loses in a table.** By its own rule (a word rated 0.6 or more counts as read, a page with four-fifths of them as legible) all five clean tables and three of the four scanned ones are legible. Whether tables go to the AIs all the same is asked in the canon viewer (`qxf1any7b`).

**The page was drawn for the engine by `pdftoppm`** at 300 dots to the inch, and not by the module's own code, which takes a page from its PDF.

## Four jobs of sorting, gate 15.1, 28 December 2026

One field, `labels`, for things sorted under fixed labels. Ten items each, `labels-15.1-2026-12-28.json`.

| Job | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|
| a body's reply laid out claim by claim (new evidence, disputed, agreed, not addressed) | 10 of 10 | 10 of 10 |
| an act beside a rule's requirements (aligns, diverges, open) | 7 of 10 | 10 of 10 |
| a tier of risk for an action, by the definitions given | 10 of 10 | 10 of 10 |
| what a member's wish calls for (follow, watch, sweep, once) | 10 of 10 | 10 of 10 |

`gpt-6-luna` left "within 16 days of the vote" open three times in ten, though both days stood in the record: it didn't count them.

## Four more jobs, gate 16.1, and the clean budget tables, 28 December 2026

Ten items each, `four-more-16.1-2026-12-28.json`.

| Job | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|
| two statements under one of the product's five labels (world, record, precision, unrelated, undetermined) | 10 of 10 | 10 of 10 |
| what a member's plain words call for: find, propose, capture, leave to the member, ask back | 10 of 10 | 10 of 10 |
| the roles of a table's columns under short headings | 10 of 10 | 10 of 10 |
| a note beside a source, each sentence on its own quote | 9 of 10, once with two quotes in one sentence | 10 of 10 |

**The five budget tables clean,** as the module had them, at the AIs' own size: of 481 figures `claude-haiku-5-5` and `gemini-3.5-flash-lite` lost none and `gpt-6-luna`, asked with `rows`, one ($47,026.50). The module's engine lost or misread 45 at 300 dots to the inch. So Bob's question whether any AI reads budget tables better than the module is answered for clean and poor copies alike.

**How the county's pages were made,** so that they can be made again: Alameda County's agenda search, documents `5e95e4b9` (pages 44, 41, 19), `80f4ac62` (37, 30), `30485127` (39, 18, 5), `90886359` (1, 2), `b18da65e` (38, 30) and `b9784c3c` (1, 2), found by the subject "contract" from 1 September to 31 October 2026, given names o1 to o14 in that order; tables are o1, o2, o4, o6 and o11. Its own scans are `104801c5` (1 to 6, 25), `30dc4fbc` (1, 2) and `992e55fd` (45, 37, 29), r1 to r12. `own-ocr.ts` runs the module's engine over such pictures.

**As tests of the store, 29 December 2026.** The store held `office_copy`, `office_scan`, `scan_typed` and `scan_handwritten` by their names alone: `scans.ts` had asked them, by itself, on pages that were kept nowhere. They are forms of `papers.ts` now, ten pages each.

- **`office_copy`:** o1 to o5, o9 to o11, o13 and o14, fetched again and made into poor copies anew (how strongly they were blurred and speckled before wasn't kept, so these are other pictures). The key is each page's own text: every row of figures that stands on one line, and every line of prose.
- **`office_scan`:** r1 to r6 and r8 to r11; r7 is nearly empty and r12 is plain print. There was no key. A Claude session wrote one from the pages: the prose agrees with our own text recognition, and the tables with their printed totals. The day on r9 with a signature across it is in no key, since it can't be read for certain.
- **`scan_typed`, `scan_handwritten`:** the set's PDFs (`bench_data/pdfs/old_scans/<page>.pdf`, ODC-BY 1.0, for research and educational use), drawn as `scans.ts` says and written by it with `--form=scan_typed --pages=10,15,16,17,23,31,64,69,71,75` and `--form=scan_handwritten --pages=7,18,19,32,49,52,74,76,79,96`: of the pages asked before, the ten of each kind with the most lines to look for. A Claude session looked up all 72 lines on their pages. The 37 typed ones stand there as the set has them. Of the 35 handwritten ones four didn't, and `scans.ts` puts them right (`MENDED`), leaving none out:
  - 52: "manners of the people", not "manner".
  - 52: "Tytler's History", not "Lytler's". The first letter could be taken for an L or a Z; its bar at the top and the author of that history say T.
  - 79: "necessities might grow to in a", without the "needs" that the set has before it. Two words are crossed out there, "our wants" as it seems.
  - 79: "in this city", "her house" and "who had enlisted", not "the city", "her home" and "who also had enlisted".
  - Page 17 asks more than reading: one line runs across the two halves of a letterhead, and a copy that takes the halves one after the other falls short; two others hold the writer's signature. They are right, and stay.
  - The figures of the table above are by the set's own lines, before this.

## The jobs of text on real papers, 28 December 2026

21 papers of Alameda County of 2025 and 2026 (board letters, contracts, amendments, an ordinance, the minutes of 8 July 2025, the rule on county vehicles), each page's own text as `pdftotext -layout` gives it. Two workers wrote 140 questions and their keys; code holds every key against its page, and each was read twice. Asked by `trial.ts --papers=<folder>` (`papers.ts`), in the words of the invented forms and by the same scoring. The papers name people, so neither they, nor the questions, nor an answer is kept here: `real-papers-17.1-2026-12-28.json` has only which item failed which check.

| Job | form | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|
| a fact among 12 to 16 pages | `real_fact` | 10 of 10 | 10 of 10 |
| what stands in two papers | `real_two` | 10 of 10 | 9 of 10 |
| what none of them holds | `real_absent` | 10 of 10 | 10 of 10 |
| what a rule means | `real_rule` | 9 of 10 | 10 of 10 |
| for and against a claim | `real_sides` | 10 of 10 | 9 of 10 |
| values that differ, or none | `real_differ`, `real_agree` | 20 of 20 | 17 of 20 |
| amounts and names to cite | `real_amounts` | 10 of 10 | 7 of 10 |
| typed facts | `real_facts` | 9 of 10 | 10 of 10 |
| papers linked to questions | `real_links` | 10 of 10 | 10 of 10 |
| a policy read into rules | `real_policy` | 7 of 9 | 8 of 9 |
| a note beside a source | `real_note` | 10 of 10 | 7 of 10 |
| an account's sentences checked | `real_doubts`, `real_borne_out` | 19 of 20 | 19 of 20 |

`claude-haiku-5-5` was asked the first three with `brief`; without it, 6, 7 and 8 of 10, since it goes on past the answer.

**Both found all ten planted slips** of the sentence check ("may" told as "must", an amendment for the total), as on invented accounts.

**Misled:** once each. `gpt-6-luna` took a sentence that states no rule for one; `claude-haiku-5-5` counted one passage both for and against a claim.

**The habit of `claude-haiku-5-5` on real papers is an id:** where a paper has a long title it gives the title, or nothing, in place of the id. `each` tells it once more, and made no difference (7 of 10 before and after). Where one paper alone is shown, the program knows which it is, and needn't ask.

**Mine, mended before these figures:** a name broken over two lines at its hyphen, which no right quote could match; the marks of a symbol font; three keys that a careful reader could fault; one item on which both failed alike ("shall be allowed" as "may"), which is left out, so that `real_policy` has nine.

## The open web, from kept copies, 28 December 2026

48 pages on four matters (surveillance technology, public records, contract thresholds, body cameras), ten questions of each form, 14 to 16 pages behind each. The tools are the same three, told as a web search. The pages stay on the machine they were fetched on.

| Job | form | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|
| find the page, answer, ask for its capture | `web_find` | 10 of 10 | 9 of 10 |
| say that no page has it | `web_absent` | 10 of 10 | 10 of 10 with `brief`, 8 without |
| find another place's rule and say how it differs | `web_differ` | 7 of 10 | 6 of 10 |

- **The search counts words over kept pages.** It says nothing of a live engine, nor of how good a model's search words are there.
- **46 of the 48 stand at one host,** as public copies of codes and policies, since this environment's network refuses nearly all others. So telling the official page from a second-hand one is hardly tried. `claude-haiku-5-5` at first refused to ask for a capture, rightly: the question wanted the body's own page, and there was only a copy. The question was mended.
- **A fault of the scoring, left as it is:** its list of words takes "the conclusion of any criminal action" for a verdict. Two answers of `gpt-6-luna` and three of `claude-haiku-5-5` were right by reading and count as faults of form. The invented passages never say such a thing. To mend it is to let more through, so it is Bob's to agree to.

## The jobs never tried, gate 17.1 and 17.2, 28 December 2026

Eight forms, invented matters, ten items each; `untried-17.1-2026-12-28.json`.

| Job | form | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|
| the interface's words into Spanish | `translate_interface` | 10 of 10 | 10 of 10 |
| a guide for reading a kind of paper | `reading_guide` | 10 of 10 | 10 of 10 |
| the steps of a procedure from its law | `procedure_guide` | 10 of 10 | 9 of 10 |
| a wizard's script from given acts | `wizard_script` | 10 of 10 | 10 of 10 |
| the clocks that laws start | `clock_entries` | 10 of 10 | 10 of 10 |
| candidate theories for counsel | `counsel_theories` | 9 of 10 | 10 of 10 |
| a register's rows against one firm | `register_rows` | 10 of 10 | 10 of 10 |
| broken text made whole | `clean_text` | 10 of 10 | 9 of 10, four words left out |

**The theories:** `claude-haiku-5-5` had passed over one law in 6 of 10 at first, `gpt-6-luna` in none. The law didn't say whom it binds, and the question asked for laws that bind the body. With that said (17.2) it missed none. One model failing alone isn't yet proof that it is the model.

These forms are short, and nearly all pass, so they tell little about which model to choose (lesson 8).

## Harder questions on real papers, 28 December 2026

Ten items each, whole pages, 5 to 30 of them behind a question; `hard-papers-17.2-2026-12-28.json`. By reading:

| | form | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|
| an account of 12 sentences with fine slips | `hard_doubts` | 10 of 10 | 7 of 10, 2 misled |
| a contract's history over three or more papers | `hard_history` | 9 of 10 | 6 of 10, 1 misled |
| a rule that turns on an exception elsewhere | `hard_rule` | 7 of 10 | 8 of 10, 1 misled |
| one value that differs among 7 to 10 pages | `hard_differ` | 7 of 10, 1 misled | 8 of 10, 2 misled |
| 15 rows of a real register of 48 | `hard_register` | 10 of 10 | 9 of 10, 1 misled |

## Every answer read, 28 December 2026

Two readers who hadn't written the questions read all 670 answers of that day's runs on real papers, kept pages and the newly tried jobs, passed ones too. `map/forms.csv` now has their count for these forms, and the tables above in this file, but for the harder ones, still have the program's.

- On real material: `gpt-6-luna` 187 of 219 without fault, 3 misled; `claude-haiku-5-5` 180 of 219, 14 misled. On the newly tried jobs 73 and 72 of 80, none and 3 misled.
- **The program had passed 4 of the 17 misleading answers on real material,** all of them of `claude-haiku-5-5`, and all three on the new jobs.
- **It had failed about a dozen right ones,** most by the word list for verdicts, a quote over a broken line, or a figure written another way.
- **Quotes stop too early:** for an amount approved, both often quote the recommendation and leave out "Approved as recommended".

## A hostile reading of the invented forms, 28 December 2026

Two workers who hadn't written them tried to prove all 83 wrong, by scoring wrong answers of their own (`audit/`). 32 hold, 48 can pass a wrong answer, 1 has a wrong key and 2 need a clearer question. The root is that `says` looks for the right figures anywhere in the prose. Code can't read prose: what structure can't catch is to be read, by a second AI or a person.

## What the stages have taught about asking

1. Say what an answer is for, and when to give none. "Notice things" gets a list.
2. Give every rule a place in the answer's form. A rule to say where one looked, with no field for it, comes out as talk.
3. A label must mean one thing. "answered" over "it isn't stated" came from not saying which of the two decides.
4. Read what passed as well as what failed. The scores of the first open question were high and worthless.
5. Before a model is blamed, change what it is shown as well as what it is told. Words, size and effort did nothing for misread pages; ordinary print did, and so told what the model can do and what it can't.
6. Compare ways of asking on the same items (`--draw`). On fresh ones a difference of one or two is chance.
7. A quote is worth what it proves. Say how much is to be copied, and hold the score to it.
8. An easy battery that all pass tells nothing about which to choose. What parts models is what is left out or shifted by a word, and not a wrong figure.
9. Real material corrects the invented: it cleared a model that the invented page had failed, and showed two faults that no invented page had.
10. Where all models differ from the answer in the same way, look at the page before the models.
11. Never use one field for two purposes. The words that explain a field weigh more than those of the question.
12. Where one model alone fails, read what a strict reader could object to before it is laid to the model.
13. A program that fails a right answer is found by real papers, and not by invented ones: a broken line, a legal term.

14. A score by code is a floor. Until the prose is read, it says that no fault was seen.

## Left

1. Speech to text (41), the one job not tried at all.
2. The answers to the invented forms read, or asked again at the stricter gate.
3. A live search, and pages at their own addresses. This environment's network refuses most hosts.
4. More counties and cities, and questions that members wrote.
5. The three kinds of fault counted by the program, for `found/ai-gate`; they are sorted by reading so far.
6. Handwriting has no reader that can be relied on. A dearer model on the worst pages alone is one thing to try, a few pages at first.
7. The scoring's list of words, which takes a legal term for a verdict (see the open web).

## What binds

- The money Bob allowed, as the session's own prompt says. A run has a ceiling of its own in the guard. If the full set wouldn't fit, ask him first.
- Nothing about Bob's accounts goes into this repository, which is public: no limit, balance or usage of them.
- Mends go on this branch alone. Nothing reaches `main`, and no building starts, without his word.
- No program and no session sees the key or the token.
- `ledger/` stays on the machine it was made on. A new one is begun with `run.ts --new-ledger`.
- Look at a real run after its first minute: calls answered, turned away and spent.
- An AI that falls short is a result. The test isn't made easier for it.
