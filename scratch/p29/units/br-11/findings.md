# br-11: the blind reading of the eleven draft lists

Read by a session that hadn't seen account.md or left.md until the end; no person has read them. Order: the law, my own questions, the lists, the drafts on paper, invented cases (reader/a.ts, b.ts), then the account.

**Sources.** Every section's record was fetched again from the Legislature's `pubinfo_2027.zip` and `pubinfo_2025.zip`: all 63 files are the same, letter for letter, as in law/out. Every text in texts.ts stands in the record it names. The days from which each text holds agree with the records' notes.

## Mended (by weight)

| List | What was wrong | Would have stated | Commit |
|---|---|---|---|
| 4 | An emergency whose own proclamation sets an end ("expires on 11 February") was held to a review it may not have needed; no question asked for one | false "not followed" | 84bd9b57e |
| 6 | An oath taken weeks before the term begins started the 30 days; about a named person | false "not followed" | f0bdafaba |
| 6 | The yearly statement that excuses was looked for in the Commission's record alone, though one of December 2025 may lie with a clerk | false "not followed" | f0bdafaba |
| 6 | An office's bare name on a paper ("The City Attorney", say of whoever signed) read as the person's own office | false "not followed" | f0bdafaba |
| 3, 2026 | A request of an evening counted from four days on at most; over the closed days from 23 December it is twelve | false "not followed" | 0ba5d8171 |
| 1, 2 | A place of posting "closed to the public" gave a "no", even "closed on Sunday", though the notice may have been at an open place too. The draft on paper said so as well | false "not followed" | 30bcdee5d |
| 7 | The minutes were searched without "AB 2561" (the law's usual name), "hiring", "workforce", "vacant", "unfilled" | false "not followed" | 59d493520 |
| 8 | Of two hearings only the last one's agenda counted | false "not followed" | 40376f348 |
| 5 | "Responses requested from" was taken as binding; some juries ask so of one who isn't bound | false "not followed" | 3abcd3d77 |
| 5 | The council's approval had no last day: a mayor's letter in time and a council's vote after the 90 days read "followed" | false "followed" | 3abcd3d77 |
| 5 | A letter's own day alone showed that it went to the judge | false "followed" | 3abcd3d77 |
| 5 | Nothing said that the comment may pass over findings, though the sentence asks for a comment "on the findings". Now open, so list 5 no longer says "followed" | false "followed" | 3abcd3d77 |
| 7 | A hearing only "opened" counted as the presentation | false "followed" | 59d493520 |
| 1, 2 | "The item was cancelled" in minutes read as the meeting cancelled | false "asked nothing" | 30bcdee5d |

The drafts on paper were wrong too on lists 1, 2, 4, 5 and 6, and are corrected in the same commits.

**What it costs.** List 4 needs the emergency's own papers, or the clerk's word that they set no end. List 6 needs the day the term began. List 3 for 2026 can't tell a determination made on days 11 to 22 (before, 11 to 14 and the holidays).

## Looked for and right

A keeper's letter on the website laid before the question on the physical place; "revised", "draft" or "supplemental" agendas; a letter that names another meeting; amendments of a budget; a deputy or assistant to an office; a county's health emergency; a report merely received: each reads "not known". Elections Code § 21160(e), "notwithstanding Section 54954.2", asks five days or 72 hours, so it never excuses less than 72. § 933(c)'s first sentence is the same in both texts.

## Left, for the person who reads them

- The samples and words are made up. Until real papers' words stand there, most papers will read "not known".
- List 6: the Commission's regulations are unread. The list could state "not followed" of a named person; only `disputed` and the missing readings hold it back. It must not ship before they are read.
- List 6: that a yearly statement is "for the same jurisdiction" rests on whoever lays it: "for the County" is read as a yes for a city's office too.
- List 3: a request taken back, or left unclear, isn't told apart. It stands in `disputed`.
- List 1: Elections Code §§ 21524 to 21596.4 weren't read.
- S1: an order that suspends a range of sections, naming neither the section nor the law, wouldn't be found by the search words.

## The fairness point

It is so, and after my mend of list 5 it is seven of eight: only list 7 can say "followed". Two causes:

- **The form,** for what it can't ask: an hour, a place or items that a paper names (1, 2, 8), a day of the year (8), a duty that comes back (4).
- **The drafts' own choice,** for another duty in the same text that they leave aside (1, 2, 3, 5, 6). The form has no field for what a list speaks of, so honesty makes each of these open. A field alone would free 3, 5 and 6, and 4 for one stretch; 1, 2 and 8 too if they speak only of posting, and of the hearing and filing.

*The canon:* `7kx8wp` asks the same care for "followed"; `rk77wf` that a list's examples end each way; `c4nwjv` one outcome for each norm. So these seven, as they are, don't meet `rk77wf`. (`readList` asks only for the outcomes a list can reach, so it doesn't see that.) `civicsmith-states-breach.md` and the drafts say that the sentence must say what the list speaks of. Items 990 to 1031 say nothing of a list that can end only one way; by 1031 (1) a case says of a missing outcome only that there is none, so an office that did right gets no word of it. What to do about it isn't settled: it is Bob's, in q.md, on `7kx8wp`, where no question is open.


# The second blind reading (third reading in all), 27 December 2026

Order: the law's texts, the lists, invented cases by the program (reader2/p1.ts, p2.ts), the eight commits, and only then what stands above. All of it is mended in d058cc260, in the drafts and on paper, but the first line.

| List | What was wrong | Would have stated | Where |
|---|---|---|---|
| 3, 4, 5, 6, 8 | **The form itself** (`src/silence.ts`): a day named in a keeper's letter is held against the earliest last day, and the contract says the latest. "No determination was made by 14 March 2026" comes to "not followed", though the last day may be Monday 16 March and it was determined then; so does "no response was received by 20 September 2026", a Sunday | false "not followed" | not mended, as the form was to stay; notice nf6cmnnnw on `AbsenceFrom` |
| 6 | The lists of statements were searched by the person's whole name; one that has it as "Example, Ada" read as silent. Now by one word of the last name | false "not followed", of a named person | d058cc260 |
| 6 | That none was mailed rested on the clerk's list alone. Now on both records | false "not followed" | d058cc260 |
| 5 | The court's file was searched for "city council" and not "city", "mayor", "county": "Response of the City of Marlow" was passed over | false "not followed" | d058cc260 |
| 2 | "The committee is created by resolution of the city council" read as a legislative body; one of less than a quorum of the council is none (§ 54952(b)). Now commissions and boards alone | false "not followed" | d058cc260 |
| 4 | The heading "Resolution of the City Council" read as the Council's own proclamation, though it may ratify an official's: 64 days from the one, 57 from the other | false "not followed" | d058cc260 |
| 8 | A late agenda told though another hearing, not laid, may have had one in time. New question `another_hearing`, whose "no" is the secretary's word | false "not followed" | d058cc260 |
| 3 | The request's file was searched without "extending", "more time", "closed", "withdrawn" and the like, so a letter without the words sought was passed over | false "not followed" | d058cc260 |
| 7 | A hearing before a committee could be laid, and the paper says that this can't be told. New question `before_a_committee` | false "followed" | d058cc260 |
| 4 to 8 | The emergency's own papers, the minutes and the Governor's orders were searched by too few words (4: "effective", "days", "declaration"; orders: the number that a chapter begins with) | made more careful | d058cc260 |

**The eight commits** 30bcdee5d to 40376f348 and merge 6187bcca6: right as far as they go; the merge changed nothing by hand. 40376f348 tried only hearings that somebody laid, which the new question of list 8 completes; f0bdafaba asked both records for the yearly statement and not for the mailed one.

**Seen and left.** List 4: whoever lays the proclamation before `began` and the ratification before `first_stretch` contradicts themselves, and the list then counts from the proclamation alone. That is a paper laid before the wrong question, which the contract leaves to whoever checks the case. List 7, for a budget of June 2025: the law was in force and the text has no first year, so the list speaks of it.


# The flaw nf6cmnnnw, and a reading of d058cc260 (27 December 2026)

**The flaw was real.** `silenceOf` held a day in a keeper's letter against `until.days[0]`; now against `last`. Test in questions.test.ts, "what the keeper of the record wrote", fails without it.

**The other way round, found with it:** "took no vote between 10 March 2026 and 1 April 2026" (also "10 March 2026 to 1 April 2026"), with 3 March the last day, read "no". A sentence that names two days is now `other_day`; the contract's rule on silence says so.

**Read for the same slip and right:** the rest of silence.ts (from the earliest first day to the latest last; a list's reach; the letter's own date); `roleOf` and `counting` in deeds.ts; `standsAs`, `ofKind`, `limitsOf` in values.ts; `inForce` in outcome.ts; `counted` and `possible` in days.ts; `checkWindow` in list.ts. slice/case-judging compares no day with a last day of its own: it works the outcome out by this package, and checks only days given and a list's reach. slice/norm-answers (origin/claude/br-3b, 7b4ff4963): none either; act.ts and then.ts take the first and the last day and try both.

**Left:** a letter with one day after a comma ("took no vote on the contract, 10 March 2026") counts, since the day may be the letter's own; it could be a meeting's. A letter dated on the last day itself counts, as the contract says.

**d058cc260 against the law's texts.** § 3502.3(a)(1) "before the governing board" and § 42127(a)(1) "Hold a public hearing", "The agenda for that hearing": both questions ask that. Mended:

| List | What was wrong | Where it led |
|---|---|---|
| 7 | `presented` said "The board held the public hearing" where `before_a_committee` is yes | a false sentence beside "can't be told" |
| 8 | "No other public hearing" doesn't say other than which; a team that laid one of two could read it as one alone. Now "only one", or "no second" | false "not followed" |
| 5 | The court's file wasn't searched for "authority", "agency", "commission", "schools", "commissioners" | false "not followed" |

**Seen and left.** List 8: a yes of `another_hearing` stands in for an agenda in time, though that hearing's agenda isn't asked for. It can't read "followed" while the open questions stand beside it; whoever frees those must ask for that agenda first.
