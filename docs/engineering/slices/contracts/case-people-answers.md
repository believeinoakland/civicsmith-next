# How people stand in a published case: private persons beside their race and the like, and a title where a name isn't needed

29 December 2026, for the builders of notices unit 10 (Bob's items [984](../../../harvest/rulings/984.md) and [1091](../../../harvest/rulings/1091.md)), which is built right after 6b-2. It carries on from [`case-held-answers.md`](case-held-answers.md), whose names hold. Read in the code of `claude/br-6b2` at 9e3eac9ef, by which its line numbers go: find a place by its name. **Part 1 is built;** of the rest nothing was run or built. Read a second time against the canon and the code, and mended (§12), and once more by part 1's writer (§13). What is called decided is a session's, for Bob to overturn (§11); one point is asked of him, `qy8bfg5vf`. `slice/` is left out of a package's name where it is plain.

**The hole.** Before part 1 a case could be published with a list of private persons by name beside their race, uncovered, and nobody was asked or told. **Part 1 (§9) closes it for every document,** and comes first. Part 3a closes it for a cited row of a public register, for a review copy, and for a name that the case itself puts beside its covered row. No case is to be published before part 3a.

## 1. What the canon asks

| Entry | The words that decide |
|---|---|
| `6mfsp9` | "Where a document that a published case carries lists private persons with their race, ethnicity, sex, age or the like, their names, and whatever else tells who they are, are covered in the copy the case carries, and the case says that something is covered and why. The race, the age or the like stays visible. Officials named for what they did stay visible too. A member looks through the copy before it goes out. It is the same where a government has already published the document in full." Why: "a reader can still count and check the figures it rests on" |
| `rjqgja` | such a document "travels as a copy in which what tells who they are is covered"; of a register's file "each row cited from it does, as a labeled extract, covered in the same way" |
| `vdyj3p`, `k8jkfx` | the first of two exceptions to "whole and unredacted"; what the copy leaves out, no fingerprint may tell |
| `0wm9wa` | a person materially involved "is always told of in it, with what they did. Their part is never left out for being theirs. Whether they stand there by name, by title or role, or both is the choice of the owners who publish it." "The choice is about the words of the case. A document that the case relies on travels as it is" |
| `894grr` | a person a case tells of, "by name or by title, stands there with their documented acts …, the positions they held, and their ties and financial interests where these bear on the finding" |
| `q9592d`, `da63c0` | a person outside any official, professional or public role is identified "only where their documented act, tie or interest bears on the finding" |
| `277yj4`, `0pq0q9`, `t404bk` | each person named has a recorded basis; the check covers every place; one missing refuses, and names the person to the publisher alone |
| `wg6dga`, `23w6jr` | outside the team such a fact is given only so "that nothing beside the fact lets a reader recognize the person"; whoever is named for what they did is named without it, "unless a document's own words that the finding rests on state it" |
| `8rmqvz`, `3m9ae9` | the original stays whole inside; what is to go and still stands elsewhere stops the copy, unless the member lets it stand |

Item 984's readings hold: it is about lists, not one person told of in running words (1); any case that relies on one (2); a private person whom the case itself names is covered in the list too (3); a register's row alike (4); what an outsider sends to the docket never (5); the case still says where the document came from (6). What is told by figures alone (`rh116q`, `8g2s0y`) stays with like cases.

## 2. What the code did before part 1

| Where | What it does | How it goes wrong |
|---|---|---|
| `case-facts`, `contract.ts:734` | `HomeDetail` is `home_address` or `phone_number` | A city's list of 412 applicants, name beside race: the look (`homeDetails`) finds two telephone numbers, the member says yes, and it travels with 412 names |
| `case-evidence`, `src/declare.ts:77`; `ui/case`, `src/case-home.ts:55` | a mark is one of these two | A member who sees the names can cover one only by calling it an address, and the case then says "the house number and street of a person's home" of it |
| `renditions`, `src/covering.ts:46`, `printedDetails` | finds by the shape of an address or a number | nothing says that a table may be such a list |
| `renditions`, `src/covering.ts:297` | `redactFile` with no leave for words that stand elsewhere | James Black, in a list whose race column says "Black": the covered name "still stands", so no copy is ever made |
| `renditions`, `src/letters.ts:27`, `src/covered-text.ts:37` | what is covered is sought by its letters, inside words too, in every unit of the text | the name "Lee" marks "s█████p" in "sleep"; the copy's text then differs from the copy. With 10,000 names over 10,000 rows that is a hundred million searches |
| `renditions`, `src/covered-text.ts:115` | a unit in which a member covered an area by hand is left out of the text | a page of a PDF with its names covered can't be quoted, so the finding can't rest on its race column |
| `case-checks`, `src/covered.ts`, `coveredTold` | what a copy covers may stand in no other text or file of the case | right for an address. For names, a case that may name Jane Doe (984, 3) would be refused for it |
| `case-checks`, `src/materials.ts:198`; `case-evidence`, `src/look.ts:35, 42` | a register's row goes with its cells as written, and is never looked through | a row "Doe, Jane \| Black \| F \| denied" goes out whole. `names_in_a_row` tells an owner of the name, never of the race, and can cover neither |
| `case-checks`, `src/calculations.ts:254` (`inputStated`, `showsRows`) | a table one of whose cells the copy covers isn't carried | once the names are covered, "31 % against 58 %" can't be made again by any reader, though it never used a name: against the why of `6mfsp9` |
| `case-checks`, `src/texts.ts`, with the row's own words | a claim, a sentence or a person's entry may name anybody and cite any passage | "Jane Doe was denied", resting on the row "█████ \| Black \| denied", tells her race by name though her name is covered |
| `case-evidence`, `src/material.ts:69` (`isSealed`) | a register's file is stated by its own digest, and each leg's `capture` and `address` are made of it | of an answer that is one row, a covered name is found by trying names until the digest fits |
| `case-checks`, `src/copied.ts:163` (`coveredByForm`) | in a review copy, words of a document nobody looked through lose what has the form of a number or an address | a name beside a race has no form, and a reader outside sees it |
| `success-records`, `src/act-told.ts:147` | `act.actedBy` has the record's name of everyone who took part | see §3 |
| `case-checks`, `src/checks.ts:172`; `case-judging`, `src/checks.ts:593` (`SHOWN`) | `private_party` is a basis that needs nothing cited | a private person is named with nothing that shows an act, a tie or an interest, against `da63c0`, which the check beside it cites |

## 3. The point that was unsure: a title alone

**In the draft's own words, yes.** No check asks that a person be named: `person_without_basis` looks for names that stand there (`case-checks`, `src/persons.ts`), and a draft's `people` lists only whom its writer puts in. "The head of the building department signed the permit" passes with an empty list.

**In what the program writes itself, no.** The page of a determination says "Decided, signed or carried out by: Tom Davis", by the record's label, and no owner can change it. `person_without_basis` then finds that name and refuses the case until `people` names Tom Davis. So an owner who wants the title must name him, or strike him from the record of the act, which `0wm9wa` forbids. The timeline names no person whom an event concerns (`case-checks`, `src/timeline.ts:96`), so there is no choice to make there, and it stays as it is.

So the six notices on `0wm9wa` and `894grr` can't be closed as they stand. §6 mends it.

## 4. A third kind of what is covered

**`slice/case-facts`** (part 1). `HomeDetail` gains `"listed_person"`. Its comment gains: "or, in a list that gives private persons with their race, ethnicity, sex, age or the like, what tells who one of them is: a name, a full date of birth, a number by which another paper names them, whatever else. The race, the age or the like is never such, nor is an official named there for what they did." The comment says it of a document alone until part 3a adds the row of a register, and the flaw `nv1kw2js3` stands till then. The type and the ops, checks and wants that say "home" keep their names (§11, 1).

**`slice/case-document`**, `src/document-shape.ts` and `src/words.ts` (part 1): the kind, and `copy.covered.listed_person`: "Covered: what tells who the private persons listed here are, since the document gives their race, ethnicity, sex, age or the like. That itself is left readable where it stands apart from them, so that the figures can be checked."

### What the member says (`slice/case-evidence`)

**No document needs an act that it doesn't need today.** A member already looks through every document that a case carries, found or not, and saves that they did (`home_details_check`); a photo, whose marks a member makes, and an observation, which is a member's own words, aren't among them, and stay out. The answer is that saving: in place of one button there are two, "It lists nobody so" and "It does, and what tells who they are is covered". So nothing is preselected (`jszacq`), there is no press more, and no answer is taken from what a program found or didn't. *Turned down:* to ask only where a heading or a word says race: a column "R" with B and W, a scan and a language without a word list would then go out unasked, by a machine's silence.

**A look from before counts as none.** The row of `LOOK` gains a column `lists`, `null` in what stands; `lookOf` answers `null` for such a one, so the document reads `unchecked`, the case waits for it (`home_details_check`), and a case that is held ends (`coverMark` moves: `cover_changed`). What was marked and ticked then is shown again, to be saved with the answer. A review copy drawn before is not shown until it is drawn anew (§5).

`checkHomeDetails` gains `lists`, and `HomeDetailsShown` tells it back in `checked`:

```ts
/** What a member says of a document: that it doesn't list private persons beside their race, ethnicity, sex, age or the
 *  like so that a reader can tell who they are, as where it lists officials alone, or gives no names; or that it does,
 *  and what tells who they are is covered: the columns proposed (`PersonsListed`), but for those in `left`, which tell
 *  nobody; those in `too`; every place of the words in `names`; and what is marked as `listed_person`. Of all that, the
 *  words in `visible` stay: officials named for what they did, or words that are no person's here. */
// canon:6mfsp9 — Where a published document lists private persons by race, ethnicity, sex, age or the like, what tells who they are is covered, and the race or the like stays
export type ListsSaid =
  | { readonly is: "none" }
  | { readonly is: "covered"; readonly left: readonly string[]; readonly too: readonly string[];
      readonly names: readonly string[]; readonly visible: readonly string[] };
```

In part 1 it is `{ is: "none" } | { is: "covered" }`, and what is covered is the member's marks alone; in 2b a `covered` that names no columns counts as a look from before. A new refusal, `ListUncovered = "list_uncovered"`: `covered` was said and nothing would be covered as `listed_person`; or something is marked so and `none` was said. It is refused before any copy is made. `DetailUnknown` also answers a key that is no column, one of a column of race or the like, and a word of `names` or `visible` that stands nowhere there. `LISTED_WORDS_MAX`, 1,000, bounds each list of words: past it `arguments_malformed`. What voids a held case is as now: another look is `cover`, and ends it (`cover_changed`).

A document of which no copy can be made, or none that could be looked through, and which is such a list, can't travel: the act refuses, as it does a mark there today. The finding finds another copy or does without. So where a document couldn't be looked through the screen has one button, "It lists nobody so", and says that the case must do without it otherwise. A photo of a list is marked as any photo is, by a member who looks at every one; the words of `photo_check` name such a list too (§7).

### What the program finds and covers (part 2: 2a the first two, 2b the rest)

**`found/jurisdictions`.** Two more lists in `languageWords`, `UNMEASURED`: `person_fact_heading_words` (race, ethnicity, national origin, sex, gender, age, religion, disability, marital and veteran status) and `person_heading_words` (name, last name, applicant, employee, date of birth, e-mail, street, telephone, "ID", "case no."), in every language that has the telephone's. `personHeading(view)` answers of a heading `"fact"`, `"who"` or `null`. They only propose, and no document or row is passed over by them.

**`found/redaction`.** `RedactOptions` gains `mayStand: readonly number[]`, the places by index whose words aren't looked for where a reader sees them; in a hidden part they still are. `src/words.ts` has that already, as `add(place, text, shown)` with `shown` false. An address or a number is never given so.

**`slice/renditions`.**

- `PrintedDetails` gains `lists: readonly PersonsListed[]`: of each table with a `fact` heading, `at`; `facts`, those headings; and `columns`, each other one with its `key`, `heading`, `proposed` where the heading says `who`, `cells`, how many are filled, and `shows`, the first five. Where a page or a paragraph has such a heading and no reading tells its columns, as on a page of a PDF, `columns` is empty, and the member gives the names as words.
- `coverDocument` takes `listed: ListedCover | null` after the places: the columns, the names and what stays visible. A column goes by its cells, those of a sheet as ranges, so 10,000 rows are a few places. It reads the file once, looks for each covered name as whole words in the rest of the document, however its words are ordered and with no more than a point, a comma or an initial between them ("Doe, Jane" of the list is "Jane A. Doe" in the note beneath it), and covers it there too, unless it is among `visible`. A column of race or the like is no such place. So a name is covered wherever it stands, or stays by a member's word (`3m9ae9`), and `redactFile` is given these places in `mayStand`.
- `CoveredCopy` gains `elsewhere: { words, at, covered }[]`, at most 100, and `elsewhereMore`: which names were covered outside the columns, so that the member sees a "Lee" too many and puts it in `visible`; and, `covered: false`, where one word of a covered name stands by itself ("Ms. Doe"), which is no more than told: the member adds it to `names`, or leaves it. A column of race or the like is in neither.
- *Part 1:* a cell goes whole, and a member may mark for a name the very cell in which a number was found ("Jane Doe (510) 555-0142"). The copy's text is read from the copy's file (§13), so it shows what the file shows, whoever marked the cell and why.
- `coveredText` needs nothing for columns and names: whatever the file lost is lost in its text (§13). The kept row (`COVERED`) holds the columns, the words given and the places elsewhere, not each cell's letters.
- `tellsCovered` tells of addresses and numbers, as today. Of names it tells in two cases, for which `texts` become `{ text, from: Id<string> | null, beside: readonly { document, place }[] }`: a covered name of the document that the text is quoted or worked out from (`from`); and one that is covered within a passage on which the text rests (`beside`), by the words of the original there.

A file too large for this is refused as `too_large`, like any other.

## 5. Rows, what the case tells, copies (part 3a), and tables (3b)

**A register's row.** `RegisterExtract` gains `covered: readonly string[]`, the headings of the cells covered, in which `written` is `COVERED_MARK`. `homeDetails` takes a register's kept file too, and answers `rows`: the rows this case cites, each cell with its heading and whether it is proposed. `checkHomeDetails` says `lists` of it, by headings, for all those rows. It is wanted of every kept file of which a case cites a row, once for the file, as of any document: these are few, and a heading that says nothing ("ETH", "R") is seen by whoever looks. The look holds for the rows it was shown: a row cited since asks for another, since an official may have stood in the first and a private person in the next. `case-evidence` gives the headings with the material (`MaterialHere`), and `extractsStated` writes the mark. A leg quotes the row with its marks (`asCarried`), so `isOfCells` stands as it is.

- A file that is an `answer` states neither its digest nor its size once a cell of a row is covered, as where one was left out as it came (`razm7v`): `isFileMisstated` takes `covered` along. Its `Material.sha256` is then sealed (`isSealed`, `originalSeal`), and by it the `capture` and `address` of each leg and of the row, which are made of it. A file of many rows keeps its digest, which `razm7v` asks for: whoever obtains that file reads the names in it anyway (984, 6).
- `extract_differs`: a heading in `covered` that the row hasn't, one listed twice, a covered cell without the mark, or the mark in one not listed.
- An address of the file that holds a covered name ("?owner=Jane+Doe") is `home_detail_told`.

**What the case may tell.** Words quoted from the list, its rows and its tables come from the copy, so a covered name stands in none. The steps and results of a calculation that was given the list are held to that too, carried or not. `home_detail_told` says so of each text that comes from that document, its title and its address among them.

**A name beside its covered row.** In the case's own words a private person may be named, on a basis (984, 3); but not where the text rests on the very passage in which that name is covered, for then the covering tells nothing less than the list did. A finding's claim, a leg's words, a sentence, an entry of `people`, the words on a contradiction or of a determination: each is held against the passages it cites, directly or through the finding or leg it cites. It is `home_detail_told` as well, at that text, and no new check. The owners write a title in place of the name, or rest it on another document. A figure over the whole list, or a finding that cites a table and no row, names nobody so and passes. Asked of Bob, `qy8bfg5vf`; this is the option recommended, and until he answers it is built so.

`coveredTold` goes by the documents that the call may see, as today. So an owner who can't see the list is refused nothing over it, and learns of no name in it by trying; for them the case waits without saying for which paper.

**A review copy.** To a reader outside, `coveredByForm` gives `COVERED_MARK` in place of every passage quoted from a document that nobody looked through, whatever it seems to be, and of every cell of a register's row that waits for its look: at a leg, at a side of a contradiction, and in what was read for a rule (`cut-rules.ts`). What has the form of a number alone was cut until now, and nothing has the form of a name beside a race; a program that guesses which document is a list would show the ones it missed. A law's own words stay but for what has the form of a number or an address, as now. Civicsmith's sentences and members' words that may repeat such a document are cut by form, as now. Once a member looked, the reader sees what the case would show. Members see the draft as now. A draft may be shown before it passes its checks, so where one of its texts names somebody beside their covered row, a reader outside gets the mark in place of that whole passage. `standsStill` counts a copy drawn before this as one to be drawn anew: `Rests` gains a field that older ones lack.

What a published case says of a document that it doesn't carry (`src/settling.ts:394`) is a rule's own words or an act's day, and no list is quoted there, so nothing changes.

**The docket.** A document that the team itself adds to a case's docket is published with it, and a member already says what it prints of a home (`HomeDetailsPrinted` of `slice/docket`). What they say there covers such a list too: its comment and the words on the screen, and no more. A docket stands beside a published case, and none is published before this, so no answer to the narrower question is on one.

**The table of a calculation (part 3b).** `CalculationInput`, where it is a table that is carried, gains `covered: readonly string[]`, the fields that stand covered: those of the covered columns, a text as `COVERED_MARK`, anything else empty. The calculation is made again over the table so covered. Where it gives the same steps and results, that table is the case's file, by its own digest, and any reader counts again. Where it doesn't, as where a name joins two tables, the input isn't carried, as today. A workbook that was given the table isn't carried either, as today.

## 6. A name, a title, or both (part 4)

**`slice/case-drafts`.** `DraftPerson`, and `people` of `DraftWordsAsked`, gain:

```ts
  /** How the case tells of this person: by name, by a title or role in the owners' words, or by both. The name stays
   *  inside where it is `by_title`: no published word has it, and a reader outside the team isn't given it either. */
  // canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
  readonly told: { readonly is: "by_name" } | { readonly is: "by_title" | "by_both"; readonly title: string };
```

A blank title is `TextMalformed`. `name` is always there, since by it the program knows whom the title stands for. No AI's draft stands in this part, as today (`NeverDrafted`). A next edition begins without `people`, as today, so it is chosen anew.

**`slice/case-document`.** `NamedPerson.name` becomes `string | null`, and `title: string | null` stands beside it; never both `null` (`reference_unlisted`). `label.person` is said by whichever there are. `caseEvidence` gives both to `names`, so a sentence may use the title. `act.actedBy` stays a list of texts: each person as the case tells of them.

**`slice/case-checks`.** `CarriedInCase` gains `toldAs: (person: EntityId) => string | null`: "the head of the building department", "Tom Davis", or "Tom Davis, head of the building department"; `null` for whom `people` doesn't list, whose record's name then stands. It finds the person as `person_without_basis` does, by the names the registry holds; of two entries for one person the first counts. `success-records` uses it in `actTold`, and counts people there and not names: three members of a council told by one title are three.

**The check of names needs nothing new.** Whoever is told by title alone has no name in `people`, so `person_without_basis` finds their name in any sentence, claim or cause, and says where. Its words get one clause more (§7). An owner then writes that sentence anew, or the question's member that claim. A name in a quoted passage stays: the choice is about the case's own words. `personStood` takes `told`, so a choice changed later ends a held case. A review copy gives a reader outside `title` and no `name`.

**What stays the document's.** The title of a document, its author and its source stand in the case as the record has them (`0wm9wa`: a document "travels as it is"), so a reader may find there who holds the title; the screen says so where the title is chosen. `speakersOf` of `case-judging` counts two documents by one listed person as one source, by the name in `people`. Of whoever stands by title alone the text can't show that, so `case-checks`, which knows the name, judges it in `independence_misstated`, and the checker says that it can't. A title is a member's words: `accusing.ts` takes `people[].title` as such.

**Who may be named.** `private_party` needs something cited that the case holds, as `act`, `tie` and `interest` do: in `person_without_basis` and in `SHOWN` (the second report of the flaw `nv0t7k1dz`). *Turned down:* a check that everyone who took part is told of. The program leaves nobody out of what it writes, and what the owners write they answer for.

## 7. The words, and who is told

| Where | English |
|---|---|
| `HomeDetail`, `listed_person` | "What tells who a listed private person is" |
| `home_details_check` | "A member has to look through this document for where a person lives, their telephone number, and lists of private persons by race, sex, age or the like." To the members who have joined, as today |
| `home_details_unchecked`, `home_detail_told`, `check_home_details` and the checker's two lines beside them | the same thing added; `home_detail_told` also: "or names somebody beside the row in which their name is covered. Say it without the name, or rest it on another document." |
| `photo_check` | "… and mark what is to be covered: also what tells who private persons are, where it shows a list of them by race, sex, age or the like." |
| `list_uncovered` | "What you said of a list in this document doesn't agree with what is covered." / "If it lists private persons by race, sex, age or the like, mark what tells who they are. If it is no such list, take away what is marked as that." Part 2b adds the columns and the names |
| `person_without_basis` | "… names someone without a reason, or by name where you chose their title." To owners alone |

The notice `covered` tells owners the third kind as it does the others. No new notice and no new check.

**`ui/case`.** *Part 1:* in a document's look, under what was found, the question "Does this document list private persons with their race, ethnicity, sex, age or the like, in a way that shows who they are?", and in place of the one button that saves, two: "Save: it doesn't" and "Save: it does, and that is covered". Beneath the question: "If it does, cover the names and whatever else tells who they are, also a number by which another paper names them. Leave the race, sex or age readable, and officials named for what they did." The marking form has the third kind. *Part 2:* each table found, its columns as a list, what is unticked staying covered as with addresses ("Tick a column that tells nobody"), other columns to add, a field for names, one to a line, and one for what stays readable; after saving, where else names were covered, and where one word of a name still stands. *Part 3:* the same for the rows of a register. *Part 4*, `case-people.ts`: "How the case tells of them": by name, by title, by both; the title; and by the name, "It stays inside your team" where the title was chosen.

**`ui/published`.** What is covered is said by the words of `case-document`. A person by title stands as "Head of the building department: named for a position that bears on a finding"; the act's page as it is, with what `actedBy` says. A covered cell shows the mark, and the row says which columns are covered.

## 8. What the checker verifies, and what an AI may do

**`tool/case-checker`** reads the new forms and refuses, with no record: a covered copy that covers nothing or lists a kind twice (it does); a row whose `covered` and marks don't agree; an `answer` with a digest beside a covered cell; a person with neither name nor title, or a private party with nothing cited. It makes a calculation again over the table as carried, and finds each quoted passage in the copy's text. **What it can't tell,** and says under `not_judged`: whether a document that travels whole is such a list, whether each name was covered, whether a name stands beside its covered row, and who stands behind a title, also where two documents are by that one person. Its specification says all this.

**An AI** does nothing here. The look and the choice are admitted to a member's session alone, what is proposed comes from the words over a column, and no real call to a model is made, in a test or otherwise. An AI that drafts gets the case's words as today and can propose neither.

**The published form** is free until a first case is signed, so version 1 changes in place: `HomeDetail`, `RegisterExtract.covered`, `CalculationInput.covered`, `NamedPerson`.

## 9. The parts

One worker each, in this order, on one branch from `main` once 6b-2 is merged. Each ends with `pnpm check` of its folders.

| Part | What | Packages | Tokens, about | Closes |
|---|---|---|---|---|
| **1. The hole closed, for documents** | the third kind; the question asked of every document, without whose answer the case waits; a member's marks; its words, shape and screen. Nothing is found by the program yet | `case-facts`, `case-evidence`, `renditions` (`ToCover` takes the kind), `case-document`, `case-judging` and `case-check-forms` (comments), `tool/case-checker` (specification), `edge/words`, `ui/case` | 280,000 | 13: `nffryxbbd`, `ntq0m192d`, `nmjhq2cp8`, `ndx98h34c`, `n855mbwsw`, `nkr2r57py`, `nb1qk9b4x`, `ncjtjznyw`, `nhb66veet`, `nmgz8ynf8`, `najfjrp1d`, `ncpr8vtpm`, `njxf42cbs` |
| **2a. What it is found by** | the two lists of headings, `personHeading`; `mayStand`. Nobody uses them yet, and nothing promises that | `found/jurisdictions`, `found/redaction` | 150,000 | none |
| **2b. Found, and covered well** | lists, columns, names as words, what stays visible; the copy and its text | `renditions`, `case-evidence`, `edge/words`, `ui/case` | 320,000 | 3: `ny974v6y9`, `nk53zhnz4`, `n4xss56wq` |
| **3a. Rows, what the case tells, review copies** | §5 but its last paragraph | `renditions` (`tellsCovered`), `case-facts`, `case-evidence`, `case-document`, `case-judging`, `case-checks`, `tool/case-checker`, `case-preparation`, `docket` and `docket-signing` (comments), `edge/words`, `ui/case`, `ui/published` | 380,000 | 14: `nv1kw2js3`, the flaw; `nmcctfnr1`, `nsa3v0dc5`, `nxykqczn6`, `nr63xsc7f`, `na12tzznp`, `n3xcjhaqt`, `nwhpz4ee8`, `nensjws5c`, `naz8fjzmz`, `n8c3xgej9`, `n7wgj2wrx`; and two that unit 10's page doesn't list, `npccwqyzk` and `ndpp1n2z6` |
| **3b. The calculation's table** | §5, its last paragraph | `case-facts`, `case-evidence` (`bytesOf` gives the covered table by its digest), `case-checks`, `case-judging`, `tool/case-checker`, `ui/published`, `edge/words` | 200,000 | none |
| **4. A name or a title** | §6 | `case-drafts`, `case-document`, `case-judging`, `case-checks`, `success-records`, `review-copies`, `tool/case-checker`, `edge/words`, `ui/case`, `ui/published` | 330,000 | 6, and the second report of `nv0t7k1dz`, whose first isn't this unit's, so the notice stays open: `n0jw4waws`, `nn727yxjg`, `ntp99vtzx`, `n4strafn9`, `nf5rvzgff`, `njacmge93` |

After part 1 such a document can go only covered, or not at all: where a surname is also a race, or a leg quotes a page with a picture on which something was covered by hand, the case waits, the first until part 2b. That is the safe side. Until part 3a a register's row, a review copy and a claim beside a covered row still tell, so nothing is published and no link given to an outsider before it; the comments of parts 1 and 2 say "document" and promise nothing of these. **Part 3b is no hole:** without it the table isn't carried, as today, and only less can be checked. Part 4 can go before 3b. Parts 3a, 3b and 4 open the same packages, so none goes beside another; 2a can go beside 1.

**Bytes** (100,000 is the limit). `case-facts` 96,005 after part 1, which shortened the comments of `Travels` and `Material` to take the third kind: 3a and 3b have some 3,900 left. `case-document` 89,476, plus some 700. `case-evidence` 90,302 after part 1, plus some 1,200 in parts 2b to 3b. `docket` 97,033, plus 150; `docket-signing` 89,577. `found/jurisdictions` 85,979, plus 900. `case-drafts` 76,534, `case-judging` 76,000, `tool/case-checker` 72,285, `review-copies` 77,818, `renditions` 64,154 after part 1 (plus 3,000), `case-checks` 66,761: room enough. `registers` (96,558) isn't opened.

## 10. The tests that are owed

Each where its part is written, one for each line, in the suites that stand.

- **1:** a look kept from before `lists` counts as none: `home_details_check` is wanted, and a held case ends; `covered` with no mark, and a mark with `none`, are `list_uncovered`; a list marked so travels as a covered copy whose bytes and text hold no name, with the third kind in the text and its sentence on the page; the checker reads it.
- **2a:** the headings of both kinds in each language that has them; what is in `mayStand` may stand where a reader sees it and never in a hidden part.
- **2b:** a delimited file, a workbook and a web page with "Race" over a column: the columns are proposed, and race isn't one that can be covered; James Black is covered and the race "Black" stays; "Lee" is covered and "sleep" isn't; a name in the paragraph beneath is covered too, its words in another order, and stays where `visible`; its surname alone is told of; an official in the same column stays; a PDF whose names are given as words can be quoted on that page; a list of 10,000 rows is covered within the suite's own time.
- **3a:** a cited row waits for its look, whatever its headings say, and goes with its mark, quoted alike; one cited after the look asks for another; an answer so covered states no digest, its own nowhere in the case; a claim that names Jane Doe and rests on her covered row is `home_detail_told`, and passes with "an applicant", or resting on her letter; so is an entry of `people` that cites that row; an owner who can't see the list is told nothing of it; an outside reader of a review copy sees no quoted words of any document nobody looked through, and sees them covered after; a copy drawn before isn't shown, and a name beside its covered row leaves that row unseen.
- **3b:** a calculation over race alone is made again by the checker from the covered table, and one joined by name isn't carried.
- **4:** told by title, a person who signed stands so in `actedBy`, and their name in none of the case's own words, in the complete edition or an outsider's review copy, and only where the record names a document's author or source; the name in a sentence is `person_without_basis`, told to owners; three with one title are three; changed after preparing, it ends the held case; a private party with nothing cited is refused; two documents by one person told by title count as one source.

**Read twice,** by somebody who didn't write it, since it decides what is published: in part 1 `look.ts`, `said.ts` and the refusal; in part 2b `covering.ts`, `covered-text.ts`, `letters.ts` and `mayStand` in `found/redaction`; in part 3a `materials.ts`, `covered.ts`, `copied.ts` and `cut-rules.ts` of `case-checks`, and the seal of an answer; in 3b `calculations.ts`; in part 4 `toldAs`, `act-told.ts` and what a review copy gives outside.

## 11. Decided here, for the pull request's description

1. *The names with "home" stay in the code* (`HomeDetail`, `checkHomeDetails`, `home_details_check`). *Tradeoff:* they say less than they mean; readers see the words, not the codes, and a dozen packages aren't opened for a name.
2. *The answer is the saving of the look that every document needs already,* found or not. *Tradeoff:* a member who saves without reading says it wrongly, and only a second reader of the case would see.
3. *A full date of birth tells who somebody is,* and is proposed for covering; an age or a year of birth stays. *Tradeoff:* a reader can't check an age worked out from a day.
4. *A name covered in the list is covered wherever that document has it,* unless a member says that it stays. *Tradeoff:* a word that is also a name is covered until somebody looks. An official and a private person of the same name in one document stand or go together.
5. *On a page of a PDF the member gives the names as words.* *Tradeoff:* a long list takes long to go through; a sheet or a delimited file of the same list is quicker.
6. *Each register's file of which a row is cited is looked at once by a member,* whatever its headings say. *Tradeoff:* one more look for each such file, and another where a row is cited later.
7. *A name covered in a list may stand in the case's own words, but never on the row in which it is covered.* **Asked of Bob, `qy8bfg5vf`.** *Tradeoff:* where the list alone shows what happened to somebody, the case tells of them without the name. A claim that tells a date or a permit may still let a reader find the row: only a reader can judge that, and nothing warns of it.
8. *An outsider's review copy shows no quoted words of any document until a member looked through it.* *Tradeoff:* a reviewer sees less until then; the owners do sooner the look that publishing asks for anyway.
9. *A calculation is carried over the covered table where it gives the same.* *Tradeoff:* one that needs a name can't be made again by a reader.
10. *A document that the team adds to the docket is held to the same,* by a member's word: `6mfsp9` speaks in its title of "a published document", in its text of one that a case carries.
11. *The title is the owners' own words,* held to what the entry cites and to no list of offices. *Tradeoff:* a wrong title is caught by a reader alone.
12. *Whoever took part and isn't in `people` stands by the record's name,* and is refused until a basis is given, as today. *Tradeoff:* the owners list each of them, by name or by title.
13. *A private party needs something cited* (`da63c0`, `q9592d`). *Tradeoff:* a basis that passed today no longer does.
14. *`LISTED_WORDS_MAX` is 1,000,* a limit that a member can meet. *Tradeoff:* a longer PDF list is covered by areas or pages, or the finding rests on another copy of it.

**Which are Bob's.** The seventh alone: his items 973 and 984 and the exception in `23w6jr` meet there, and it decides whether somebody's race is published by name. The rest say how what he ruled is built, or how much is seen before a look, and stand as a session's.

## 12. What the second reading changed

It ran nothing. *Closed:* a name beside its own covered row; the digest of an answer that is one row, in `Material`, `capture` and `address`; a name in another word order; a review copy that went by a program's guess (`mayListPersons`, dropped); a register's row passed over for its heading. *Fewer:* the answer is the saving of the look, so no document asks for more; the timeline isn't touched. *Order:* part 2 in two, since six packages are more than one worker's, and 3b apart; `n3xcjhaqt` closes with the rows. *Added:* looks and review copies from before; two notices of the docket's; the flaw of the private party.

## 13. What part 1's writer changed

The mends of §12 were read against the rulings they cite and the code on `main` at da7a7e9d8, and hold, but for these. *The words of `list_uncovered`* told only one of its two cases, and spoke of columns, which part 1 hasn't. *Two buttons where nothing can be covered:* the second could only be refused, so there is one. *A name in a cell with a number* would have stood in the copy's text (§4): closed in part 1. *A review copy drawn before* over a document that was looked through then is already not shown, since the mark of what is covered moved (`cover_changed`); the field that `Rests` gains in 3a is for the others. *The state* of a look from before has a row of its own in `LOOK_TABLE`, `lists_unsaid`.

*Its blind reader mended four more.* An area marked for a name let a number pass that a machine had read elsewhere on the same page, and that nothing covered: what has no place of its own is now covered only by its whole page, or by an area marked as the same kind (`coversOf`). A copy made before part 1 kept a text that told what stood in a cell marked by hand: none such is found again, since copies are now found by other keys (`askedBy`). The page said that the race "stays", also where a member could only cover a whole passage with it. The two screens where a photo is marked said nothing of such lists.

*A second blind reader mended four more.* What a member marked in a cell where something of the *same* kind had been found still stood in the copy's text, and so did a cell where what was found was said to be nobody's: a place now says whether it was `found`. Copies of other places can be the same file, byte for byte, and the text was looked up by the file's digest, so that a case could get the text of another look, by which less was covered: `coveredText` takes the copy with `of`, by which it was made. One area counted for two numbers that a machine read on a page, and a number that it read twice there was told once: each now needs an area of its own, or the whole page. No kept copy is deleted any more, since none from before is found again. Where several machine-read numbers stand on a page, whether each area lies over its own number only the member can tell; 2b may give the places.

*A third blind reader mended five more,* each a way in which the copy's text told what its file had lost, since the two are made apart: the file by `found/redaction`, the text by taking out of the original's reading what may stand where something was covered. What was struck out with changes tracked in a paragraph marked by hand, and the notes of a slide marked whole, stood in the text; now it holds the document's own words alone, as the text of a document that travels whole does (`pzyr5w`). A chart repeated the names of the cells it is drawn of; now no chart is in the text where a passage, a cell or a slide was marked by hand. A range of cells that ran past a block of rows, and a cell of a word-processing document's table named as one, left out nothing. And a copy was found again by its places alone, also once the document had been read anew, so that what a machine reads on a covered page now wasn't known as covered.

**The cause taken away.** So many ways came of one shape, and it is gone: the text that goes with a copy is now read from the copy's own file as the copy is made (`src/copy-text.ts` of `renditions`), and kept with it. It can tell nothing that the file doesn't, whatever was marked and whyever, and the file's digest names its text. `found` of `ToCover`, `of` of `CoveredCopy`, the look at a passage's letters, the list of what was marked by hand and the rule on charts are dropped with it; the letters covered are kept only to tell whether a case's *other* words repeat them (`tellsCovered`). A race beside a name that a member covered can be quoted already.

What was settled there. *The places:* the original is read beside the copy, and the copy's words stand at the original's places: the rows of a long sheet by their numbers, the runs of a long passage by what stands between the marks. Where that can't be told the place is left out. *A mark in a gap:* a page of a PDF shows black and its text nothing, and a chart loses a value; the mark is put where words of the original are missing, and where half a word is covered, or the rest is read in another order, the passage is left out. *When it is made:* once, and never anew for the same file, so that a held case and a newer reader don't part. *A cell* goes whole, and its text with it; so a table that kept the town beside a covered address isn't carried with a calculation until 3b. *What no program reads in the file,* a page that is a picture or whose letters no font tells, is told as the document's current reading has it, only where nothing on that page is covered, and where it holds nothing covered elsewhere. *An area marked by hand on a page that shows a picture too* leaves the whole page out, since a scan may have words beneath it that nobody sees and that lie elsewhere than they show.

So 2b writes its columns, its names and what stays visible once, for the file. One test holds for each format: no word of a covered place stands in the copy's text (`test/copy-text.test.ts`).

*A fifth blind reader mended four more,* none in the text of a copy, but in what a case says beside it (`slice/case-checks`). A passage that a member *typed* went out with the copy's words, and beside them its chain, which holds the digest of all that was typed, a covered name included, to be found by trying: it is quoted now only where all of it stands in the copy (`asCovered`). The address of a leg on a whole document was made of that same digest. A leg on a covered cell alone gave its words where the same stood elsewhere in the block, as a number of two figures does: words that stand less often in the copy than in the document are none of the copy's (`standsLess`). And a calculation's table was carried where each of its words stood *somewhere* in the row's line, a short number inside another figure too: no table read from a copy that covers `listed_person` is carried until 3b, as §9 says.

**Words that nobody sees on a page.** The same reader left one leak for `found/redaction`, and it is closed there. An area marked by eye covers the picture; the words that a scan's page holds again unseen, set off from the picture or beneath it, stayed in the copy's *file*, where a search finds them. `coverDocument` now names the places that a member marked by eye (`bySight` of `RedactOptions`). Where one lies on a picture, or on no letter that shows, every letter of that page that shows nothing goes from the file, wherever it stands: drawn invisible, beneath a picture or a shape painted later, off the page or clipped away, a speck, without ink or an outline, in the colour of its ground, on a layer that is switched off; and so do annotations that are shown nowhere. *Why those, and not all the page's letters:* a page with a picture may also show letters, as a stamp on a scan or a report around a photo, and what shows stays. *Where it can't be told of a letter* (white on a picture, beneath a picture that is partly clear) no copy is made (`letters_unseen`), and the whole page can be covered. The copy is asked the same again once it is written. It isn't told of dark letters painted on an equally dark part of a picture, nor of a glyph without an outline in a Type 1 or CFF font, nor of a font that calls its letters by others. Such a page is searchable by what it shows alone, and is still left out of the copy's text. Pictures and photos by themselves hold no such words. An office file can hide words too, but `found/formats` reads them as the document's, so that they are found by their words (2b), not by eye; until then a member who marks a picture in one isn't told of them.

*A sixth blind reader mended one more,* in the copy's *file*. Where letters of a page of a PDF were taken out, the copy still held how far they had reached: the width of each word to a hundredth, with the places and the stretch of each. A name is told by its width about as well as by a fingerprint, by trying the names of a known list. Now the copy says how letters are written, and where, only before letters that stay (`hold` and `show` of `src/pdf/content.ts` in `found/redaction`), so that of a name alone in its cell, or in a scan's hidden words, no width is left; but for a program that moves the page itself for each word, whose moves stay. *What stays, and can't go:* where letters follow on the same line, whoever sees the page can measure the gap. A name in a line of running text is safer with the whole line covered.
