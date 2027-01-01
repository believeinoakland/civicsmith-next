# The first walk's second round, nobody late by a day that wasn't found, and the two jobs of an AI in their final form

## What members said of a person, an organization, a day and a case stands where it is looked for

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

---

# In the same landing: The walk's second round: events put right, progressions begun, people of one name told apart

What was recorded of an event can be put right on that event's own page, its links are told at both its ends, and a progression that was declared can be begun. Two people of one name are told apart wherever one is chosen, and a case entered before is named before another is. No contract item changed.

## What a member sees
- **Timeline, of anything:** under each event, its links: "Authorizes: Signing ..." and, at the other, "Vote ...: Authorizes this", each with its grade. Progressions declared for its kind stand under "Follow it through one of these:". Days in the wrong order: "The first day is after the last. Turn them round."
- **Timeline, of one event:** "Who took part", each with what says so and "Say who it was instead"; "What it is linked to", each with what it rests on, who recorded it, and "Withdraw this link"; "Say what became of it".
- **A progression's page:** "Follow something through it".
- **Person:** a declared tie and the passage attached to it are one line in the picture (by the kind declared, graded C, with how many documents its passages stand in, and no day claimed or doubted) and one row in the list. A passage whose tie was withdrawn says that what it states no longer stands. "Ties a member declared" is "Connections that a member states", with who reads it and the way to Your ties. An event in the list leads to its own page.
- **Wherever somebody is chosen, and where somebody is entered:** of those who share a name, who they are today, their numbers, and when they were added.
- **Proceeding:** a case with a like name is named before one is entered, and one with the same court and number before it is registered. Where a party entered wrongly is withdrawn is said.
- **Explore, Home, the matter:** "something owed" is "a duty or a power". **A question:** a theme is offered with its test beside its name, as ui/find, ui/document and ui/projects have it already.

## Decisions
1. **What was recorded of an event is put right on its own page alone.** Lost: one press from a subject's timeline. Gained: no act stands beside the wrong one of many events.
2. **No screen offers to join two events,** since nothing parts them again. Lost: an event entered twice stays twice. Gained: no act's links and duties end up on another for good.
3. **Nothing is said of an event that came before what authorizes it** (fb5vpr). Both days stand there to be read.
4. **A case may be entered twice knowingly:** it is named, never refused, since one number may serve two matters. Numbers are compared by their letters and digits. At most 200 cases of a court are looked through, and where there are more, that is said.
5. **Of two with one name, only what is recorded of each is told,** and never which is meant. It is asked for those alone that share a name.
6. **All progressions are asked for at once** (200) and sorted by kind on the page, rather than once for each thing. Where there are more, that is said.
7. **That something resting on what was changed could not be marked is said,** in the words that the act answers by, and never what it is.
8. **The withdrawal of a link no longer says that it stays readable:** no page reads a withdrawn one. The record keeps it, and that is what it says.

## Canon
c8rw4e, wmnd97, 9ybv8j, 1t7tht, b2hfhj, 9f155y, tehk02, fb5vpr, 9yzbj1, s4een1. No text of the canon changes.

