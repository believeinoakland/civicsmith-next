# How people stand in a published case: private persons beside their race and the like, and a title where a name isn't needed

29 December 2026, for the builders of notices unit 10 (Bob's items [984](../../../harvest/rulings/984.md) and [1091](../../../harvest/rulings/1091.md)), which is built right after 6b-2. It carries on from [`case-held-answers.md`](case-held-answers.md), whose names hold. Read in the code of `claude/br-6b2` at 9e3eac9ef, by which its line numbers go: find a place by its name. **Nothing of it was run or built.** What is called decided is a session's, for Bob to overturn (§11). `slice/` is left out of a package's name where it is plain.

**The hole.** A case can be published today with a list of private persons by name beside their race, uncovered, and nobody is asked or told. **Part 1 (§9) closes it for every document,** and comes first. Part 3 closes it for a cited row of a public register and for a review copy. No case is to be published before part 3.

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
| `8rmqvz`, `3m9ae9` | the original stays whole inside; what is to go and still stands elsewhere stops the copy, unless the member lets it stand |

Item 984's readings hold: it is about lists, not one person told of in running words (1); any case that relies on one (2); a private person whom the case itself names is covered in the list too (3); a register's row alike (4); what an outsider sends to the docket never (5); the case still says where the document came from (6).

## 2. What the code does today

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
| `case-checks`, `src/copied.ts:163` (`coveredByForm`) | in a review copy, words of a document nobody looked through lose what has the form of a number or an address | a name beside a race has no form, and a reader outside sees it |
| `success-records`, `src/act-told.ts:147` | `act.actedBy` has the record's name of everyone who took part | see §3 |
| `case-checks`, `src/checks.ts:172`; `case-judging`, `src/checks.ts:593` (`SHOWN`) | `private_party` is a basis that needs nothing cited | a private person is named with nothing that shows an act, a tie or an interest, against `da63c0`, which the check beside it cites |

## 3. The point that was unsure: a title alone

**In the draft's own words, yes.** No check asks that a person be named: `person_without_basis` looks for names that stand there (`case-checks`, `src/persons.ts`), and a draft's `people` lists only whom its writer puts in. "The head of the building department signed the permit" passes with an empty list.

**In what the program writes itself, no.** The page of a determination says "Decided, signed or carried out by: Tom Davis", by the record's label, and no owner can change it. `person_without_basis` then finds that name and refuses the case until `people` names Tom Davis. So an owner who wants the title must name him, or strike him from the record of the act, which `0wm9wa` forbids. The timeline goes the other way: it leaves out every person whom an event concerns (`case-checks`, `src/timeline.ts:96`), also one whom the case names.

So the six notices on `0wm9wa` and `894grr` can't be closed as they stand. §6 mends it.

## 4. A third kind of what is covered

**`slice/case-facts`** (part 1). `HomeDetail` gains `"listed_person"`. Its comment gains: "or, in a list that gives private persons with their race, ethnicity, sex, age or the like, what tells who one of them is: a name, a number of theirs, a full date of birth, whatever else. The race, the age or the like is never such, nor is an official named there for what they did." The type and the ops, checks and wants that say "home" keep their names (§11, 1).

**`slice/case-document`**, `src/document-shape.ts` and `src/words.ts` (part 1): the kind, and `copy.covered.listed_person`: "Covered: what tells who the private persons listed here are, since the document gives their race, ethnicity, sex, age or the like. That stays, so that the figures can be checked."

### What the member says (`slice/case-evidence`)

A document is looked through as today, and the member now says of every one whether it is such a list. Nothing is preselected (`jszacq`), and a look without that counts as none, so `home_details_check` stays wanted and the case waits. `checkHomeDetails` gains `lists`, and `HomeDetailsShown` tells it back in `checked`:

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

In part 1 it is `{ is: "none" } | { is: "covered" }`, and what is covered is the member's marks alone. A new refusal, `ListUncovered = "list_uncovered"`: `covered` was said and nothing would be covered as `listed_person`; or something is marked so and `none` was said. `DetailUnknown` also answers a key that is no column, one of a column of race or the like, and a word of `names` or `visible` that stands nowhere there. `LISTED_WORDS_MAX`, 1,000, bounds each list of words: past it `arguments_malformed`. The table `look` gains a column `lists`. What voids a held case is as now: another look is `cover`, and ends it (`cover_changed`).

A document of which no copy can be made, or none that could be looked through, and which is such a list, can't travel: the act refuses, as it does a mark there today. The finding finds another copy or does without. A photo of a list is marked as any photo is, and changes in nothing.

### What the program finds and covers (part 2)

**`found/jurisdictions`.** Two more lists in `languageWords`, `UNMEASURED`: `person_fact_heading_words` (race, ethnicity, national origin, sex, gender, age, religion, disability, marital and veteran status) and `person_heading_words` (name, last name, applicant, employee, date of birth, e-mail, street, telephone, "ID", "case no."), in every language that has the telephone's. `personHeading(view)` answers of a heading `"fact"`, `"who"` or `null`. They only propose.

**`found/redaction`.** `RedactOptions` gains `mayStand: readonly number[]`, the places by index whose words aren't looked for where a reader sees them; in a hidden part they still are. `src/words.ts` has that already, as `add(place, text, shown)` with `shown` false. An address or a number is never given so.

**`slice/renditions`.**

- `PrintedDetails` gains `lists: readonly PersonsListed[]`: of each table with a `fact` heading, `at`; `facts`, those headings; and `columns`, each other one with its `key`, `heading`, `proposed` where the heading says `who`, `cells`, how many are filled, and `shows`, the first five. Where a page or a paragraph has such a heading and no reading tells its columns, as on a page of a PDF, `columns` is empty, and the member gives the names as words.
- `coverDocument` takes `listed: ListedCover | null` after the places: the columns, the names and what stays visible. A column goes by its cells, those of a sheet as ranges, so 10,000 rows are a few places. It reads the file once, looks for each covered name as whole words in the rest of the document, and covers it there too, unless it is among `visible`. A column of race or the like is no such place. So a name is covered wherever it stands, or stays by a member's word (`3m9ae9`), and `redactFile` is given these places in `mayStand`.
- `CoveredCopy` gains `elsewhere: { words, at }[]`, at most 100, and `elsewhereMore`: which names were covered outside the columns, so that the member sees a "Lee" too many and puts it in `visible`.
- `coveredText` marks what a column covers by its cell, and a name as whole words, in the units where it was covered and in no other. It never goes through all names for each unit. The kept row (`COVERED`) holds the columns, the words given and the places elsewhere, not each cell's letters.
- `tellsCovered` tells of addresses and numbers, as today; and of names only for a text that says which document it comes from: `texts` become `{ text, from: Id<string> | null }`.
- `mayListPersons(renditions, ctx, document)`: at once, from the text as read, whether it has a `fact` heading or such a word on a short line; `true` also where the text isn't read. It is for whoever shows words before anybody looked.

A file too large for this is refused as `too_large`, like any other.

## 5. Rows, tables and copies (part 3)

**A register's row.** `RegisterExtract` gains `covered: readonly string[]`, the headings of the cells covered, in which `written` is `COVERED_MARK`. `homeDetails` takes a register's kept file too, and answers `rows`: the rows this case cites, each cell with its heading and whether it is proposed. `checkHomeDetails` says `lists` of it, by headings, for all those rows. It is wanted only where one of the file's headings is a `fact`, and the row is filled; any member may look at another by their own choice. `case-evidence` gives the headings with the material (`MaterialHere`), and `extractsStated` writes the mark. A leg quotes the row with its marks (`asCarried`), so `isOfCells` stands as it is.

- A file that is an `answer` states neither its digest nor its size once a cell of its row is covered, as where one was left out as it came (`razm7v`): `isFileMisstated` takes `covered` along.
- `extract_differs`: a heading in `covered` that the row hasn't, one listed twice, a covered cell without the mark, or the mark in one not listed.
- An address of the file that holds a covered name ("?owner=Jane+Doe") is `home_detail_told`.

**The table of a calculation.** `CalculationInput`, where it is a table that is carried, gains `covered: readonly string[]`, the fields that stand covered: those of the covered columns, a text as `COVERED_MARK`, anything else empty. The calculation is made again over the table so covered. Where it gives the same steps and results, that table is the case's file, by its own digest, and any reader counts again. Where it doesn't, as where a name joins two tables, the input isn't carried, as today. A workbook that was given the table isn't carried either, as today.

**What the case may tell.** Words quoted from the list, its rows and its tables come from the copy, so a covered name stands in none; `home_detail_told` says so of each text that comes from that document. In the case's own words a private person may be named, on a basis (984, 3).

**A review copy.** To a reader outside, `coveredByForm` gives `COVERED_MARK` in place of every passage quoted from a document that nobody looked through and of which `mayListPersons` holds, and of a register's row that waits for its look. The same holds of words that a rule's outcome would give from a document the case doesn't carry (`src/settling.ts:394`). Once a member looked, the reader sees what the case would show. A member's own words stay as they are. Members see the draft as now.

**The docket.** A document that the team itself adds to a case's docket is published with it, and a member already says what it prints of a home (`HomeDetailsPrinted` of `slice/docket`). What they say there covers such a list too: its comment and the words on the screen, and no more.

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

**`slice/case-checks`.** `CarriedInCase` gains `toldAs: (person: EntityId) => string | null`: "the head of the building department", "Tom Davis", or "Tom Davis, head of the building department"; `null` for whom `people` doesn't list, whose record's name then stands. It finds the person as `person_without_basis` does, by the names the registry holds; of two entries for one person the first counts. `success-records` uses it in `actTold`, and counts people there and not names: three members of a council told by one title are three. The timeline tells of a person whom an event concerns where `people` lists them, as it tells of them.

**The check needs nothing new.** Whoever is told by title alone has no name in `people`, so `person_without_basis` finds their name in any sentence, claim or cause, and says where. Its words get one clause more (§7). An owner then writes that sentence anew, or the question's member that claim. A name in a quoted passage stays: the choice is about the case's own words. `personStood` takes `told`, so a choice changed later ends a held case. A review copy gives a reader outside `title` and no `name`.

**Who may be named.** `private_party` needs something cited that the case holds, as `act`, `tie` and `interest` do: in `person_without_basis` and in `SHOWN`. *Turned down:* a check that everyone who took part is told of. The program leaves nobody out of what it writes, and what the owners write they answer for.

## 7. The words, and who is told

| Where | English |
|---|---|
| `HomeDetail`, `listed_person` | "What tells who a listed private person is" |
| `home_details_check` | "A member has to look through this document for where a person lives, their telephone number, and lists of private persons by race, sex, age or the like." To the members who have joined, as today |
| `home_details_unchecked`, `home_detail_told`, `check_home_details` and the checker's two lines beside them | the same thing added |
| `list_uncovered` | "You said that this document lists private persons, but nothing is covered that tells who they are." / "Say which columns or names tell it, or that it is no such list." |
| `person_without_basis` | "… names someone without a reason, or by name where you chose their title." To owners alone |

The notice `covered` tells owners the third kind as it does the others. No new notice and no new check.

**`ui/case`.** *Part 1:* in a document's look, under what was found, one question with no answer chosen: "Does this document list private persons with their race, ethnicity, sex, age or the like, in a way that shows who they are?" No; Yes. With Yes, "Cover what tells who they are. Leave the race, sex or age readable, and officials named for what they did." The marking form has the third kind. *Part 2:* each table found, its columns as a list, what is unticked staying covered as with addresses ("Tick a column that tells nobody"), other columns to add, a field for names, one to a line, and one for what stays readable; after saving, where else names were covered. *Part 3:* the same for the rows of a register. *Part 4*, `case-people.ts`: "How the case tells of them": by name, by title, by both; the title; and by the name, "It stays inside your team" where the title was chosen.

**`ui/published`.** What is covered is said by the words of `case-document`. A person by title stands as "Head of the building department: named for a position that bears on a finding"; the act's page as it is, with what `actedBy` says. A covered cell shows the mark, and the row says which columns are covered.

## 8. What the checker verifies, and what an AI may do

**`tool/case-checker`** reads the new forms and refuses, with no record: a covered copy that covers nothing or lists a kind twice (it does); a row whose `covered` and marks don't agree; an `answer` with a digest beside a covered cell; a person with neither name nor title, or a private party with nothing cited. It makes a calculation again over the table as carried, and finds each quoted passage in the copy's text. **What it can't tell,** and says under `not_judged`: whether a document that travels whole is such a list, whether each name was covered, and who stands behind a title. Its specification says all this.

**An AI** does nothing here. The look and the choice are admitted to a member's session alone, what is proposed comes from the words over a column, and no real call to a model is made, in a test or otherwise. An AI that drafts gets the case's words as today and can propose neither.

**The published form** is free until a first case is signed, so version 1 changes in place: `HomeDetail`, `RegisterExtract.covered`, `CalculationInput.covered`, `NamedPerson`.

## 9. The parts

One worker each, in this order, on one branch from `main` once 6b-2 is merged. Each ends with `pnpm check` of its folders.

| Part | What | Packages | Tokens, about | Closes |
|---|---|---|---|---|
| **1. The hole closed, for documents** | the third kind; the question asked of every document, without whose answer the case waits; a member's marks; its words, shape and screen. Nothing is found by the program yet | `case-facts`, `case-evidence`, `renditions` (`ToCover` takes the kind), `case-document`, `case-judging` and `case-check-forms` (comments), `tool/case-checker` (specification), `edge/words`, `ui/case` | 280,000 | 14: `nffryxbbd`, `ntq0m192d`, `nmjhq2cp8`, `ndx98h34c`, `n855mbwsw`, `n3xcjhaqt`, `nkr2r57py`, `nb1qk9b4x`, `ncjtjznyw`, `nhb66veet`, `nmgz8ynf8`, `najfjrp1d`, `ncpr8vtpm`, `njxf42cbs` |
| **2. Found, and covered well** | lists, columns, names as words, what stays visible; the copy and its text | `found/jurisdictions`, `found/redaction`, `renditions`, `case-evidence`, `edge/words`, `ui/case` | 380,000 | 3: `ny974v6y9`, `nk53zhnz4`, `n4xss56wq` |
| **3. Rows, tables, review copies** | §5 | `case-facts`, `case-evidence`, `case-document`, `case-judging`, `case-checks`, `tool/case-checker`, `case-preparation` (comments), `docket` (a comment), `edge/words`, `ui/case`, `ui/published` | 380,000 | 11: `nv1kw2js3`, the flaw; `nmcctfnr1`, `nsa3v0dc5`, `nxykqczn6`, `nr63xsc7f`, `na12tzznp`, `nwhpz4ee8`, `nensjws5c`, `naz8fjzmz`, `n8c3xgej9`, `n7wgj2wrx` |
| **4. A name or a title** | §6 | `case-drafts`, `case-document`, `case-judging`, `case-checks`, `success-records`, `review-copies`, `tool/case-checker`, `edge/words`, `ui/case`, `ui/published` | 330,000 | 6: `n0jw4waws`, `nn727yxjg`, `ntp99vtzx`, `n4strafn9`, `nf5rvzgff`, `njacmge93` |

After part 1 such a document can go only covered, or not at all: where a surname is also a race, or a leg quotes a page covered by hand, the case waits until part 2. That is the safe side. Between part 1 and 3 a register's row and a review copy still tell, so nothing is published and no link given to an outsider on such a case. Parts 3 and 4 both open `case-checks`, `case-document` and `case-judging`, so they don't go side by side.

**If part 3 grows,** the calculation's table is cut from it first, as a part of its own: without it nothing is told, only less can be checked.

**Bytes** (100,000 is the limit). `case-facts` 95,461: the comments of `HomeDetail`, `Travels` and `Material` are shortened by some 1,200 before anything is added; it ends under 95,900. `case-document` 89,318, plus some 700. `case-evidence` 88,593, plus some 2,400 in parts 1 to 3. `docket` 97,033, plus 150. `found/jurisdictions` 85,979, plus 900. `case-drafts` 76,534, `case-judging` 75,768, `tool/case-checker` 72,285, `review-copies` 77,818, `renditions` 63,265 (plus 3,000), `case-checks` 66,761: room enough. `registers` (96,558) isn't opened.

## 10. The tests that are owed

Each where its part is written, one for each line, in the suites that stand.

- **1:** a document looked through without `lists` keeps `home_details_check` wanted; `covered` with no mark, and a mark with `none`, are `list_uncovered`; a list marked so travels as a covered copy whose bytes and text hold no name, with the third kind in the text and its sentence on the page; the checker reads it.
- **2:** a delimited file, a workbook and a web page with "Race" over a column: the columns are proposed, and race isn't one that can be covered; James Black is covered and the race "Black" stays; "Lee" is covered and "sleep" isn't; a name in the paragraph beneath is covered too, and stays where `visible`; an official in the same column stays; a PDF whose names are given as words can be quoted on that page; a list of 10,000 rows is covered within the suite's own time.
- **3:** a cited row with "Ethnicity" waits for its look, and goes with its mark, quoted alike; an answer so covered states no digest; a calculation over race alone is made again by the checker from the covered table, and one joined by name isn't carried; an outside reader of a review copy sees no words of an unlooked list, and sees them covered after; a private person named in a claim on a basis passes beside a covered list.
- **4:** told by title, a person who signed stands so in `actedBy`, and their name in no byte of the case, the complete edition or an outsider's review copy; the name in a sentence is `person_without_basis`, told to owners; three with one title are three; changed after preparing, it ends the held case; a private party with nothing cited is refused.

**Read twice,** by somebody who didn't write it, since it decides what is published: in part 1 `look.ts`, `said.ts` and the refusal; in part 2 `covering.ts`, `covered-text.ts`, `letters.ts` and `mayStand` in `found/redaction`; in part 3 `materials.ts`, `covered.ts`, `copied.ts`, `calculations.ts` of `case-checks`, and the digest of an answer; in part 4 `toldAs`, `act-told.ts`, `timeline.ts` and what a review copy gives outside.

## 11. Decided here, for the pull request's description

1. *The names with "home" stay in the code* (`HomeDetail`, `checkHomeDetails`, `home_details_check`). *Tradeoff:* they say less than they mean; readers see the words, not the codes, and a dozen packages aren't opened for a name.
2. *Every document is asked about, found or not.* *Tradeoff:* one more answer for each document.
3. *A full date of birth tells who somebody is,* and is proposed for covering; an age or a year of birth stays. *Tradeoff:* a reader can't check an age worked out from a day.
4. *A name covered in the list is covered wherever that document has it,* unless a member says that it stays. *Tradeoff:* a word that is also a name is covered until somebody looks. An official and a private person of the same name in one document stand or go together.
5. *On a page of a PDF the member gives the names as words.* *Tradeoff:* a long list takes long to go through; a sheet or a delimited file of the same list is quicker.
6. *A register's row is asked about only where a heading says race or the like.* *Tradeoff:* a heading that no list of words has is missed, unless a member looks unasked.
7. *A name covered in a list may stand in the case's own words,* since 984 (3) has the case name a private person whom it covers in the list. *Tradeoff:* a claim that tells more, such as a date or a permit, may let a reader find the row. Only a reader can judge that, and nothing warns of it: a notice for it would be one that nobody asked for.
8. *An outsider's review copy shows no quoted words of a document that may be such a list until a member looked.* *Tradeoff:* a reviewer sees less until then, also of a document that only speaks of race.
9. *A calculation is carried over the covered table where it gives the same.* *Tradeoff:* one that needs a name can't be made again by a reader.
10. *A document that the team adds to the docket is held to the same,* by a member's word: `6mfsp9` speaks in its title of "a published document", in its text of one that a case carries.
11. *The title is the owners' own words,* held to what the entry cites and to no list of offices. *Tradeoff:* a wrong title is caught by a reader alone.
12. *Whoever took part and isn't in `people` stands by the record's name,* and is refused until a basis is given, as today. *Tradeoff:* the owners list each of them, by name or by title.
13. *A private party needs something cited* (`da63c0`, `q9592d`). *Tradeoff:* a basis that passed today no longer does.
14. *`LISTED_WORDS_MAX` is 1,000,* a limit that a member can meet. *Tradeoff:* a longer PDF list is covered by areas or pages, or the finding rests on another copy of it.

**No question for Bob came up.** Items 984, 973 and 1091 settle what is covered, who stays visible and who chooses, and no open question stands on these entries.
