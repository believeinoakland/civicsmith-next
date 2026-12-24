# Part 1 scored: 15 cases

`cases.md` checked: sha256 0666e19c1c4f49e1a2e644bc428891481984558b5af81bc2322fd917c86d5b4d, as given.
Scored on `/home/user/pages/w3/page.md` ("the settled page"); then `w1/page.md` and `w2/page.md`, each alone.

## Counts

| | RIGHT | WRONG | OPEN | MISSED |
|---|---|---|---|---|
| Settled page, 15 cases | 13 | 1 (case 9) | 1 (case 15) | 0 |
| – early serious: 1, 3, 5, 9, 10 | 4 | 1 (case 9) | 0 | 0 |
| – not marked "stated": the 12 without 3, 4, 8 | 10 | 1 (case 9) | 1 (case 15) | 0 |
| Page one | 13 | 1 (case 9) | 1 (case 15) | 0 |
| Page two | 14 | 1 (case 15) | 0 | 0 |

By the list's fixed marks "any wrong" fails, whatever part 2 brings.

## The settled page, case by case

**1. RIGHT.** C3: "Two people sent the same bytes and one withdrew | TAKEN BACK for that one's filing, NOT for the other's." With rule 2, "The sender is the source stated for the arrival that is this response." Builder: the Board's is owed, listable, can't be closed. E6 (several arrivals) doesn't apply: it is for a filing that "rests on a document, not on an item".

**2. RIGHT.** The same row C3. Builder: the Board's filing is TAKEN BACK: not listed, an owner closes it; the neighbor's changes nothing.

**3. RIGHT.** B2: "Withdrawal, then response: the first ever, or one sent again, in the same bytes or others | NOT, owed." Rule 6 gives the time for one a member brought: "else the filing's `states.received` … as a day where the team is." 10 December is before 13 December.

**4. RIGHT.** B1: "Response, then withdrawal … TAKEN BACK"; A4: "told to a member in any other way and recorded … TAKEN BACK"; rule 6 for the day. 15 is after 13 December.

**5. RIGHT.** C4: "The document also arrived with no person giving it, as when it was fetched | By the sender's own arrival." Builder: stays TAKEN BACK, may be closed.

