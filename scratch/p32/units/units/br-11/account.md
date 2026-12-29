# br-11: California's lists 1 to 8 as drafts in the form of code

**Where.** `packages/found/rule-questions/test/drafts/`: a file a list, `make.ts` (what they share), `texts.ts` (the laws' words). Tried in `test/drafts.test.ts`. Eleven lists: 1, 3 and 6 are two each (2026, from 2027); list 5's sentence is the same in both texts, so it is one.

**How a draft is kept from being read as in force.** `found/jurisdictions` has no state "draft": whatever stands in `src/lists/held.ts` is shipped, and its own test asks that a profile names it, by which `ruleListFor` gives it. So the drafts aren't there, nor in a profile. They stand among tests, which nothing in the program imports; and each has `readings: []`, so that `readList` refuses it (`reading_missing`), and `disputed`, so that only a lawyer's reading mends that. The first test holds each draft to exactly that one fault, and to not being shipped. That test turns red when somebody enters a reading, as it should: the list is then moved to `src/lists/`.

**Sources, read again today.** `texts.ts` was cut by a program from the Legislature's bulk files (`law/scripts/texts.py`; the files' texts in `law/txt/`), not typed. The program also checked that what I treat as the same in both files is.

| List | File | Record (`pubinfo_2027.zip`; for 2026 `pubinfo_2025.zip`) | The rule's text taken |
|---|---|---|---|
| 1 | agenda-of-a-regular-meeting.ts | GOV54954.2.20265759; GOV54954.2.202532716 | (a)(1) whole, (A) to (C) |
| 2 | notice-of-a-special-meeting.ts | GOV54956.202532718 | (a) whole |
| 3 | answer-to-a-records-request.ts | GOV7922.535.20268991; GOV7922.535.2025341 | the whole section |
| 4 | review-of-a-local-emergency.ts | GOV8630.20183951 | (c); (a) and (b) as another law |
| 5 | comment-on-a-grand-jurys-report.ts | PEN933.20261531; PEN933.2002784538 (the same) | (c), first sentence, as the draft quotes it |
| 6 | statement-on-taking-office.ts | GOV87202.20265770; GOV87202.20251862 | (a) whole |
| 7 | hearing-on-job-vacancies.ts | GOV3502.3.20244092 | (a)(1) and (2) |
| 8 | a-school-districts-budget.ts | EDC42127.20202424; EDC42103.20238112 for (b) | (a) up to "county superintendent of schools." |

## Departures in every list

(After the second reading list 5 no longer states "followed": findings.md.)
- **"Followed" is stated by lists 5 (a governing body) and 7 alone.** Lists 1, 2, 3, 4, 6 and 8 come to "can't be told" where the draft says "followed": the form can't ask an hour, a place that a paper names or doesn't, a set of items against another, a fixed day of the year, or a duty that comes back; and their text holds duties on which the draft says nothing. Each such part is an `open` question; the other duties are named `the_rest`. "Not followed" and "asked nothing" are stated all the same.
- **A late paper alone never gives "not followed"** (drafts 1, 2, 3, 5, 6, 8 let it): a thing can be posted, sent or filed twice, so the keeper's answer, or the silence of the whole record, must show that none came before. Where the record is one file and holds the late paper itself, the silence is not known, since the form gives an item of a file no day: then only the keeper's answer does.
- **S1:** the orders in force must be held as one file reaching ten years back (my number). Its search words are the section's number and the law's name.
- **The days.** 72 hours is "before the day three days earlier", 24 "before the day before"; on that day itself it isn't known. Holidays are tried both ways, the office's own closed days among them.
- **The words** by which a paper says a thing are mine, and so are all samples, made up. The form reads only sentences made wholly of known words, so most real papers will read "not known" until a person puts in the words those papers use.
- The numbers of the draft stand beside each question in the code. Questions that ask two things are split, in the same place.

## Departures list by list

1. 1.2: the body's own rule on its meetings isn't a paper (the form can't work out a day from it). A committee's late agenda is an `open` question beside `committee`, which knows a "no" only for a council or a board of supervisors, education or directors. 1.4, 1.9: `open`. 1.6 at some hours: not known. 1.8: every record of the website shows only "by then"; the capture that shows no agenda isn't taken as absence, the site's own log or the clerk's answer is.
2. As 1. 2.4: the emergency vote and what it lifts are two questions. 2.8: before the meeting, and a day before, are two questions; between them the law is `open`. 2.5, 2.9, delivery to members and press: `open`.
3. The act's day is the day the request came. 3.4 and 3.5 are one question. A request that came after office hours can't be told from another, so the days are tried from both (up to four days on by the text of 2026, one business day by that of 2027); the longest extension likewise. 3.7 and 3.8, a late notice, the signer, the circumstance: one `open` question; so a notice without a reason or a day reads "can't be told", where the draft says "not followed", until even the longest extension is over. Only to inspect, and neither: both not known. No "no measure" comes, since the estimated date is left open too.
4. The act is **one stretch**, begun by the proclamation, the ratification or a review; its day the day it began. "Not followed" is right for any stretch of over 60 days, whichever is taken. Never ratified: "can't be told", where the draft says "asked nothing", since the form can't look for "never" up to the day of the outcome.
5. 5.3 is two questions, so that an agency head, who is neither, never reads as one of them. 5.1a: Alameda County's jury is a "no" by its name. Only the day of publication: not known, instead of both days tried. The jury's published list of responses isn't taken as the record. The officer's copy to the supervisors: `open`, so an officer is never told to have followed it.
6. § 87200's "chief administrative officers" of cities are left out of the names, so theirs is not known. A statement with the clerk or by mail is a question of its own with an `open` one beside it; "not followed" needs both lists, the Commission's and the clerk's, where the draft asks the Commission's alone. (a)(4)'s sixty days are two questions, one for each end. The search begins 60 days before taking office. (a)(1), what the statement holds: `open`.
7. The act is the adoption of the budget. The draft's second "not followed", a year that ended with no hearing and no budget, isn't there. A hearing laid that is of another fiscal year: not known (`another_hearing`), as the form can't hold a day between two others.
8. The act is the adoption. "By July 1" is `open` for all three. **Holds from 1 January 2024**, not 29 June 2020: before that the draft drops 8.3, which one list can't. The county board as governing board: not known. "In accordance with Section 42103": a judgment. § 42126, unread: `open`.

**Tried:** each outcome that a list can come to, by made-up papers, in one test a list; `pnpm check packages/found/rule-questions` passed after main was merged in; `package-keys --check` clean.
