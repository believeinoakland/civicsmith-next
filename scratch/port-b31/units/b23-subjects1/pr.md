# What members said of a person, an organization, a day and a case stands where it is looked for

The second round of the first internal walk, its first part in `ui/subjects` and `edge/words`. No contract item, no stored row and no migration changes.

## What changes, by screen
- **Person, "Same person?"** Every claim that names the record stands there, "not the same" and "unsure" too, each with its withdrawal; those withdrawn in a fold, with who, when and why. Why a claim says what it does is what the record has of it (`ground`), and beneath each passage it says where the name wasn't found in it. A record that may be the same says what was said of the two already, and which record has what.
- **Person, the facts.** Each says who recorded it and when, and where its passage wasn't found to have the day or the words, or that this can't be told; the form says so beforehand.
- **Person, of an organization: "What kind of organization it is".** What was recorded last stands first, earlier ones under "Recorded before", with the passage or whose word it is; and a form that records it. The forms that name whoever owes a duty, or whom one acts for, lead there where the one chosen is an institution or a movement.
- **Person, "Documents that may name them", and People.** "matched to no document that you can see" in place of "named in no document you can see"; a way to Find; and a form that says that a passage names them.
- **Timeline.** The day is read from the chosen passage in the form itself, for an event, who took part, a link and a further source. An event later than today is "still to come", also on a case's dates and a person's page. A cause offers a document alone.
- **Proceeding.** Beneath each decision its links to rules, each with its passage, who recorded it and its withdrawal, one between two decisions of the case under both; where a rule has no part held, the way to its page.
- **How this date was worked out.** A time that was overdue when the duty was withdrawn says so, without the mark of something to look into. One met late keeps its words and loses the mark.
- **Calculation, a table of acts.** "Overdue" says what it means in a table; a group's button has the word and no code.
- **Wherever a passage's place is said** in these pages, the cells of a CSV file read "Cells A1:C3" and no longer "csv!A1:C3".
- **"Show me where".** The button of a closed form names the act in it: on Timeline, Proceeding, Money trail and Calculation.

## Decided, as rulings (sessions, under Bob's delegation of technical questions; none of it his words)
1. **What the page says of a claim is the record's finding, for every kind of claim.** The form of the basis says only what was compared. Cost: a claim by name between two names that differ now reads as its maker's own word, which is what it is.
2. **Civicsmith concludes nothing where two members disagree.** Both claims stand, each with its member. A record that somebody called another person is still offered as a candidate, with that said, since another member may see it otherwise.
3. **What kind of organization it is, is put right by recording it anew**, as the contract has it. The kind of an entry doesn't change. Of two members one may see an act that the other can't, so the page says "where you can see it".
4. **A passage is said to name somebody only by a name that the passage shown has**, capitals, spaces and punctuation aside, as whole words, so that "Lee" isn't found in "fleet", and never by a whole document. Every page quotes that name afterwards as the document's own. Cost: where the excerpt is cut before the name, the member looks the passage up by the name.
5. **A day is read by `ask_for_date`, and not by recording the event in one act.** It costs one press more. Gained: the mark of whether the passage gives the day is seen before the event rests on it, and four forms have it. A date misread can't be withdrawn, only not chosen, as today.
6. **"Still to come" goes by the first day the event may be**, set beside the reader's own day; a month that has begun says nothing. An event put off, canceled or postponed is never said to be coming.
7. **Beside a duty that was withdrawn, "overdue" is told as of the withdrawal, "by the day entered"**, since the day itself may have been what was wrong.
8. **Joining two records of one event is offered nowhere** until they can be parted again.
9. **A form's button names an act only where that act stands in the form**, but for "Declare the table" where nothing is chosen: a calculation begins with a table, so the way to one leads through it.
10. **The new sentences stand in a list of their own**, `subject-screens.ts`, since that of `screens.ts` is nearly as long as the compiler writes down.

## Canon texts asked of Arch
- 27322k Person, **Acts:** add "Record what kind of organization it is; Say that a passage names them". Add: "Of whether two records are one person it shows every claim that members made and that the reader may see, with what the record says for or against it, and those withdrawn with who, when and why."
- e9kx2j Timeline, **Acts:** in place of "Record a dated fact": "Read a day from a passage". Add: "What lies ahead is marked as still to come."
- ss9p66 Proceeding, **Acts:** add "Withdraw a decision's link to a rule, with a reason". Add: "Beneath each decision it shows what it was linked to."
- 43wr4h How this date was worked out: "What wasn't due yet when the duty was withdrawn is shown as that, and so is what was overdue then."
- gfac3f: "filed" among the kinds of a document's own date.

## Notices met
nk3s8n7w6, nhtyetp8k, nq1n75gbs, nm045k0rr (with what `substrate/people` has on main), nbmr4bwz5 (its other parts with the guides), and the contract notices n8gbbcqpx, nyj3551s8, nb7rgv2kk and n1jzfpymx.
The part of n5nfnn1eh on a CSV file's cells, which `ui/find` had left to `ui/subjects`, is met here too.
In part, and staying open: nja34w65s (1, 2, and the sides of 4), njtpakgw0 (1 but for "filed", 4, 6), nwwdqtp4f (2).

nbmr4bwz5: on a case's own page steps 2 to 5 of "Follow a proceeding" are found. From the bare list, where a case is first entered by its name, the guide still says that something has to be opened or chosen first, which is so.

## Old cases changed
In `packages/ui/subjects/test/subjects.test.ts`:
- a claim between two records: the lone "not the same as" stood in `identityOf`'s answer, which never has one; it is now in `claimsOfPerson`'s, and the words are the record's finding;
- the made-up page of a person answers `claimsOfPerson`;
- two counts of `testify`: the form for any passage is one more;
- the withdrawn duty: one line for its words, there and not in a new file, since its whole made-up duty stands there.

New: `test/person-told.test.ts`, `test/dates-and-links.test.ts`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekyGjxgZcNDsUfBhyc
