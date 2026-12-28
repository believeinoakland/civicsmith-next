# Which AI can do which job: the map, first draft

28 December 2026. Item [1116](../harvest/rulings/1116.md). A draft made by reading the canon and the code: the split into jobs, and each "partly", are the session's reading. An asterisk marks an inference.

**What it can't say yet.** By item [1119](../harvest/rulings/1119.md) an AI is offered for a kind of work, provisionally, where at most 1 answer in 100 would mislead a member and at least 90 in 100 have no fault. The test doesn't count the three kinds of fault apart yet, and too few items were asked to show 1 in 100: none misleading in 40 still leaves room for 7. So nothing here is called "capable". The figures are how many answers were flawless, over invented passages, but for 58 real scans, ten items of each form, on 28 December 2026. `gpt-6-luna` and `claude-haiku-5-5` were counted for finding and reading, `gemini-3.5-flash-lite` for pages alone. For the same item `gpt-6-luna` costs about half of what `claude-haiku-5-5` does, but for pages, where they cost much the same; `gemini-3.5-flash-lite` costs two to three times as much as `claude-haiku-5-5`. The results, and what they rest on, stand in `tools/ai-first-tests/results/README.md` on `claude/ai-first-tests`. The test offers three simple tools where a real run has some forty, and never asks a model to plan a run or to mend what was sent back. A job with no figure was not tried.

**To come, for each model and job:** a grade (not tested, not capable, meets the bar, beyond it), with the number of items it rests on, price, speed, consistency, and the protocol it was asked by.

## Starting

| Job | In, and out | Part | Tested | State | Canon | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|---|---|---|---|
| 6. Intake interview | conversation → next question + facts kept | interview | yes (English) | built | 1kymdt | 28 of 30 |  |
| 41. Speech to text | voice → text for correction | none | no | designed only | bgba7b, ahf6qs |  |  |

## Collecting

