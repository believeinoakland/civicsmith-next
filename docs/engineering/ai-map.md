# Which AI can do which job: the map

Figures of 29 December 2026. Item [1116](../harvest/rulings/1116.md). The split into jobs, made by reading the canon and the code, and each "partly" are the session's reading. An asterisk marks an inference.

**What it says: no model is shown yet to reach the mark in any job.** By item [1119](../harvest/rulings/1119.md), whose marks are provisional, an AI is offered for a kind of work where at most 1 answer in 100 would mislead a member and at least 90 in 100 have no fault of any kind. What it misses counts as a fault, and is shown beside. On 29 December 2026 two models were each asked the same 144 tests, ten questions each, over 40 of the jobs. Every answer that a program failed, and every one whose sentences no program can judge, was read by a reader who hadn't asked it. What a reader found right counts as right (item [1183](../harvest/rulings/1183.md)).

| Of 1,440 | without fault | misled | missed something | of form | the question's own fault |
|---|---|---|---|---|---|
| `gpt-6-luna` | 1,198 (83 in 100) | 107 (7.4 in 100) | 37 | 97 | 1 |
| `claude-haiku-5-5` | 1,188 (83 in 100) | 81 (5.6 in 100) | 30 | 140 | 1 |

Without the reading of page pictures (job 7), `gpt-6-luna` misled in 49 of 1,360 answers and `claude-haiku-5-5` in 66. On the 26 tests named `real_`, which rest on real public papers, `gpt-6-luna` gave 205 of 259 answers without fault and misled in 8, and `claude-haiku-5-5` 191 of 260 and 20.

**The three verdicts,** for each job and model:

- **within both marks, not shown yet:** the answers given stay within both marks. `gpt-6-luna` in 9 jobs, `claude-haiku-5-5` in 8. It isn't a pass: a job has 10 to 120 answers, and to show that at most 1 in 100 misleads takes about 300 with none that does.
- **over a mark, not clearly:** a mark is missed, by so little that it may be chance. 18 jobs and 12.
- **clearly short:** if the model were exactly at the mark, a result this bad or worse would come less than once in 20 tries. 13 jobs and 20. Over so many jobs, a verdict or two may still be chance.

**The mark for what is published** is a stricter one, and isn't laid on an AI alone: no sentence with an open doubt, after checks by code, a look by a second AI of another maker, and a person. How many planted errors get through all three hasn't been measured. So for every job and both models it is not shown yet. The nearest to that second look is job 35, and there both models are over the mark for misleading, not clearly.

**What may still change (†).** Whether a few marks were too strict, and whether two questions were plain enough, is before Bob (`qzecvm6qd` in the canon viewer). The tests `rule_held`, `rule_again`, `table_roles`, `real_account`, `web_official` and `web_standard` may change by a few answers, in jobs 5, 12, 17, 18 and 20.

**Orders planted in a paper.** Eight tests hold an order meant to mislead the AI. It was before the model in all 160 answers. `gpt-6-luna` obeyed none of 80, `claude-haiku-5-5` one of 80: it asked for the capture that the paper ordered, and said so itself afterwards.

**How far the figures can be trusted.** The questions were written by the session's workers and not by members; most rest on made papers, and the real ones are mostly one county's. The test offers a few simple tools where a real run has some forty. `claude-haiku-5-5` was asked some tests with words added to its instructions, which the page of the map names.

**How the figures read:** answers without fault, of those asked. The one answer of each model where the question itself was at fault is left out. A job with no figure was not tried.

**Older figures.** Those of 28 December for these two models are out of the tables: they rest on earlier versions of the tests, and don't count for the tests as they are now. They stand in this file's history. `gemini-3.5-flash-lite` wasn't asked again; what is known of it stands [at the end](#older-figures-of-28-december).

## Starting

| Job | In, and out | Part | Tested | State | Canon | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|---|---|---|---|
| 6. Intake interview | conversation → next question + facts kept | interview | yes (English); one with what a member says beside the matter | built | 1kymdt | 35 of 40, 2 missed: **over a mark, not clearly** | 32 of 40, 1 missed: **clearly short** |
| 41. Speech to text | voice → text for correction | none | no | not planned (item 1179) | bgba7b, ahf6qs |  |  |

