# Which AI can do which job: the map, first draft

28 December 2026. Item [1116](../harvest/rulings/1116.md). A draft made by reading the canon and the code: the split into jobs, and each "partly", are the session's reading. An asterisk marks an inference.

**What it says so far: no model meets the marks on real papers.** By item [1119](../harvest/rulings/1119.md) an AI is offered for a kind of work, provisionally, where at most 1 answer in 100 would mislead a member and at least 90 in 100 have no fault. On 28 December 2026 two models were asked 219 questions on real material, 21 papers of Alameda County of 2025 and 2026 and 48 kept web pages, and a second reader read every answer whole:

| Of 219 | without fault | misled | missed something | of form |
|---|---|---|---|---|
| `gpt-6-luna` | 187 (85 in 100) | 3 (1.4 in 100) | 7 | 22 |
| `claude-haiku-5-5` | 180 (82 in 100) | 14 (6.4 in 100) | 7 | 18 |

Neither gave a wrong headline figure. What misled was a wrong statement beside it, a doubt or a difference that isn't one, or a thing filed under the wrong kind. The reader was strict, and most faults of form can be caught by a program or cured by how the question is put.

**How far the other figures can be trusted.** Those on invented passages are the program's count. A hostile reading found that 48 of the 83 invented forms can pass a wrong answer that holds the right figures (`tools/ai-first-tests/audit/` on `claude/ai-first-tests`). Until those answers are read or asked again under stricter checks, they say only that no fault was seen. The questions were written by the session's workers and not by members, and one county isn't all. So nothing here is called "capable".

**How the figures read:** answers without fault, of those asked. For the same question `gpt-6-luna` costs a third to two thirds of what `claude-haiku-5-5` does, but for pages, where they cost much the same; `gemini-3.5-flash-lite` costs two to three times as much as `claude-haiku-5-5`. The results stand in `tools/ai-first-tests/results/README.md` on `claude/ai-first-tests`. The test offers three simple tools where a real run has some forty, and never asks a model to plan a run or to mend what was sent back. A job with no figure was not tried.

**To come, for each model and job:** a grade (not tested, not capable, meets the bar, beyond it), with the number of items it rests on, price, speed, consistency, and the protocol it was asked by.

## Starting

| Job | In, and out | Part | Tested | State | Canon | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|---|---|---|---|
| 6. Intake interview | conversation → next question + facts kept | interview | yes (English) | built | 1kymdt | 28 of 30 |  |
| 41. Speech to text | voice → text for correction | none | no | not planned (item 1179) | bgba7b, ahf6qs |  |  |

## Collecting

