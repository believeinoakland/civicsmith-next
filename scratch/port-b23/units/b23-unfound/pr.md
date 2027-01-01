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

---

# In the same landing: Nobody is late by a day that isn't in the words cited for it

A member enters a date of an action and cites the passage that gives its day. Where the program has read that passage and the day isn't there, the date still said "overdue", and everybody on the action was told that it passed. Now such a date keeps its day, as it was entered, and its line says: "A day that it goes by wasn't found in the words cited for it, as they were read." Before its day it reads as still to come; from that day on, "Undetermined". Nobody is told that it passed. The same holds for a date counted from an event whose day no paper gives, and for the dates of a plan's options.

It goes on what 1418 and the first walk's joint (1421) brought. No migration.

## Decided, as rulings, each with its tradeoff

1. **Whether a passage gives a date's day is reckoned at each read, and kept nowhere.** So it holds for every date there is, one cited before this change too, and a text read later mends it. A date by an event goes by what was found as the event's day was entered; one entered before that was asked reads as before. Tradeoff: the passage is read again at each such read, and what a page said on an earlier day can't be shown again. Once the cited paper is expunged, nothing can be found of it, so the date may read "overdue" again and be told.
2. **Nobody is refused a date for it.** A scan may be read wrongly; the day stays and is marked. Where it can't be told (a scan, another language, a day written as "within 30 days"), nothing changes. Tradeoff: after that day no item tells of it, though it may be right. A reminder that a member asked for still comes.
3. **Where its law ended before such a day, the date is undetermined**, since nobody can tell which came first. The item of the ended law then says that no date of the action changes by it.
4. **Met is met.** That it was met too late needs the day, so it isn't said.
5. **Who may not see the cited document is told of such a date exactly what they are of one by an event they may not see**: no day, and that something is withheld, before that day and after it. Tradeoff: who read the day before the text was read sees it go.
6. **The signer of a case is told that the time to answer can't be told**, in one and the same answer, whether the day wasn't found or something that gives it is hidden from them. Before, a hidden event read as "no end is stated", which was untrue. Nor is the signer given the passage that a day comes from any more, where they may not see it: until now `closes` carried the document's id and the place in it.
7. **No letter gives such a day, and none asks an answer by one**; approval says that the day to answer by is missing, and the page doesn't offer it. A text that rested on one reads as moved. Tradeoff: a text approved earlier is to be looked at once more, though it may not print that day.
8. **Approval doesn't tell who may not see the document that its day is missing.** They are told that something in the file is withheld, as for a hidden event; that one no longer tells it either. Nor is it told to who sees an event by one paper, with its day, and may not see another that governs and was found not to give its own; the file then gives no day to answer by.
9. **A plan's reminder of such a date comes with no day that it is due by**, so the home doesn't list it as due soon. Its check says "undetermined".
10. **Such a date doesn't stand for a step's own day**, so the step goes on telling its own, until the date is settled as met; from then on the step is silent, as beside any other date that was met.
11. **What the assistant is told of it waits** for the design of the exchange (item 1313). It gets the mark with the date, as it gets each field; the sentence to add to `clocks`, `read_action` and `actions` is in "What else to know".

## Canon texts

None to change. It builds `8ghvb1`, `4vgeqc`, `8vc2p7` and `qd7rb1` as they stand.

## Notices met

None of the open notices is this flaw: it was found beside the joint's work on the days of events and duties. So ids.txt is empty.

## Screens that change

- An action's page, its dates and the list of actions (`ui/action`), and the dates of an action attached to an escalation (`ui/matter`): the sentence above, and "Undetermined" from that day on.
- Preparing a letter: such a date isn't offered as the day to answer by; the blank for dates says it is undetermined.
- On these, and in the file, such a day is no longer said to be what a law, a report, a contract or the body says.
- A plan: the check on a passed date says it can't be told, and the line of time of its actions says why. The plan's own dates (`OptionDate`) and the dates it waits for (`WhereItStands`) carry no mark, so they still name whose day it is; a flaw notice is written for that. The home: no item that such a date passed.
- A member's calendar file: the sentence above in place of whose day it is; after that day the date is counted among those left out, now told as "Dates left out, since it can't be told when they are due".

## Tests

Three new small files: `day-unfound` in `slice/action-dates` (6 cases) and in `slice/plans` (2), `date-unfound` in `slice/filings` (2). They hold too an event of two papers, one of them hidden (`slice/filings`), and a step whose date is met (`slice/action-dates`). No old case was made untrue, and none was changed: no world of a slice fills the slot.

## What else to know

- For later, to the three purposes: "A date with `isDueUnfound` has a day that wasn't found in the words cited for it: say so, and never that it passed."
- A history written before this keeps its line that such a date passed; the item of it is gone.
- A duty stated before the joint has no finding kept of its day, so it may still be told as overdue.
- `slice/action-dates`, `slice/filings`, `ui/action` and `ui/matter` (`src/clocks.ts` alone) are changed with Port's word.

---

# In the same landing: The item about a member's ties says whether the project was told of them

Stands on 1430 ("money"), which lands first.

The item that tells a member, and administrators, that a declared tie meets what a project concerns read as a machine's tally: how many ties, and a count for each of eight kinds, nearly all 0. It now says one thing: whether the project has been told.

| Ties | Told | What it says |
|---|---|---|
| one | no | "The project hasn't been told of this tie." |
| one | yes | "The project has been told of this tie." |
| several | none | "{member} declared {ties} ties to it. The project hasn't been told of any." |
| several | some | "{member} declared {ties} ties to it. The project has been told of {told}." |
| several | all | "{member} declared {ties} ties to it. The project has been told of all of them." |

`OwnTieCode` (`substrate/organisation-forms`, passed on by `substrate/organisations`) loses `tie_and_project` and gains `tie_told`, `tie_untold`, `ties_told`, `ties_some_told` and `ties_untold`. Nothing is stored: an item is made at each reading, and its key, its kind's id and who sees it are as they were. No migration.

## Decided here (rulings by the session, none of them Bob's words)

1. The item names the member and never says "you", as the notice asked: administrators read the same item, and of them "You declared ..." would be untrue. Lost: the nearer form for the member themself.
2. The kinds of the ties aren't told in the sentence. A kind given as a value would reach the member as a bare code (19f91f), and a text for each kind is more than a notice of weight 4 asks. Each tie is named in what the item rests on. Lost: the kinds at a glance.
3. How the match was made, and what was compared, stays word for word (pkvndx).

## Canon texts

None to fold.

## Notices met

- n70eaewx1

## Screens that change

- A member's queue and an administrator's, at the item "A member's tie to something a project concerns": its second sentence alone.

## Tests

New: `packages/substrate/organisations/test/tie-item.test.ts` (one tie untold and told; several, none, some and all told; the same to the member and to an administrator), run once, green. Two old cases are brought up to date: `test/workers/ties.cases.ts` and `edge/words/test/say.test.ts`. They have not run since; the suites under "To run" in the hand-over cover them.
