# Blind reading of the plan screen (d66334d34), written before account.md, left.md and body.md were opened

Serious
1. The title and what the team wants of a matter: their fields are filled once, as the page is first drawn (shell `given.ts`: a field keeps what it holds), while `plan.seen` is refreshed every 45 s. After a colleague changes either, the field still holds the older words and "Keep this" puts them over the colleague's with a fresh `seen`: silent overwrite, even with nothing typed.
2. Removing words: `textsOf` takes from the history only each act's reason (`wrote`), not what it put (`put`). An option's or a scenario's earlier wording, a first title, an earlier wish: shown in the history, never offered for removal, though the form says to look there.
3. A phase that waits for one time a duty falls due: `occurrencesOf` is asked from today on, and its window is of the TRIGGER's days, not the due days. Whatever is running already (asked last week, due next week, or overdue) isn't listed; and "the first time from the day laid out" leaves it out too. So "an answer that did not come opens the next step" can't be laid out for a request already made.

Smaller
4. `optionStated` compares who holds the office (`heldBy`), another package's fact: a new holder says "Somebody changed this" and stops the form.
5. A stale form says so only once pressed; what was typed stands until the form is closed, and nobody is told to copy it first.
6. "No act has been set beside a rule for it" stands on every suspected matter, also above "An act that rests on this question has been set beside a rule since".
7. A check on a scenario, "Show it": with one scenario nothing visible happens.
8. The history shows an option's earlier line, kind, details and dates' words, not whom it addressed, what it served or the care taken; a layout without what each phase waited for or its days.

Judged
- Option/scenario form stopped by a colleague's change: right (343836). Typed words are kept in the form; see 5.
- Addressee and dates of a suggestion changed only as an option: allowed by the contract, `edited` could do more; the words say so and the option's history keeps it. Accepted.
- No reminder offered to one who sees an open project without joining: the program would take it (`remindRun` asks only `sees`), but q6hw3s names a project participant, and a reminder ends with leaving. One that stands can still be taken off. Accepted.
- No sentence has a member or Civicsmith decide that a rule was broken. Counts, order and empty places follow what the call sees. Phone width: read from the writer's pictures, nothing cut.

Found while mending
9. An act to choose from was told without its published number, other party or larger event (`actPlain`), so two of one day read alike (`s4een1`).

All nine are mended in the reader's commit. The two test files ran twice by the reader: 9 was found after the first run had begun, so that first run was needless.

# Second blind reading (of d08f85235) and pictures
1. History: an option's or scenario's earlier wording fell apart, a phrase to a line; and its addressee, duty, rule and question that the plan names no more read "somebody" or "a duty". Its dates' days, offer, requirement and hostile phase weren't told.
2. Opening one text's form closed another's with what was typed; so did "Write it again", "Write it" and "Lay it out again".
3. A duty's times: met and owed-no-more ones stood beside pending ones by day alone; undated ones were left out.
4. "Add a matter" offered what is on the plan.
5. Matter's page: another team's work wasn't named; who accepted it fell apart into lines.
Accepted: a dependency date's reason is not listed by itself among words to remove, since the read gives no act for it; it goes with the act that wrote it.