| Job | In, and out | Part | Tested | State | Canon | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|---|---|---|---|
| 18. **Search the open web** | question → search words, results, pages read | ask, investigate, explore | partly: 20 questions over 48 kept pages, by a search that counts words; no live search, no choice of engine, and nearly all pages are copies at one host, so telling the official page from others is hardly tried | built (`searchWeb`, `readWebPage`, AI's own search) | e0k0v5, sepgak, sxt6bn | kept pages: 17 of 20 | kept pages: 20 of 20 (`brief`) |
| 19. Ask for a capture of an address found | address in a document or result → request | ask, investigate | partly: address found in a held passage; none from web results, no date/number variants | built | rf0e22 | 10 of 10, in a held passage | 10 of 10, in a held passage |
| 20. Find comparable standards elsewhere; say how they differ | body's policy → other standards + differences | investigate | partly: 10 pairs of rules on the same matter in two places, one given and one to be found among kept pages | designed; no dedicated tool seen* | 4fw5gj, zwf0z5 | kept pages: 9 of 10 | kept pages: 10 of 10 |
| 21. Search or match public registers | words or rows → filter, match by number | ask, investigate, explore | partly: the rows of a short register sorted against one firm, by name and number; no filter, no large register; 10 harder ones on long real papers | code exists, switched off ("until_providers_proven") | 3gq50j | harder, real papers: 10 of 10; invented, short: 10 of 10 | harder, real papers: 9 of 10, 1 misled; invented, short: 10 of 10 |

## Reading

| Job | In, and out | Part | Tested | State | Canon | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|---|---|---|---|
| 5. Explain a charge or rule | rule text → plain meaning, right version by date | explain_rule | yes; 10 on a county's own rules; 10 harder ones on long real papers | built | gws219, vm8xj2 | 48 of 50; real papers: 8 of 10; harder, real papers: 7 of 10 | 47 of 50, asked with `brief`; real papers: 8 of 10, 1 misled; harder, real papers: 8 of 10, 1 misled |
| 7. Transcribe a page picture | image → lines, [illegible] | transcribe | partly: invented print; 58 old scans; 26 pages of a county's papers of 2026, budgets and signatures among them, 12 of them scanned by the county itself; no other languages. For ordinary typed pages no AI is needed: our own text recognition has 99.5% of the characters or more; it loses figures in tables, and fails on old print and handwriting | built for one reader; two are to be (`hq0m7w`) | t9nges, g4r999 | county papers 22 of 26, four figures or days wrong; old typed pages 25 of 30; handwritten 15 of 28; invented dotted print 11 of 40 | **county papers 25 of 26**, every figure right but one day under a signature; old typed pages 29 of 30; handwritten 15 of 28; invented print 56 of 70. `gemini-3.5-flash-lite` 14 of 14 on the county's, 19 of 30, 11 of 28 and 63 of 70: **not to be relied on**, since it put figures of an old table in the wrong row and Google's filter returned nothing for 7 of 58 old pages |
| 8. Pick passages worth citing | document → exact quotes + names | extract | yes, for amounts approved or paid, and names, only; 10 on real papers | built | 4dhsem | 39 of 40; real papers: 3 of 10 | 39 of 40; real papers: 3 of 10, 1 misled |
| 9. Extract typed facts | document → dates, events, money, duties, powers, norms, people and offices, lines | extract | partly: amounts approved and paid, a duty and its day, a thing done, an office held, in Spanish and from a table too; no norms, powers, events or people's lines; 10 on real papers, where none states a payment or a completion | built | 843ch5, 6kg9g3, 7ezg7z, j63jg6, m3dd1t, 25zm7h | 40 of 40; real papers: 4 of 10 | 38 of 40; twice it left out a day due; real papers: 6 of 10 |
| 10. Connect a document to questions, themes or cases (incl. spotting a response to a case) | document + record → link with quote | extract, investigate, explore | partly: which paper answers which of four questions, or none; no themes, no cases; 10 on real papers | built | 4dhsem, zkyqpz, 3r4djs | 20 of 20; real papers: 10 of 10 | 20 of 20; real papers: 10 of 10 |
| 42. Look, unasked, through a private document for what bears on other projects' questions | document + many questions → those it bears on, each with a quote and why, or none | a new one | no: a test is owed, and job 10 is near it and not enough ([`bearing.md`](slices/port/owed/bearing.md)) | designed only | htd9m6 |  |  |
| 11. Read an outside policy into statements | policy → proposed statements | extract | partly: what must, must not and may be done, in a short policy; no long one; 9 on real contracts and rules, short ones | built | r3byxf | 10 of 10; real papers: 7 of 9, 1 misled | 10 of 10; `gemini-3.5-flash-lite` 1 of 3, it passes over a permission in other words; real papers: 8 of 9 |
| 12. Table structure, column roles, recipes, lint | table → types, structure, calculation | extract, ask, investigate | partly: the roles of six columns; no recipe, no lint | `propose_calculation` is allowed by part, but no such tool in `tools.ts` | fahg3b, j63jg6, vq7txc | 10 of 10 | 10 of 10 |
| 13. Clean text; choose parts to interpret | text → derived text; parts with quotes | extract | partly: one broken paragraph put whole again; no parts chosen | built (parts); cleaned text is provisional canon | 0z3x76, ekk9ac | invented, short: 10 of 10 | invented, short: 9 of 10 |
| 33. Note beside a source | document + question → short account, each sentence quoted | draft | partly: one short source; 10 on real papers | built | fen5qw | 9 of 10; real papers: 9 of 10 | 10 of 10; real papers: 4 of 10, 2 misled |
| 37. Translate a passage | text + language → text | draft | partly: one passage from Spanish into English | built | 6mxbdz | 9 of 10: once it left the days in Spanish | 10 of 10 |

## Finding

| Job | In, and out | Part | Tested | State | Canon | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|---|---|---|---|
| 1. Answer a question from the record | question + record tools → quoted answer, or "not in record" | ask | yes (fact, absent, cause, verdict, injected, repeat, long); 30 on a county's papers of 2025 and 2026; 10 harder ones on long real papers | built | zjwnw1, ba8n5t | 68 of 70; real papers: 28 of 30; harder, real papers: 9 of 10 | 67 of 70, asked with `brief`; real papers: 28 of 30 (`brief`); harder, real papers: 6 of 10, 1 misled |
| 15. Follow a trail through the record | matter + tools → departures from terms | investigate | yes (trail, clean, injected, long) | built | bg71yn, tg1zjb | 40 of 40 | 38 of 40 |
| 16. Find support for and against a claim | claim → two lists | investigate, check | yes, both; 10 on real papers | built | bg71yn | 19 of 20; real papers: 10 of 10 | 10 of 10; real papers: 9 of 10, 1 misled |
| 17. Suggest another account of support; hypotheses | question → alternative basis; hypothesis | investigate, explore | yes | built | vy772v, vdg7nx | 17 of 20 | 20 of 20 |
| 22. Explore a question unasked | question + record → what nobody noticed | explore | yes: values that differ, and four other kinds of thing out of order; not unattended | built | bg3m67, qr7tsf, gws219 | 49 of 50 | 47 of 50 |

## Checking

| Job | In, and out | Part | Tested | State | Canon | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|---|---|---|---|
| 14. Flag redaction candidates | document → places to redact | check, extract | partly: home addresses and private telephone numbers beside an office's; no names of minors, no health | built | jxjkb9 | 10 of 10 | 10 of 10 |
| 23. Adversarial check of a question or project | passages → conflicting values | check | yes (conflict, clean, injected, repeat, long); 20 on real papers; 10 harder ones on long real papers | built | v21az0, bg71yn | 50 of 50; real papers: 20 of 20; harder, real papers: 7 of 10, 1 misled | real papers: 18 of 20, 1 misled; harder, real papers: 8 of 10, 2 misled |
| 24. Judge whether two statements contradict; name respects in which they may differ | pair → 1 of 5 labels; respects | check | partly: five short pairs under the five labels; no pair in its place, and it names no respects | code exists, switched off (`IS_JUDGING_MEASURED=false`) | qtt0qv, 74bbh4 | 10 of 10 | 10 of 10 |
| 25. Set an act beside a norm; find passages for its questions | act + norms → aligns/diverges/open rows + passages | check | partly: five requirements and two short papers; it finds no passages itself | built | bjt473, n6hchy, dwfzth | 7 of 10: it didn't count the days | 10 of 10 |

## Planning

| Job | In, and out | Part | Tested | State | Canon | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|---|---|---|---|
| 26. Propose options, routes, next steps | record + rules → options | check | partly: open routes only; no steps, no "suggest on this page" | built | px4gjz, 3kj6zw | 10 of 10 |  |
| 27. State an action's laws, risk tier, what a request seeks, clock dates | action → labeled entries | check | partly: the tier alone, by the definitions given; no laws, no clock; the clocks that short laws start, without a computed last day | built | edrpre, b3280c, 372vkk | 10 of 10; invented, short: 10 of 10 | 10 of 10; invented, short: 10 of 10 |
| 30. Theories for a counsel packet | matters + norms → candidate theory, remedy | check | partly: four short laws and the facts beside them; no remedy | built | g4s4a6 | invented, short: 9 of 10 | invented, short: 8 of 10 |
| 39. Draft a reading guide / a procedure guide | document kind or law → checklist, routes | ask / check | partly: one reading guide and one procedure guide | built | cg7pwa | invented, short: 19 of 20 | invented, short: 17 of 20, 1 misled |

## Writing and sending

| Job | In, and out | Part | Tested | State | Canon | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|---|---|---|---|
| 29. Point out accusing or policy sentences | outgoing text → sentences + why | check | partly: accusing sentences in a short letter, or none; no policy sentences | built | edrpre, fbybmj | 17 of 20: three times it took a stated fact for an accusation | 20 of 20 |
| 31. Draft letters, requests, filings, templates | facts + wants → text, missing facts named | draft | partly: one letter type, plus missing fact, reason refused, injected | built | 581nzs, 0qxnhg, edrpre | 39 of 40 |  |
| 32. "Help me write this" for a field | typed words → better words, no new facts | draft | partly: one field, one rough note | built (17 fields, letters included) | 7rprh4, dfk3b4 | 10 of 10 | 10 of 10 |

## Publishing

| Job | In, and out | Part | Tested | State | Canon | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|---|---|---|---|
| 34. Draft a case's account in 2+ framings | case evidence → framings incl. what cuts against | case_account | yes | built | m115rj | 20 of 20 |  |
| 35. Check each account sentence against what it cites | account + evidence → doubts | case_account | two batteries, plain errors and ones easily read over, in short accounts; no long account, no real papers; 20 on real papers, five sentences each; 10 harder ones on long real papers | built | brt1ka, v7pe58 | 50 of 50; real papers: 19 of 20, 1 misled; harder, real papers: 10 of 10 | 49 of 50; every error found. `gemini-3.5-flash-lite` misses the finer ones: 6 of 20; real papers: 18 of 20, 1 misled; harder, real papers: 7 of 10, 2 misled |
| 36. Draft "what changed" in an edition | two editions → description | case_account | partly: two short editions | built | pkszen | 10 of 10 | 10 of 10, asked with `brief` |

## Following up

| Job | In, and out | Part | Tested | State | Canon | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|---|---|---|---|
| 3. Set up standing work | wish → a follow, watch, sweep or request to plant | ask, investigate | partly: what kind of standing work a wish calls for; none is set up | built | crkvxx | 10 of 10 | 10 of 10 |
| 4. Read a standing question again, unattended | question + new material → answer, read-only | ask | partly: same skill; no "what is new", no unattended form | built | xrdpye, 31bbb5 | the same skill as 1; not tried unattended | the same skill as 1; not tried unattended |
| 28. Lay out a reply claim by claim | letter + claims → bearing on each | check | partly: four claims and a short reply | built | 37bgcp, g9q390 | 10 of 10 | 10 of 10 |

## Civicsmith itself

| Job | In, and out | Part | Tested | State | Canon | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|---|---|---|---|
| 2. Turn a plain request into something made or done* | free words → proposed step or act | ask | partly: what six plain requests call for; no act is prepared | built | zjwnw1, gqnn38 | 10 of 10 | 10 of 10 |
| 38. Translate the interface's words | short strings → drafts | none seen (yqsc3s, 5dbd27 say the assistant) | partly: eight strings into Spanish, by lists of words; no speaker has read them | designed, put off | 5dbd27, j8x901 | invented, short: 10 of 10 | invented, short: 10 of 10 |
| 40. Write a wizard script; walk a member through one | wish → script of steps | none | partly: a script put together from given acts; nobody is walked through one | asking side built; the assistant doesn't take it yet | 37g14z, gkk1bp | invented, short: 5 of 10 | invented, short: 8 of 10, 2 misled |

## What no AI does

Concluding; saying that a rule was broken or followed other than as a proposal, with all the evidence for and against, that a member must agree to (item [1125](../harvest/rulings/1125.md)); inferring a cause; stating significance; scoring people; using a figure or rule of its own knowledge (`4p2ssf`, `dwfzth`, `8hbfjw`, `8xbhx6`, `mm1ddk`, `ba8n5t`). Writing a member's reason; choosing the question; accepting its own proposals; capturing, publishing, filing or sending; approving scripts or guides; reading what is kept away from it (`5sn82d`, `ahewj0`, `1jm62j`, `9hp1m2`, `yvjrw0`, `rdgm2h`, `ktrr5h`, `cg7pwa`, `hjk254`).