## Notices
- Met whole, together with what is on main: `nja34w65s` (with the second flaw on `person`, the tie and its source), `na6e261gz` (its third part is named in OWED.md, as it allows), `nwwdqtp4f` (its first part is named in OWED.md, as it allows; its third by the naming), `ntka5grfn`, `ngr6sgckn`, `n49bgm5eb`, `n4shwp5br` (raised on `ui/projects` `themes`; declaring, placing and Find's filter came with Port's joint, the question's placing comes here). `ntka5grfn`, `ngr6sgckn` and `n49bgm5eb` are changes of the canon to `ui/wizards`: the words were on main, the citations come here.
- `njtpakgw0` stays open for two things: one event entered twice, and "filed" among the kinds of a date. All else of it is met.

## Old cases changed
`test/money-steps.test.ts`: its made-up answer has the shape that the picture now asks in. Two small files of new cases: `test/event-put-right.test.ts` and `test/told-apart.test.ts`.

---

# In the same landing: found/ai-exchange, found/ai-jobs and edge/words: two editions and a table in their tried words

What changed between two editions, and the recipe that answers a question from a table, are now asked in the words of `ai-edition-words.md` and `ai-table-words.md`. Of two editions an AI is asked only about sentences that have no partner; the program pairs and marks the rest. Of a table it is told what each column holds, and not the rows: it gives conditions, and the program keeps the rows, has names read in a second asking where that is needed, and works out the answer. `daysToGoBy` tells what every other column of days would give, and `recipeWords` in `edge/words` says a recipe back to a member in sentences. Nothing reaches a member yet: `JOBS_OFFERED` stays empty, and no AI was asked anything.

Items 1337, 1359, 1361, 1367, 1370, 1374, 1375, 1380 and 1381. What callers take stands in `docs/engineering/slices/port/owed/b23-jobs.md`.

## Decided, as rulings

### The exchange
1. **A job may settle four things itself:** an answer of its own shape (`own`), what a field left out can only be (`leftOut`), a fault told once (`isOnce`), and a first message with its own form (`hasForm`). Jobs without them are read, told and judged as before, so `EXCHANGE_VERSION` stays "1". *Tradeoff:* four more things in the contract that only these two jobs use.
2. **A fault that is told once is told by its exact words;** in others it is another fault, told once itself. *Tradeoff:* a recipe changed beside it can bring one more asking.
3. **After a fault that is both told once and firm, "If your answer is right as it stands, give it again ..." isn't said,** since the same answer can't be carried out. *Tradeoff:* the firm faults of other jobs still have that sentence.

### Two editions
4. **A usable second answer stands before the first, also where it says "none".** *Tradeoff:* a right first answer can be lost to a wrong second one. Two bounds on it: a sentence that gave up its line isn't "gone" while another that its first message showed stands for none; and a sentence of the second edition that an answer named which no longer stands isn't "new". Both are told as not compared.
5. **Equal sentences are paired one to one by their place;** of copies too many, those nearest by their share of the stretch have a partner. *Tradeoff:* which copy is left over, the program picks.
6. **Of two that changed places both are "moved"; at most 20 pairs are asked about once more, the likest first; "new" is said only once every sentence of the first has an answer.** *Tradeoff:* one sentence without an answer takes "new" from all that nobody named.
7. **A figure in the AI's line is held against the whole of a very long sentence.** *Tradeoff:* a figure of a piece that wasn't shown passes.
8. **Marked as a day: also a month or a weekday by its name, and "May" with a capital. Marked as a number: also "hundred", "thousand", "million", "billion" and "percent" alone.** "By June 5" and "by July 5" are two days without a year. *Tradeoff:* a "may" that begins a sentence is marked as a day; fractions and ordinals in words, "zero" and "dozen" have no mark, and the words that differ are shown all the same.
9. **A matter whose texts are long but of which little differs is one message:** 120 sentences an edition and 120,000 characters count what is shown. *Tradeoff:* a text with thousands of new sentences is still refused beyond 40 parts.

### A table: what is read and what goes back
10. **Four things that the program proves from the cells go back once:** a group by a column of which nearly every cell differs (4 or more that all differ, or 20 or more of which nine in ten stand once); kept rows that all fall into one group; a sum of a column without a number; a first or last by a column without a day. Given again the first two stand, and the last two are not proposed. *Tradeoff:* a right recipe costs one asking more.
11. **A year is a word of its own.** In a column whose numbers are all whole years from 1800 to 2199 nothing adds up. *Tradeoff:* amounts that all lie there add up nothing, so a line of sums without "Total" is counted.
12. **A line of sums is looked for since the last such line, since the last row that adds up, and among the rows above that share a cell.** One that has a name, a day or a year of its own is counted, and told. *Tradeoff:* no other run of rows is looked at, since in a long table chance makes many sums.
13. **The value of a size test goes back where no cell may be of its kind,** as "more than 5" on a column of days. *Tradeoff:* one asking more.
14. **At most 40 conditions in each of "always" and "any".** *Tradeoff:* 80 in all.
15. **A remark beside a condition is dropped; anything else beside it, as "not": true, sends it back.** *Tradeoff:* a harmless field with a number goes back once.
16. **A condition without its value goes back in its own words,** and not as an item without an answer. *Tradeoff:* none seen.
17. **A day with slashes isn't read in a column that has a day such as "13/5/2041".** *Tradeoff:* such days are told as not read.
18. **Numbers that all differ, are equally long and have a point are told as "identifiers, each different",** as Arch's page has it to the letter. *Tradeoff:* a short column of amounts may be told so; a sum of it isn't refused.
19. **"take": "none" without a line under "can't" ends as `not_answered`; a line beside a recipe that stays ends as `at_fault`, and the line isn't shown.** *Tradeoff:* the member then hears only that the recipe has a fault.

### A table: what comes out
20. **Where rows were kept and none has a usable cell in the column that is taken, nothing comes out,** and not "$0". *Tradeoff:* no figure where one cell in a strange form was the only one.
21. **A column is put in order by the form that at least half of its filled cells have; the others stand last, and the member is told so.** With fewer, `order_unread`. *Tradeoff:* a list that isn't cut isn't called not whole for it.
22. **The program sorts by `found/calc`'s comparing of numbers, and not by its step "sort",** so that who shares the last place goes by the same comparing. Sums and counts are `evaluate`'s alone. *Tradeoff:* `apart` has to tell what a recipe of `found/calc` can't say.
23. **A row without a cell for the order is passed over only where the list is cut, and the outcome then isn't whole.** *Tradeoff:* an empty cell there makes the first five not whole.
24. **What changes nothing is `null` in a result's recipe:** an order of one figure, `most` 1 beside one figure or one first or last, a names column given as its own group. *Tradeoff:* the recipe shown isn't letter by letter what the AI gave.
25. **Cells that look alike are told for a column's conditions together.** *Tradeoff:* an "is not Acme" beside them hides one.
26. **A counted row that is as much as others together is told where any of these is counted too,** and not only where all are. With "All" kept and one of its parts left out by a condition, the other parts are counted twice as well. It is told for a count too. In a sum also one that stands above its parts, or adds up rows and their sum. *Tradeoff:* more that is only chance is told.
27. **Equal cells are equal also where an accent is written as a sign of its own.** *Tradeoff:* none seen.

### Names and days
28. **A name is read only where the other conditions leave a row to hang on it. Nothing comes out while one has no answer.** A row left out by an empty cell is told even if its name was never read. *Tradeoff:* some of those names wouldn't have fitted.
29. **More messages than `mostMore` said: nobody is asked.** *Tradeoff:* three wordings for one short column get no answer.
30. **What every other day gives stands in `daysToGoBy`, and not in the result:** every other column of days, also where it gives the same or nothing, and for days to group or order by too. *Tradeoff:* the caller needs the table at hand and sifts, and the recipe is carried out again.
31. **"The amounts change" is held against all groups that either outcome shows, before any limit or first few.** A group that the other day merely drops from the first five has no other amount. *Tradeoff:* each column of days is worked out twice.
32. **Where the other day needs a name that nobody read, nothing comes out by it.** *Tradeoff:* nobody judges that day until the names are read.
33. **A column is one that a recipe goes by as days where most of its cells are days, or where the recipe took or compared its days, or these make the groups, the names or the order.** Else a column of 2 days among "pending" was gone by without a word. Only the first kind is set beside another as a rival. *Tradeoff:* a rival of which fewer cells are days isn't named.

### A recipe carried out again
39. **`carriedOut` carries a result's recipe out on any table with its columns, by the same code as a result.** The gate holds a recipe against other tables by it. *Tradeoff:* one more function in the contract that no member's page needs.
40. **No message hangs on the digest that a caller hands in:** the names to read are mixed by a lot of the program's own. What the gate asks is then what the product asks. *Tradeoff:* the lot is a plain sum of signs, and no secret.
41. **`RulesTold.short` goes,** since no job tells it (Arch). *Tradeoff:* a later short question brings it back, with a new version.

### What a member reads
34. **Where a thing stands is told by the part of the recipe (`stands.said`), and each sentence says which part it is about (`about`).** *Tradeoff:* a page finds the word within the sentence by the column's name.
35. **Up to four digits a number has no comma, since it may be a year.** *Tradeoff:* "5000" beside "12,500".
36. **Two columns with one heading are "'Paid' (the first)" and "'Paid' (the second)".** *Tradeoff:* longer sentences.
37. **Where nothing came out there is one sentence, the reason.** *Tradeoff:* what the recipe would have done isn't said.
38. **Where all that came out share the last place, it is said that more are given than were asked for; where nothing is kept, no order is said.** *Tradeoff:* one sentence more.

## Words that an AI is told
All were held against the two pages by a script, letter by letter: both askings on editions; of a table the asking, F1, the columns, the lines of sums, the form, the names' asking, and the four texts that go back. `VERSION` of both jobs is "3", with pins.

**Tried** in the second round: everything but the following.

**Never sent to any AI,** each marked so in the code:
- editions: "Say “now” and “before”, and use neither P1, P2 nor a mark."; in a part, "Only a part of each is shown: ... they are asked about apart." and "If none of those shown does";
- a table: the four texts on what the program finds in the cells (ruling 10); the line of a column without a filled cell; "‹E› of ‹N› cells empty" for numbers and identifiers.

"days" is also said of a column whose days are written otherwise than in the tried tables ("January 5, 2041"), and "T1 is a table of 1 rows" of one row, since the words are to the letter. What goes back is else in the exchange's own unchanged words.

## Canon texts to fold (asked of Arch; none is folded here)
- **`b7szx9`, two editions:** same, moved, worded otherwise, gone or new; what a reader would now do or believe otherwise, as the AI's proposal beside both sentences; what the program marks. "The AI says which is which" goes.
- **`b7szx9`, a table:** the AI is told what each column holds, and not the rows, and gives conditions; "no column tells"; the four proofs; names are read in a second asking, each once, only where a row hangs on them, and nothing comes out while one has no answer; what came out isn't shown to the AI, so that "whether the AI said that it doesn't answer the question" goes too; a counted row that sums up others is told where some or all of these are counted; the cells of the days gone by stand in the result, and what every other column of days gives the program works out.
- **`fahg3b`:** what a recipe can't say by itself is now also joining conditions by "or", asking whether a cell is empty, and giving only the first few. "Keeping rows that no column names" goes.
- `3sjajj` is cited by `daysToGoBy`; its "Not built yet" still holds of the menu. `18vwa4` needs no change.

## Old cases changed
- `table-recipe`, `table-figures` and `table-names` are out: they held marked rows or the question on what came out. What still holds stands in `recipe-asked` and `recipe-out`, which are longer than drawn for that reason.
- `told`: its case of a table is out, for the same reason.
- `editions-apart`: all out but the refusal by 41 parts. `two-editions`: what held five labels, `was` and `now`, or answers for the second edition is out. `long-sentences`: the last case answers in the new form.
- `names-read`: the order of its three names and the pin of that message, by the new lot; `pin`: without `short`.
- New: `own` in `found/ai-exchange`; `editions-asked`, `editions-again`, `editions-in-parts`, `copies`, `marks`, `columns`, `conditions`, `recipe-asked`, `recipe-out`, `names-read`, `days-to-go-by`, `twice-and-days`, `carried-out-again` in `found/ai-jobs`; `recipe-words` in `edge/words`.

## Notices
- `nqg5j491f` (`nxra50` on `found/ai-exchange`): met. What is new in the entry, a stronger AI and a choice put to the member, is marked there as not built, and nothing in the package says otherwise.
- `nwjk5fnrp` (`b7szx9` on `found/ai-jobs`): stays open until the folds above, since this changes what the entry tells of editions and tables.
- The merge raises no contract notice (`canon merged --dry-run`).

## Tests
Types of all that depends on the three packages; the suites of `found/ai-exchange`, `found/ai-jobs` and `edge/words`, each green on the code that lands.