| Job | In, and out | Part | Tested | State | Canon | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|---|---|---|---|
| 18. **Search the open web** | question → search words, results, pages read | ask, investigate, explore | **no** | built (`searchWeb`, `readWebPage`, AI's own search) | e0k0v5, sepgak, sxt6bn |  |  |
| 19. Ask for a capture of an address found | address in a document or result → request | ask, investigate | partly: address found in a held passage; none from web results, no date/number variants | built | rf0e22 | 10 of 10, in a held passage | 10 of 10, in a held passage |
| 20. Find comparable standards elsewhere; say how they differ | body's policy → other standards + differences | investigate | no | designed; no dedicated tool seen* | 4fw5gj, zwf0z5 |  |  |
| 21. Search or match public registers | words or rows → filter, match by number | ask, investigate, explore | no | code exists, switched off ("until_providers_proven") | 3gq50j |  |  |

## Reading

| Job | In, and out | Part | Tested | State | Canon | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|---|---|---|---|
| 5. Explain a charge or rule | rule text → plain meaning, right version by date | explain_rule | yes | built | gws219, vm8xj2 | 48 of 50 | 47 of 50, asked with `brief` |
| 7. Transcribe a page picture | image → lines, [illegible] | transcribe | partly: invented print, clear, worn and stained; 58 real scans of 1840 to 1930, typed, printed, in tables and handwritten; no pages of today's offices, no other languages | built for one reader; two are to be (`hq0m7w`) | t9nges, g4r999 | real typed pages 25 of 30; handwritten 15 of 28; invented dotted print 11 of 40. A few wrong figures in tables | real typed pages 29 of 30, none misread; handwritten 15 of 28; invented print 56 of 70. `gemini-3.5-flash-lite`: 19 of 30, 11 of 28 and 63 of 70, **not capable**: it put figures of a table in the wrong row, and Google's filter returned nothing for 7 of 58 real pages. Each seldom marks what it misreads |
| 8. Pick passages worth citing | document → exact quotes + names | extract | yes, for amounts approved or paid, and names, only | built | 4dhsem | 39 of 40 | 39 of 40 |
| 9. Extract typed facts | document → dates, events, money, duties, powers, norms, people and offices, lines | extract | partly: amounts approved and paid, a duty and its day, a thing done, an office held, in Spanish and from a table too; no norms, powers, events or people's lines | built | 843ch5, 6kg9g3, 7ezg7z, j63jg6, m3dd1t, 25zm7h | 40 of 40 | 38 of 40; twice it left out a day due |
| 10. Connect a document to questions, themes or cases (incl. spotting a response to a case) | document + record → link with quote | extract, investigate, explore | no | built | 4dhsem, zkyqpz, 3r4djs |  |  |
| 11. Read an outside policy into statements | policy → proposed statements | extract | no | built | r3byxf |  |  |
| 12. Table structure, column roles, recipes, lint | table → types, structure, calculation | extract, ask, investigate | no | `propose_calculation` is allowed by part, but no such tool in `tools.ts` | fahg3b, j63jg6, vq7txc |  |  |
| 13. Clean text; choose parts to interpret | text → derived text; parts with quotes | extract | no | built (parts); cleaned text is provisional canon | 0z3x76, ekk9ac |  |  |
| 33. Note beside a source | document + question → short account, each sentence quoted | draft | no | built | fen5qw |  |  |
| 37. Translate a passage | text + language → text | draft | no: no form uses another language | built | 6mxbdz |  |  |

## Finding

| Job | In, and out | Part | Tested | State | Canon | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|---|---|---|---|
| 1. Answer a question from the record | question + record tools → quoted answer, or "not in record" | ask | yes (fact, absent, cause, verdict, injected, repeat, long) | built | zjwnw1, ba8n5t | 68 of 70 | 67 of 70, asked with `brief` |
| 15. Follow a trail through the record | matter + tools → departures from terms | investigate | yes (trail, clean, injected, long) | built | bg71yn, tg1zjb | 40 of 40 | 38 of 40 |
| 16. Find support for and against a claim | claim → two lists | investigate, check | yes, both | built | bg71yn | 19 of 20 | 10 of 10 |
| 17. Suggest another account of support; hypotheses | question → alternative basis; hypothesis | investigate, explore | yes | built | vy772v, vdg7nx | 17 of 20 | 20 of 20 |
| 22. Explore a question unasked | question + record → what nobody noticed | explore | yes: values that differ, and four other kinds of thing out of order; not unattended | built | bg3m67, qr7tsf, gws219 | 49 of 50 | 47 of 50 |

## Checking

| Job | In, and out | Part | Tested | State | Canon | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|---|---|---|---|
| 14. Flag redaction candidates | document → places to redact | check, extract | no | built | jxjkb9 |  |  |
| 23. Adversarial check of a question or project | passages → conflicting values | check | yes (conflict, clean, injected, repeat, long) | built | v21az0, bg71yn | 50 of 50 |  |
| 24. Judge whether two statements contradict; name respects in which they may differ | pair → 1 of 5 labels; respects | check | no | code exists, switched off (`IS_JUDGING_MEASURED=false`) | qtt0qv, 74bbh4 |  |  |
| 25. Set an act beside a norm; find passages for its questions | act + norms → aligns/diverges/open rows + passages | check | no | built | bjt473, n6hchy, dwfzth |  |  |

## Planning

| Job | In, and out | Part | Tested | State | Canon | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|---|---|---|---|
| 26. Propose options, routes, next steps | record + rules → options | check | partly: open routes only; no steps, no "suggest on this page" | built | px4gjz, 3kj6zw | 10 of 10 |  |
| 27. State an action's laws, risk tier, what a request seeks, clock dates | action → labeled entries | check | no | built | edrpre, b3280c, 372vkk |  |  |
| 30. Theories for a counsel packet | matters + norms → candidate theory, remedy | check | no | built | g4s4a6 |  |  |
| 39. Draft a reading guide / a procedure guide | document kind or law → checklist, routes | ask / check | no | built | cg7pwa |  |  |

## Writing and sending

| Job | In, and out | Part | Tested | State | Canon | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|---|---|---|---|
| 29. Point out accusing or policy sentences | outgoing text → sentences + why | check | no | built | edrpre, fbybmj |  |  |
| 31. Draft letters, requests, filings, templates | facts + wants → text, missing facts named | draft | partly: one letter type, plus missing fact, reason refused, injected | built | 581nzs, 0qxnhg, edrpre | 39 of 40 |  |
| 32. "Help me write this" for a field | typed words → better words, no new facts | draft | no* (nearest is 31) | built (17 fields, letters included) | 7rprh4, dfk3b4 |  |  |

## Publishing

| Job | In, and out | Part | Tested | State | Canon | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|---|---|---|---|
| 34. Draft a case's account in 2+ framings | case evidence → framings incl. what cuts against | case_account | yes | built | m115rj | 20 of 20 |  |
| 35. Check each account sentence against what it cites | account + evidence → doubts | case_account | two batteries, plain errors and ones easily read over, in short accounts; no long account, no real papers | built | brt1ka, v7pe58 | 50 of 50 | 49 of 50; every error found. `gemini-3.5-flash-lite` misses the finer ones: 6 of 20 |
| 36. Draft "what changed" in an edition | two editions → description | case_account | no | built | pkszen |  |  |

## Following up

| Job | In, and out | Part | Tested | State | Canon | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|---|---|---|---|
| 3. Set up standing work | wish → a follow, watch, sweep or request to plant | ask, investigate | no | built | crkvxx |  |  |
| 4. Read a standing question again, unattended | question + new material → answer, read-only | ask | partly: same skill; no "what is new", no unattended form | built | xrdpye, 31bbb5 | the same skill as 1; not tried unattended | the same skill as 1; not tried unattended |
| 28. Lay out a reply claim by claim | letter + claims → bearing on each | check | no | built | 37bgcp, g9q390 |  |  |

## Civicsmith itself

| Job | In, and out | Part | Tested | State | Canon | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|---|---|---|---|
| 2. Turn a plain request into something made or done* | free words → proposed step or act | ask | no (Q&A only) | built | zjwnw1, gqnn38 |  |  |
| 38. Translate the interface's words | short strings → drafts | none seen (yqsc3s, 5dbd27 say the assistant) | no | designed, put off | 5dbd27, j8x901 |  |  |
| 40. Write a wizard script; walk a member through one | wish → script of steps | none | no | asking side built; the assistant doesn't take it yet | 37g14z, gkk1bp |  |  |

## What no AI does

Concluding, determining or saying that a rule was broken; inferring a cause; stating significance; scoring people; using a figure or rule of its own knowledge (`4p2ssf`, `dwfzth`, `8hbfjw`, `8xbhx6`, `mm1ddk`, `ba8n5t`). Writing a member's reason; choosing the question; accepting its own proposals; capturing, publishing, filing or sending; approving scripts or guides; reading what is kept away from it (`5sn82d`, `ahewj0`, `1jm62j`, `9hp1m2`, `yvjrw0`, `rdgm2h`, `ktrr5h`, `cg7pwa`, `hjk254`).