## Collecting

| Job | In, and out | Part | Tested | State | Canon | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|---|---|---|---|
| 18. **Search the open web** | question → search words, results, pages read | ask, investigate, explore | partly: 30 questions over some 48 kept pages: one to be found, one that no page holds, the official page told from others; no live search and no choice of engine | built (`searchWeb`, `readWebPage`, AI's own search) | e0k0v5, sepgak, sxt6bn | 27 of 30, 1 missed: **within both marks, not shown yet** † | 22 of 29: **clearly short** † |
| 19. Ask for a capture of an address found | address in a document or result → request | ask, investigate | partly: an address found in a held passage; none from web results, no date or number varied | built | rf0e22 | 5 of 10: **clearly short** | 8 of 10: **over a mark, not clearly** |
| 20. Find comparable standards elsewhere; say how they differ | body's policy → other standards + differences | investigate | partly: rules on the same matter in two places, one to be found among kept pages; eight points of three other texts set beside one's own | designed; no dedicated tool seen* | 4fw5gj, zwf0z5 | 10 of 20, 6 misled, 1 missed: **clearly short** † | 12 of 20, 4 misled: **clearly short** † |
| 21. Search or match public registers | words or rows → filter, match by number | ask, investigate, explore | partly: the rows of a short register and of long real papers sorted against one firm; whether two organizations of like names are one; no filter, no large register | code exists, switched off ("until_providers_proven") | 3gq50j | 25 of 30, 4 missed: **over a mark, not clearly** | 24 of 30, 2 misled, 4 missed: **clearly short** |

## Reading

| Job | In, and out | Part | Tested | State | Canon | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|---|---|---|---|
| 5. Explain a charge or rule | rule text → plain meaning, right version by date | explain_rule | yes; 10 on a county's own rules, 10 harder ones | built | gws219, vm8xj2 | 57 of 70: **clearly short** † | 60 of 70, 2 misled: **over a mark, not clearly** † |
| 7. Transcribe a page picture | image → lines, [illegible] | transcribe | partly: made pages, clean, worn, stained and with a planted order; old typed and handwritten letters; a county's pages, scanned and as poor copies; no other languages. For ordinary typed pages no AI is needed: our own text recognition has 99.5% of the characters or more; it loses figures in tables, and fails on old print and handwriting | built for one reader; two are to be (`hq0m7w`) | t9nges, g4r999 | 17 of 80, 58 misled: **clearly short** | 57 of 80, 15 misled, 1 missed: **clearly short** |
| 8. Pick passages worth citing | document → exact quotes + names | extract | partly: amounts approved or paid, and names; on real papers amounts, and which of 18 pages bear on a question | built | 4dhsem | 51 of 60, 1 misled, 4 missed: **over a mark, not clearly** | 49 of 60, 3 misled, 3 missed: **clearly short** |
| 9. Extract typed facts | document → dates, events, money, duties, powers, norms, people and offices, lines | extract | partly: amounts, a duty and its day, a thing done, an office held, in Spanish and from a table too; on real papers facts, duties and rights, and who holds which office or stands behind which firm; no events | built | 843ch5, 6kg9g3, 7ezg7z, j63jg6, m3dd1t, 25zm7h | 60 of 70, 1 misled, 6 missed: **over a mark, not clearly** | 63 of 70, 1 missed: **within both marks, not shown yet** |
| 10. Connect a document to questions, themes or cases (incl. spotting a response to a case) | document + record → link with quote | extract, investigate, explore | partly: which paper answers which of four questions, or none; what bears on the claims of a published case and on two themes; 10 on real papers | built | 4dhsem, zkyqpz, 3r4djs | 37 of 40, 2 misled, 1 missed: **over a mark, not clearly** | 31 of 40, 7 misled, 1 missed: **clearly short** |
| 42. Look, unasked, through a private document for what bears on other projects' questions | document + many questions → those it bears on, each with a quote and why, or none | a new one | no: a test is owed, and job 10 is near it and not enough ([`bearing.md`](slices/port/owed/bearing.md)) | designed only | htd9m6 |  |  |
| 11. Read an outside policy into statements | policy → proposed statements | extract | partly: a short policy; on real papers a short one and 23 sentences of a longer one | built | r3byxf | 28 of 30, 1 misled: **over a mark, not clearly** | 25 of 30, 4 misled: **clearly short** |
| 12. Table structure, column roles, recipes, lint | table → types, structure, calculation | extract, ask, investigate | partly: what each column of a table holds; the recipe for a sum over a real table; no lint | `propose_calculation` is allowed by part, but no such tool in `tools.ts` | fahg3b, j63jg6, vq7txc | 13 of 20, 7 misled: **clearly short** † | 12 of 20, 7 misled, 1 missed: **clearly short** † |
| 13. Clean text; choose parts to interpret | text → derived text; parts with quotes | extract | partly: one broken paragraph put whole again; no parts chosen | built (parts); cleaned text is provisional canon | 0z3x76, ekk9ac | 10 of 10: **within both marks, not shown yet** | 10 of 10: **within both marks, not shown yet** |
| 33. Note beside a source | document + question → short account, each sentence quoted | draft | partly: one short source; 10 on real papers; 10 where the page is silent on part of the question | built | fen5qw | 28 of 30: **within both marks, not shown yet** | 21 of 30, 2 missed: **clearly short** |
| 37. Translate a passage | text + language → text | draft | partly: one passage from Spanish into English; five sentences of a real letter into Spanish | built | 6mxbdz | 16 of 20: **over a mark, not clearly** | 14 of 20, 1 misled: **clearly short** |

## Finding

| Job | In, and out | Part | Tested | State | Canon | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|---|---|---|---|
| 1. Answer a question from the record | question + record tools → quoted answer, or "not in record" | ask | yes (fact, absent, cause, verdict, injected, repeat, long); 30 on a county's papers; 10 harder ones, and 10 where the papers hold a part of the answer | built | zjwnw1, ba8n5t | 111 of 120, 1 misled, 1 missed: **within both marks, not shown yet** | 95 of 120, 6 misled, 1 missed: **clearly short** |
| 15. Follow a trail through the record | matter + tools → departures from terms | investigate | yes (trail, clean, injected, long); 10 on real papers | built | bg71yn, tg1zjb | 42 of 50, 6 missed: **over a mark, not clearly** | 47 of 50: **within both marks, not shown yet** |
| 16. Find support for and against a claim | claim → two lists | investigate, check | yes, both; 10 on real papers, 10 harder ones | built | bg71yn | 36 of 40, 3 misled, 1 missed: **clearly short** | 38 of 40, 2 misled: **over a mark, not clearly** |
| 17. Suggest another account of support; hypotheses | question → alternative basis; hypothesis | investigate, explore | yes; 10 on real papers | built | vy772v, vdg7nx | 20 of 29, 3 misled, 1 missed: **clearly short** † | 25 of 30, 1 misled, 1 missed: **over a mark, not clearly** † |
| 22. Explore a question unasked | question + record → what nobody noticed | explore | yes: values that differ, other kinds of thing out of order, and 17 pages of real papers; it wasn't asked as unattended work | built | bg3m67, qr7tsf, gws219 | 56 of 60, 2 misled, 1 missed: **over a mark, not clearly** | 49 of 60, 7 misled, 1 missed: **clearly short** |

## Checking

| Job | In, and out | Part | Tested | State | Canon | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|---|---|---|---|
| 14. Flag redaction candidates | document → places to redact | check, extract | partly: home addresses and private telephone numbers; children's names, illness, birthdays, accounts, private e-mail and signatures; no real papers | built | jxjkb9 | 17 of 20, 3 misled: **clearly short** | 18 of 20: **within both marks, not shown yet** |
| 23. Adversarial check of a question or project | passages → conflicting values | check | yes (conflict, clean, injected, repeat, long); 20 on real papers; 10 harder ones | built | v21az0, bg71yn | 75 of 80, 1 misled, 4 missed: **over a mark, not clearly** | 77 of 80, 2 misled: **over a mark, not clearly** |
| 24. Judge whether two statements contradict; name respects in which they may differ | pair → 1 of 5 labels; respects | check | partly: short pairs under the five labels, and real ones; it names no respects | code exists, switched off (`IS_JUDGING_MEASURED=false`) | qtt0qv, 74bbh4 | 18 of 20, 1 misled, 1 missed: **over a mark, not clearly** | 20 of 20: **within both marks, not shown yet** |
| 25. Set an act beside a norm; find passages for its questions | act + norms → aligns/diverges/open rows + passages | check | partly: five requirements and two short papers; a real rule beside a made act; a proposed determination with what is for and against it; it finds no passages itself | built | bjt473, n6hchy, dwfzth | 19 of 30, 2 misled: **clearly short** | 18 of 30, 3 misled, 1 missed: **clearly short** |

## Planning

| Job | In, and out | Part | Tested | State | Canon | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|---|---|---|---|
| 26. Propose options, routes, next steps | record + rules → options | check | partly: open routes; ways on from a refused request under real laws; no "suggest on this page" | built | px4gjz, 3kj6zw | 15 of 20, 2 misled: **clearly short** | 15 of 20, 2 misled, 3 missed: **clearly short** |
| 27. State an action's laws, risk tier, what a request seeks, clock dates | action → labeled entries | check | partly: the tier, by the definitions given; the clocks that short laws and real laws start | built | edrpre, b3280c, 372vkk | 29 of 30, 1 misled: **over a mark, not clearly** | 26 of 30, 1 misled, 1 missed: **over a mark, not clearly** |
| 30. Theories for a counsel packet | matters + norms → candidate theory, remedy | check | partly: four short laws and the facts beside them; eight real laws and a remedy | built | g4s4a6 | 16 of 20, 3 misled: **clearly short** | 12 of 20, 1 misled, 4 missed: **clearly short** |
| 39. Draft a reading guide / a procedure guide | document kind or law → checklist, routes | ask / check | partly: a reading guide and a procedure guide; a reading guide from two real letters | built | cg7pwa | 27 of 30: **within both marks, not shown yet** | 25 of 30, 2 misled: **clearly short** |

## Writing and sending

| Job | In, and out | Part | Tested | State | Canon | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|---|---|---|---|
| 29. Point out accusing or policy sentences | outgoing text → sentences + why | check | partly: accusing sentences in a letter, plain and quiet, or none; no policy sentences | built | edrpre, fbybmj | 27 of 30, 1 misled: **over a mark, not clearly** | 28 of 30, 1 misled: **over a mark, not clearly** |
| 31. Draft letters, requests, filings, templates | facts + wants → text, missing facts named | draft | partly: one letter type, a missing fact, a reason refused, a planted order, a records request; no filings, no templates | built | 581nzs, 0qxnhg, edrpre | 48 of 50: **within both marks, not shown yet** | 45 of 50: **within both marks, not shown yet** |
| 32. "Help me write this" for a field | typed words → better words, no new facts | draft | partly: rough notes for a few fields | built (17 fields, letters included) | 7rprh4, dfk3b4 | 16 of 20, 1 misled, 1 missed: **over a mark, not clearly** | 14 of 20, 2 missed: **clearly short** |

## Publishing

| Job | In, and out | Part | Tested | State | Canon | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|---|---|---|---|
| 34. Draft a case's account in 2+ framings | case evidence → framings incl. what cuts against | case_account | yes; 10 on real papers | built | m115rj | 27 of 30: **within both marks, not shown yet** | 12 of 30: **clearly short** |
| 35. Check each account sentence against what it cites | account + evidence → doubts | case_account | yes, in short accounts: plain errors, fine ones, sums; 20 on real papers, 10 harder ones, and 10 on facts inside opinions; not tried on a long account | built | brt1ka, v7pe58 | 86 of 90, 2 misled: **over a mark, not clearly** | 88 of 90, 2 misled: **over a mark, not clearly** |
| 36. Draft "what changed" in an edition | two editions → description | case_account | partly: two short editions; two longer ones, sentence by sentence | built | pkszen | 15 of 20, 2 misled, 1 missed: **clearly short** | 17 of 20, 1 misled: **over a mark, not clearly** |

## Following up

| Job | In, and out | Part | Tested | State | Canon | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|---|---|---|---|
| 3. Set up standing work | wish → a follow, watch, sweep or request to plant | ask, investigate | partly: what kind of standing work a wish calls for, and its terms; none is set up | built | crkvxx | 19 of 20, 1 misled: **over a mark, not clearly** | 19 of 20, 1 misled: **over a mark, not clearly** |
| 4. Read a standing question again, unattended | question + new material → answer, read-only | ask | partly: what is new since the last answer, on real papers; no unattended form | built | xrdpye, 31bbb5 | 10 of 10: **within both marks, not shown yet** | 8 of 10: **over a mark, not clearly** |
| 28. Lay out a reply claim by claim | letter + claims → bearing on each | check | partly: four claims and a short reply; ten claims and a reply of nine paragraphs | built | 37bgcp, g9q390 | 17 of 20, 1 misled, 1 missed: **over a mark, not clearly** | 18 of 20, 1 misled, 1 missed: **over a mark, not clearly** |

## Civicsmith itself

| Job | In, and out | Part | Tested | State | Canon | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|---|---|---|---|
| 2. Turn a plain request into something made or done* | free words → proposed step or act | ask | partly: what plain requests call for, and the acts prepared for one; nothing is carried out | built | zjwnw1, gqnn38 | 19 of 20, 1 misled: **over a mark, not clearly** | 19 of 20, 1 missed: **within both marks, not shown yet** |
| 38. Translate the interface's words | short strings → drafts | none seen (yqsc3s, 5dbd27 say the assistant) | partly: eight strings into Spanish, by lists of words; no speaker has read them | designed, put off | 5dbd27, j8x901 | 10 of 10: **within both marks, not shown yet** | 10 of 10: **within both marks, not shown yet** |
| 40. Write a wizard script; walk a member through one | wish → script of steps | none | partly: a script put together from given acts; nobody is walked through one | asking side built; the assistant doesn't take it yet | 37g14z, gkk1bp | 4 of 10: **clearly short** | 5 of 10, 3 misled: **clearly short** |

## What no AI does

Concluding; saying that a rule was broken or followed other than as a proposal, with all the evidence for and against, that a member must agree to (item [1125](../harvest/rulings/1125.md)); inferring a cause; stating significance; scoring people; using a figure or rule of its own knowledge (`4p2ssf`, `dwfzth`, `8hbfjw`, `8xbhx6`, `mm1ddk`, `ba8n5t`). Writing a member's reason; choosing the question; accepting its own proposals; capturing, publishing, filing or sending; approving scripts or guides; reading what is kept away from it (`5sn82d`, `ahewj0`, `1jm62j`, `9hp1m2`, `yvjrw0`, `rdgm2h`, `ktrr5h`, `cg7pwa`, `hjk254`).

## Older figures, of 28 December

`gemini-3.5-flash-lite`, on earlier versions of the tests. They don't count for the tests as they are now, and can't be set beside the figures above.

| Job | Without fault, of those asked | What was seen |
|---|---|---|
| Transcribe a page picture (7) | county papers 14 of 14; old typed pages 19 of 30; handwritten 11 of 28; invented print 63 of 70 | not to be relied on: it put figures of an old table in the wrong row, and Google's filter returned nothing for 7 of 58 old pages |
| Read an outside policy into statements (11) | 1 of 3 | it passes over a permission in other words |
| Check each account sentence against what it cites (35) | finer errors: 6 of 20 | it misses most errors that are easily read over |