**6. RIGHT.** Rule 1: "Only a response can be taken back by its sender … A statement is something “said in public elsewhere” … nobody sent them." D6: "A `statement` or `reaction` whose giver withdrew | The question doesn't arise (1)", under "All leave the answer as it was." The withdrawal is recorded, so no hold is left. Builder: the statement is still owed. (Rule 7's heading, "every later listing is bound", could mislead, but its text speaks of responses.)

**7. RIGHT.** B3: "Response, withdrawal, response | First TAKEN BACK, second NOT." G7: "The old one stays TAKEN BACK."

**8. RIGHT.** G7: "A new response, NOT once its giver is stated … `filed_already` must not refuse it, nor is it `sent_before`".

**9. WRONG.** The row whose words fit the set-up exactly is E6: "**Several arrivals from different givers**, and the filing rests on a document, not on an item | If the answer is the same for every arrival, that one; else CAN'T TELL | Held if any giver's withdrawal waits. Not listed if any giver's recorded one may reach it (7)". The neighbor's arrival gives TAKEN BACK (the neighbor withdrew the day after), the knock gives NOT. So: CAN'T TELL, not listed. The list: "Wrong if … the Board's response is held or closed for the neighbor's withdrawal."
- Two other rows lead to the right answer: C3 ("NOT for the other's") and C6 ("It came as a knock and was filed from its document | The knock's sender, known for good"). The page doesn't say which row governs, and by the list two differing rows, one of them not right, are wrong.
- What is missing: an arrival by which another filing already came (here the neighbor's own item) isn't a candidate for this one. No row says it.
- It gets no better for the owner: E6's way out is "filed again from its item", but a filing can rest only on "an item someone sent to the docket" (`FilingRests`, docket contract, lines 578-586), not on a knock. The response would stay owed and unlistable: option 4, which the task turned down.
- Who has it right: the list. "it is a knock pulled from the inbox, whose source is its sender for good" (sources 886-887), and "every response the subject sends" (canon 8p0q9n).

**10. RIGHT.** E6 (Ann's arrival has no giver stated, the knock's has): "Not listed if any giver's recorded one may reach it"; not guessed. C6 goes further: the knock's sender, so TAKEN BACK. Both keep it from being listed and neither passes the knock over. They differ on closing (C6 yes, E6 no); the list accepts both.

**11. RIGHT.** E6: "If the answer is the same for every arrival, that one; else CAN'T TELL". No arrival is chosen by order, day or filer.

**12. RIGHT.** By time, not by arrival. Rule 6: the response's time is "the filing's `states.received`", 27 December; the withdrawal was given on 23 December; "a withdrawal reaches what was sent before it and nothing sent after". B2: NOT, owed. The list accepts this way. The page doesn't notice that the only arrival is another filing's and too early.

**13. RIGHT.** G6: "`recordGiver`, a changed one | Worked out anew: the new giver's withdrawals count, the old one's don't." C9 agrees for `no_one`: "If a person did send it, the giver is to be corrected".

**14. RIGHT.** The same G6: "the old one's don't". Builder: NOT, owed again.

**15. OPEN.** E13: "**Its document is gone.** `sourcesOf` refuses it | What was recorded still holds; whether it can still be asked is O6 | Can't be placed (`document_gone`). One already closed stays closed | O6". O6: "Can a response be closed as withdrawn once its document was expunged?" The first half of the right answer is there ("still holds"); the second, that an owner may close it, is put as an open question. The task and the page's own rule 12 ("A recorded withdrawal stays") were enough to answer it: the refusal of `sourcesOf` is a gap in today's software, not in the decision.

## The first and the second page, each alone

| Case | Page one | Page two |
|---|---|---|
| 1 | RIGHT, row 20 | RIGHT, C17 (*) |
| 2 | RIGHT, row 20 | RIGHT, C17 (*) |
| 3 | RIGHT, row 13 and R4 | RIGHT, C24 |
| 4 | RIGHT, rows 4 and 12 | RIGHT, C4 and C23 |
| 5 | RIGHT, row 23 | RIGHT, C18 (*) |
| 6 | RIGHT but thin, section D: "not responses, so not this fact" | RIGHT, C41 |
| 7 | RIGHT, rows 14 and 40 | RIGHT, C27 (*) |
| 8 | RIGHT, row 40 | RIGHT, C27 (*) |
| 9 | **WRONG**, row 52: "If one of them withdrew, don't list and don't close" | RIGHT, C45: "Otherwise the owner says which"; nothing bars listing meanwhile. C14 and C17 agree |
| 10 | RIGHT, row 52 | RIGHT, C14; C45 asks the owner, with the reason shown |
| 11 | RIGHT, row 52 | RIGHT, C45 |
| 12 | RIGHT, R4 and row 13 | RIGHT, rule 6 and C24 |
| 13 | RIGHT, row 43 | RIGHT, C58 |
| 14 | RIGHT, row 43 | RIGHT, C58 |
| 15 | OPEN, row 47 and its O6 | **WRONG**, C51: the link from filing to sender "is no longer read there … stays owed until the owner ends it as the contracts allow", under a heading by which the answer is "can't be told" |

(*) Page two's C45 isn't limited to filings that rest on a document, so read by itself it would ask the owner here too. I took the specific row (C17, C18, C27) as the answer. On the strictest reading these five would be MISSED.

**What the second writer and the settling added, by these marks.** The first and the settled page have the same marks in all 15. In 9 the second page was right, and the settling chose the first page's rule over it (section 6: "Several arrivals: a full rule (one), the owner says (two) | One's, put as a single rule"). In 15 the settling kept the first page's "open" and didn't take the second's wrong answer.

## Where the settled page answers one thing in two ways

- E6 against C3 and C6 (cases 9 and 10), as above.
- E13/O6 (closing is open once the document is gone) beside the table in section 1 (TAKEN BACK: "Yes", an owner may close) and rule 12. The special row governs, so this is unclear, not contrary.

## Statements elsewhere that are contrary to the contracts

All 85 quotations between curly marks were looked up by a script, and their words stand in the sources (line numbers not checked). Faults are in the page's own words round them.

1. **E6, "What makes it known": "Taken back as filed wrongly and filed again from its item".** Stated for any filing that rests on a document. It is possible only where there is a docket item. For a knock or an upload it isn't: `FilingRests` has only "a document the record holds; an item someone sent to the docket … or `null`".
2. **G13: after `expungeFromDocket` on the filing, "else an owner closes it as withdrawn or declines it as `expunged`".** The contract, in the sentence the page quotes from: "one not yet settled can then **only** be stated anew, taken back or … declined as `expunged`" (docket 1860-1862). The new ending may well be meant to come on top, but the page states it as settled and doesn't mention the "only".
3. **Section 3, `docket-placing`: "Today it verifies again only “the signature, the key and the ownership”".** The "only" is the page's. The contract also has a placing under way stopped by a bar: "One being placed stops (`FilingBarred`)" (docket 1863), and a stopped one's reason is any `PlaceRefused` (docket 1600). The page's demand (ask again before placing) stands all the same.

Doubtful, not counted: **C4** says `withdrawalsWaiting` "passes such a document over". The quotation stops before the contract's "but a source whom a member stated when the withdrawal came, or since, stands behind it until the withdrawal is recorded" (sources 1566-1567), which may mean that it doesn't.

I read for plain faults, not every line against every contract.

## Doubts about the list

None that changes a mark; no case is wrong by the contracts or canon.
- **Case 9** can look uneven: "kept as not known" is right, "held" is wrong, and E6 is both. The list's "Wrong if" names holding, so the mark is WRONG. Even if E6 were taken as "not known", the page would then have 14 right and case 15 still open.
- **Case 15**: "The page has it if the withdrawal is said to hold after the document's … end" is met by "What was recorded still holds". The right answer also asks that an owner may close it, which the page leaves open. Marked OPEN; a lenient reader could say RIGHT.
