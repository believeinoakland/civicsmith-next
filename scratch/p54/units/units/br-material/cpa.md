# How people stand in a published case: private persons listed by race or the like, and a title where a name isn't needed

For the builders of notices unit 10 and of unit `material-trait`. Bob's items [984](../../../harvest/rulings/984.md), [1180](../../../harvest/rulings/1180.md) and [1185](../../../harvest/rulings/1185.md) govern, the later over the earlier; then [1172](../../../harvest/rulings/1172.md), a session's, and [1091](../../../harvest/rulings/1091.md). It carries on from [`case-held-answers.md`](case-held-answers.md), whose names hold. `slice/` is left out of a package's name where it is plain. In the code, find a place by its name. **Parts 1 and 2a are built; nothing else is.** What is decided here is a session's, for Bob to overturn (§11).

**No case is published, and no link given to a reader outside, before 2b, 3a and `material-trait` are all merged.** Until then a register's row, a photo, a review copy and the case's own words may each still tell a private person's race by name.

**Words used here.** A *fact*: a person's race, ethnicity, sex, gender, age or the like. A *list*: a document, a register's row, a photo or a scan that gives private persons with a fact so that a reader can tell who they are. A *private person*: anybody but an official named there for what they did; an officer who is merely listed is one.

## 1. What holds

| | Rule | From |
|---|---|---|
| 1 | In the copy of a list, what tells who somebody is is covered, and the case says so and why. It is so where a government has published it too, and of a person whom the case itself names | `6mfsp9`, `k8jkfx`, `vdyj3p`, `rjqgja`; 984 |
| 2 | A fact is covered there too, in every row, unless the member who prepares the case says that it is material to the case, with the reason. Unanswered is not material | `ew2jnz`, `6mfsp9`; 1180 |
| 3 | The case's own words give a fact only where it is material, an official's too | `ew2jnz`, `23w6jr`; 1180 |
| 4 | Where it is material, a private person is named beside it only where the owners say why, for each person. That holds too where a text rests on the row in which their name is covered and a fact can be read. In the list the name stays covered | `2d7jtz`, `wg6dga`; 1185 |
| 5 | Every column of a list is shown to the member who prepares the case, covered or not, before it can go in | 1172 |
| 6 | A document that tells of one person in its running words travels whole; what an outsider sends to the docket is never covered; the case says where a document came from | 984, 1180 |
| 7 | Everyone the case names has a recorded basis; someone in no public role only where their act, tie or interest bears on the finding | `277yj4`, `0pq0q9`, `q9592d`, `da63c0` |
| 8 | Whoever is materially involved is told of, by name, by title or by both, as the owners choose | `0wm9wa`, `894grr` |
| 9 | The original stays whole inside, no fingerprint tells what was taken out, and what still stands elsewhere stops the copy unless the member lets it stand | `8rmqvz`, `k8jkfx`, `3m9ae9` |

**Two sentences that seem to part.** `vdyj3p` keeps the town and the ZIP code visible. That is said of a home address. In a list, a ZIP code beside an age and a sex can point to one person, so there it goes as any other column.

## 2. Which facts are material

**One answer for the whole case, not one for each document.** The draft gains a part, `person_facts` (`case-drafts`):

```ts
/** A fact about people that this case may tell, since it is material to it. What stands here is material; whatever doesn't is not.
 *  An empty list, and none, say that nothing is. `fact` in the member's words, one fact an entry ("race"); `why` is never blank;
 *  `calculations` are those that go by it. */
// canon:ew2jnz — A published case gives a person's race, ethnicity, sex, age or the like only where that is material to the case
export type DraftFact = { readonly key: EntryKey; readonly fact: string; readonly why: string;
  readonly calculations: readonly (Id<"CALC"> | Unseen)[] };
```

- Any member who may write the draft writes it, in their own session. It is among the parts that no machine drafts (`NeverDrafted`): the assistant may say in chat that a fact looks material, and nothing more. A next edition begins without it. A blank reason is `TextMalformed`, a second entry of the same words `TooMany`.
- `DraftPerson`, and `people` of `DraftWordsAsked`, gain `beside: string | null`: why the owners name this private person beside a fact. **Only an owner writes it:** a write of `people` that adds or changes one is `NotAnOwner` from anybody else, as with the acknowledgment of bias. All owners see it and agree to it with the case.
- A look at a list says which entries stand readable in it (§3). An entry taken out ends every look that names it, and so a held case (`cover_changed`). New words for the reason end none.
- *Why a part of the draft:* it has a writer, a stamp, a history, expunging and the owners' agreement already. *Why the member's words and no list of kinds:* a heading may be in any language, and a program that knew the kinds could still not tell what "R" is.

## 3. A document (part 2b)

### What the program finds

`printedDetails` (`renditions`) tells every table of the document, not only one that looks like a list, since "R" over B and W looks like none:

```ts
readonly readsHeadings: boolean;    // false where the place's language has no words for them (`personHeading` gives no reader)
readonly tables: readonly {         // those with a `fact` or `both` heading first; at most 200, and `tablesMore` counts the rest
  readonly key: string; readonly at: Extent;
  readonly columns: readonly { readonly key: string; readonly heading: string;
    readonly says: PersonHeading | null; readonly filled: number; readonly first: readonly string[] }[]; }[];
readonly tablesMore: number;
```

- `personHeading` is made once a view. It is asked of the lowest heading of a column and, where a group stands above ("Applicant" over "Zip"), of the two together; never of the group or a sheet's title alone, which would make every column `who`.
- `first` is the first five filled cells, cut at 80 characters. A heading a column hasn't is empty, and the column is told all the same.
- A page of a PDF, a scan and running text have no columns that a program can tell. There the member marks and gives words, below.
- A guess proposes, and never decides or refuses. Where `readsHeadings` is `false` the screen says that no heading was read, and nothing else changes: every column is covered until ticked.

### What the member says

```ts
export type ListsSaid =
  | { readonly is: "none" }
  | { readonly is: "covered";
      /** Each table that is such a list, with the columns that don't go; `columns: null` for one that is none, though a heading seemed to say so. */
      readonly tables: readonly { readonly key: string; readonly columns:
        readonly { readonly key: string; readonly is: "stays" | "material" | "everywhere" }[] | null }[];
      readonly names: readonly string[]; readonly visible: readonly string[];
      /** The entries of `person_facts` that can be read in this document. */
      readonly material: readonly EntryKey[] };
```

- **In a list every column is covered until the member says otherwise,** as an address is now. So a column that nobody thought of never goes out: a postal code, an employer, a job title, a firm, an officer's name. `stays`: it tells nobody who a person is. `material`: it gives a fact that `material` names. `everywhere`: covered, and its words are looked for in the rest of the document too, which `who` and `both` columns are anyway. A table that isn't named, and has no `fact` or `both` heading, travels as it is.
- **`both`,** as "Name/Race": it goes whole, and the race with it. To keep the race, the member says `material` and gives the names as words, which then go within its cells. Where nothing in it is covered so, the act refuses.
- **`names`** are words that tell who somebody is, for a page of a PDF, running text and a `both` column; **`visible`** are words that stay: an official named for what they did, or a word that is no person's here. An official's row keeps a fact only where that fact stays for all. `LISTED_WORDS_MAX`, 1,000, bounds each; past it `arguments_malformed`.
- **By hand** (`marked`) as in part 1, with a second kind, `person_fact`, for a fact that isn't material. An area may be given for a run of pages at once, so that a column of a long PDF is one area. A passage may be narrowed to words in it (`chars` of `RemovalPlace`), so that "Black" goes and its sentence stays.
- **A list has a fact by what it is.** So `covered` is taken only where something goes as `listed_person`; and, where no table is named, by whose columns every fact goes unless ticked, only where a fact goes as `person_fact` or is named in `material`. Else, or where a table with a `fact` heading isn't answered, or something is marked and `none` was said, it is `list_uncovered`, with which of these it is, and no copy is made. A key that is no table, column or entry, or a word that stands nowhere, is `DetailUnknown`.
- **A look from part 1** (`covered` with no `tables`) counts as none (`lists_unsaid`), and is shown to be saved anew.

### The copy

- `HomeDetail` gains `person_fact`: "a listed person's race, ethnicity, sex, age or the like, that nobody said is material to the case". A column goes as `person_fact` where its heading is `fact`, as both kinds where it is `both`, else as `listed_person`, a race under "R" too, which could help to tell. The comments of `HomeDetail` and `ToCover`, by which such a fact is never covered and a postal code always stays, are written anew.
- `coverDocument` takes `listed: ListedCover | null` after the places: the columns, the names, what stays. Columns of a delimited file, a workbook, a web page, a word-processing document and a slide go by ranges, so that 10,000 rows are a few places. That mends too that a delimited file is one unit, to be marked whole or not at all.
- **Looked for in the rest of the document, and covered there:** each name in `names`; each cell of an `everywhere` column of two words or more; and the neighbouring `who` cells of a row together, so that "Jane" and "Doe" are found as "Doe, Jane A." Whole words, in any order, with no more than a point, a comma or an initial between; hidden rows, columns, sheets, slides, notes and comments among them. A column that stays as `material` is passed over but for `names`, so James Black goes and the race "Black" stays. **One word alone** ("Doe", "Lee") is told and not covered, since it would take half a text with it.
- All these places are in `mayStand`, but never one in which an address or a telephone number was found. `redactFile` is called with `shownElsewhere: "allow"`, and `renditions` itself refuses the copy where `stillShown` holds a whole name.
- `CoveredCopy` gains, each at most 100 with a count of the rest: `elsewhere: { words, at, covered }[]`; and `followed: Extent[]`, below. The look stays saved; what is told there is mended by another save, or let stand (`3m9ae9`).
- The text of the copy is read from the copy's file (part 1), so nothing more is needed there. The kept row holds the columns, the words and the places elsewhere, not each cell's letters.

**The gap a name leaves on a line.** On a page of a PDF, letters that follow on the same line show how wide the name was. `Redacted` (`found/redaction`) gains `followed: readonly number[]`: the places after which letters stay on the line, less than two letters' width on, and which begin where no line above or below has a column begin. **The member is told, with one press that covers the rest of those lines.** It isn't done for them, since what follows may be the very words that the finding rests on. In the columns of a table the gap tells nothing, and nothing is said.

**Hidden words in an office file.** `found/formats` reads them as the document's, so names are found there by their words. What a member marks *by eye* has no words: where an office file has anything hidden (`hidden` of a unit) and a picture in it is marked, the look lists those places beside the marks, to be opened. A name that is only in a hidden sheet's name or a web page's menu still refuses the copy (`still_hidden`).

**A scan** is marked by areas, of both kinds; its page is left out of the copy's text, so a finding cites it whole and says in its own words what it shows.

A document that can't be looked through, or of which no copy can be made, travels only where a member says `none`.

**Also in 2b,** since it opens `case-evidence`: the flaw `njgrz556e` (`ofOccurrence` of `src/reach.ts` compares the two readings by whether the source ended, and answers `withheld` where they part).

## 4. Rows, photos, review copies, the docket (part 3a)

**A register's row.** `RegisterExtract` gains `covered: readonly string[]`, the headings whose cells are covered; in those `written` is `COVERED_MARK`. `homeDetails` takes a register's kept file too: one table, its columns the headings, `first` the cells of the rows this case cites. `checkHomeDetails` is said for all those rows, once a file, by the same `ListsSaid` without `names` and marks. It is wanted of each file of which a row is cited, whatever its headings say, and again where another row is cited since: an official may have stood in the first. Then:

- `isOfCells` stands, since a leg quotes the row with its marks.
- An `answer` with a covered cell states neither its digest nor its size (`isFileMisstated` takes `covered`), and its `Material.sha256`, and the `capture` and `address` made of it, are sealed (`isSealed`, `originalSeal`): of an answer that is one row, a name is found by trying. A file of many rows keeps its digest (`razm7v`): whoever obtains it reads the names there anyway.
- `extract_differs`: a heading in `covered` that the row hasn't, one twice, a covered cell without the mark, a mark in one not listed.

**A photo.** Its marks belong to the photo and serve every case; what is material belongs to one case. So:

- `AreaShows` gains `"fact"`: a listed person's race, sex, age or the like. `"person"` is said to be also what tells who a listed person is. An area marked `fact` is covered in every case that doesn't say otherwise, and nobody is asked more.
- To show it, the member opens the photo in the case and says which entry of `person_facts` it is: `checkHomeDetails` of a photo takes `lists` with `material` alone. `carry` is told so, and gives the copy made without those areas; the two stand beside each other.
- `MARK` gains a column that says what was asked. A photo whose standing marks are all from before counts as `unchecked`, with those marks shown to be given again (`n0725y7e7`).

**A review copy.** To a reader outside, `coveredByForm` puts `COVERED_MARK` in place of every passage quoted from a document that nobody looked through for this draft, and every cell of a row that waits for its look: at a leg, at a side of a contradiction, and in what was read for a rule (`cut-rules.ts`). Now only what has the form of a number or an address goes, and a name beside a race has no form. A law's words, Civicsmith's sentences and members' words are cut by form, as now. Once a member looked, the reader sees what the case would show; members see the draft as now. `standsStill` counts a copy drawn before this as one to be drawn anew: `Rests` gains a field that older ones lack.

**The docket.** A document that the team adds to a case's docket goes by a member's word on it (`HomeDetailsPrinted`). Its comment and the words on the screen say that this covers a list too: who the listed are, and a fact that the case doesn't call material. No new kind of copy is wanted in `public-docket`: such a list goes on a docket only as a redacted copy, which is a document of its own. So `nrn6d1mm8` and `nc8x544mb` close with that reason and no code.

## 5. What the case itself tells (unit `material-trait`)

**What comes from the list.** Its quoted words, rows and tables come from the copy, so nothing covered stands in them. The title and the address of the document ("?owner=Jane+Doe"), and the steps and results of a calculation that was given it, are held to that too, carried or not: a covered name there is `home_detail_told`.

**A name beside its own row.** A private person may be named elsewhere in the case, on a basis. Where a text rests on the very row in which that name is covered, directly or through the finding or leg it cites:

| In that row | Then |
|---|---|
| no fact can be read | it passes: nobody's race is told |
| a fact can be read, and the person's entry in `people` has `beside` | it passes, and the reason is published with the entry |
| a fact can be read, and there is no reason | the case waits: `fact_beside_name`, at that text, naming the person to owners who may see the list |

The third is a new code of `case-judging`, apart from `home_detail_told`, since its way out is another. It holds for a claim, a leg's words, a sentence, a title, an entry of `people`, and the words on a contradiction or of a determination. A page of a PDF or a passage by hand tells no rows, so there the page or the passage is the row. A figure over the whole list, or a finding that cites a table and no row, names nobody so.

For it `texts` of `tellsCovered` become `{ text, from: Id<string> | null, beside: readonly { document, place }[] }`, and it answers of each text what covered name it tells and whether a fact can be read there. It goes by the documents that the call may see: an owner who can't see the list is refused nothing over it, and learns no name by trying; for them the case waits without saying for which paper.

**A calculation.** Where a recipe filters, groups, joins or selects by a field whose name `personHeading` calls `fact` or `both`, the case waits (`fact_material`, a new `Wanted`, with the calculation and the headings) until an entry of `person_facts` has it in `calculations`: here nothing can be covered, so the case says why or does without. Where the heading isn't read, or a workbook does the counting, no program knows; the member ticks such a calculation beneath the fact. A table read from a list is carried nowhere until 3b. That a group under ten is told as "fewer than ten" (`rh116q`) no program holds before unit 6 of [`like-cases.md`](../port/owed/like-cases.md); the screen says it where a calculation is ticked.

**A statement, a caption, a quotation.** A program can't tell a person's race from a word, so none is refused for one. *A quotation from a document that tells of one person in running words* stands as it reads, since the document travels whole; whether to quote those words is the owners' choice, and `ew2jnz` binds them there. So one standing line, where the draft's facts are written and where the owners agree to the case, asks them to read for it (§7). *Turned down:* a list of words that warns; it would call on "black ice" and miss "an African American widow".

**A name beside a fact in a sentence that rests on no covered row** is a reader's to see too. The entry takes `beside` there as well, and the same line names it.

**In a review copy** a reader outside gets the mark in place of a passage that `fact_beside_name` stops, and sees the reason once there is one.

**The case prints** (`case-document`): `personFacts: { fact, why }[]`, under "Facts about people that this case gives"; and `NamedPerson.beside: string | null`, with the entry.

## 6. The table of a calculation (part 3b)

Where a table that is carried was read from a list, `CalculationInput` gains `covered: readonly string[]`, the fields that stand covered: a text as `COVERED_MARK`, anything else empty. The calculation is made again over that table. Where it gives the same, the table is the case's file, by its own digest, and any reader counts again. Where it doesn't, as where a name joins two tables, the input isn't carried, as today, nor a workbook that was given it. It is no hole: without it only less can be checked.

## 7. A name, a title, or both (part 4)

A draft's own words can use a title today. What the program writes can't: a determination says "signed by: Tom Davis", by the record's label, so an owner who wants the title must name him, or strike him from the act.

**`case-drafts`.** `DraftPerson`, and `people` of `DraftWordsAsked`, gain `told: { is: "by_name" } | { is: "by_title" | "by_both"; title: string }`. A blank title is `TextMalformed`. `name` is always there, and stays inside where it is `by_title`: no published word has it, nor a reader outside.

**`case-document`.** `NamedPerson.name` becomes `string | null` beside `title: string | null`, never both `null` (`reference_unlisted`). `label.person` is said by whichever there are, `caseEvidence` gives both to `names`, and `act.actedBy` has each person as the case tells of them.

**`case-checks`.** `CarriedInCase` gains `toldAs: (person: EntityId) => string | null`, by the names that the registry holds; `null` for whom `people` doesn't list, whose record's name then stands. `success-records` uses it in `actTold`, and counts people and not names. `person_without_basis` finds the name of whoever is told by title in any sentence, as it is; a quoted passage keeps it. `personStood` takes `told`, so a changed choice ends a held case. Two documents by one person told by title count as one source: `independence_misstated` judges it there, since the text can't show it. `accusing.ts` takes the title as a member's words.

**What stays the document's:** its title, author and source, so a reader may find there who holds the title; the screen says so where a title is chosen.

**`private_party` needs something cited** that the case holds, as `act`, `tie` and `interest` do: in `person_without_basis` and in `SHOWN` of `case-judging`.

## 8. What a member reads and presses

**A document with no list: one press, as today.** The question, "Does this document list people with their race, ethnicity, sex, age or the like, in a way that shows who they are?", has under it: "Don't count an official who is named for what they did. An officer or an employee who is only listed does count." Then "Save: it doesn't", or "Save: it does, and that is covered".

**A list with columns.** Its table is open where a heading told of a fact; the others are beneath "Every other table". There:

1. "Which columns can readers see? Tick each one that doesn't help to tell who a person is, so that they can check the document. All others are covered. A postal code, an employer, a job title or a firm can point to one person." Each column is shown with its heading and first cells, and where so: "Its heading says who somebody is", or "Its heading reads as race, sex, age or the like. Tick it only if it says no such thing of a person."
2. At a column that reads as a fact, and beneath the ticks for any other: "Let readers see it, since it is material to the case". It asks "What does it say of people?" and "Why is that material to this case?" once for the case; in the next document it is one press, with the reason shown. Not pressed: "Covered. Nobody said that it is material to this case."
3. Save. Only where there is something, the look then says where else names were covered, which single words still stand, and "After these names more words follow on the line, so that someone with a list of names could measure which it was", with "Cover the rest of these lines".

**A PDF, a scan or running text:** "No columns can be told here. Mark what tells who people are, a postal code, an employer or a job title too, and their race, sex or age unless it is material." Then an area, for one page or a run of them; or words, one to a line; and which facts can be read there.

**A register's rows:** the same as a list, once for the rows cited of one file. **A photo:** one kind of area more, "A listed person's race, sex, age or the like".

**A calculation that goes by a fact:** "This calculation goes by "Race". Is that material to the case? Say why, or leave the calculation out."

**A person beside their row:** "The case names Jane Doe where it rests on the row in which her name is covered, and her race can be read there. Say why the case names her beside it, or say it without her name, or rest it on another document." The reason is an owner's.

**The standing line,** at the facts and where the owners agree: "Read the case for words that tell somebody's race, ethnicity, sex, age or the like, in captions and quotations too. Leave them out, or say above why that is material. Where they stand beside a private person's name, an owner says why with that person."

No reason is ever filled in, nothing is ticked beforehand, and nobody is asked of a fact in a case that has no list, no such calculation and no such row.

| Said by the case, or a refusal | English |
|---|---|
| `copy.covered.listed_person` | "Covered: what tells, or could help to tell, who the private persons listed here are." |
| `copy.covered.person_fact` | "Covered: their race, ethnicity, sex, age or the like, which isn't material to this case." |
| `list_uncovered` | "What you said of a list in this document doesn't agree with what is covered." And by its cause: "Cover what tells who they are." / "Their race, sex, age or the like has to be covered too, unless you say that it is material." / "Say of this table whether it lists people so." / "Something is marked as a listed person's, though you said that it lists nobody so." |
| `home_detail_told` | as in part 1, for a covered name in a title, an address or a calculation's steps |
| part 4: by the choice of a title | "The name stays inside your team. A document that the case carries may still give it." |

What part 1's screens say of leaving the race readable goes (`screen.case.home-lists-cover`, `photo_check`, the marking form), and the labels of `case-document` with it. Where nothing can be covered, one button stays, "It lists nobody so".

## 9. The parts

Cut by where a private person can be told of, not by ruling, so that `ListsSaid`, `HomeDetail`, the look and their words are written once. **Three pull requests:** two would each pass what one worker can hold and one reader can read whole. One branch, in this order, none beside another, since all open `case-evidence`, `case-checks`, `edge/words` and `ui/case`.

| Part | What | Packages | Tokens, about | Closes, whole |
|---|---|---|---|---|
| **2b. Lists in documents** | §2, §3; its words of §8 | `found/redaction`, `found/jurisdictions` (one cited title), `case-facts`, `case-drafts`, `renditions`, `case-evidence`, `case-document` (labels, shape), `case-checks` (`showsRows` takes `person_fact`), `review-copies` (the new part, in its order), `case-check-forms` and `case-judging` (comments), `tool/case-checker` (specification), `edge/words`, `ui/case` | 430,000 | 19: `nffryxbbd`, `ntq0m192d`, `nmjhq2cp8`, `ndx98h34c`, `n855mbwsw`, `nkr2r57py`, `nb1qk9b4x`, `ncjtjznyw`, `nmgz8ynf8`, `najfjrp1d`, `ncpr8vtpm`, `njxf42cbs`; `ny974v6y9`, `nk53zhnz4`, `n4xss56wq`; `neya5d1wd`, `n4kq7j05m`, `nw2se6eb2`; `njgrz556e` |
| **3a. Rows, photos, review copies, the docket** | §4 | `case-facts`, `case-evidence`, `renditions` (photos), `case-document`, `case-judging`, `case-checks`, `tool/case-checker`, `docket` and `docket-signing` (comments), `edge/words`, `ui/case`, `ui/document`, `ui/published` | 330,000 | 13: `n3xcjhaqt`, `na12tzznp`, `nxykqczn6`, `nwhpz4ee8`, `n8c3xgej9`; `n0725y7e7`, `nhb66veet`, `n9q4jt8ns`; `npwxkjqzq`; `npccwqyzk`, `ndpp1n2z6`, `nrn6d1mm8`, `nc8x544mb` |
| **`material-trait`. What the case tells** | §5 | `renditions` (`tellsCovered`), `case-document`, `case-check-forms`, `case-judging`, `case-checks`, `case-preparation`, `review-copies`, `tool/case-checker`, `edge/words`, `ui/case`, `ui/published` | 340,000 | 15: `nv1kw2js3`, the flaw; `nmcctfnr1`, `nsa3v0dc5`, `nr63xsc7f`, `nensjws5c`, `naz8fjzmz`, `n7wgj2wrx`; `nr9s9jwkg`, `nqek36sne`; `nfvs6zsw7`, `ncb3ntjbn`, `njed4bs98`; `njtb640mn`, `nb8dm1wjw`, `nsqz7c64f` |
| **4. A name or a title** | §7 | `case-drafts`, `case-document`, `case-judging`, `case-checks`, `success-records`, `review-copies`, `tool/case-checker`, `edge/words`, `ui/case`, `ui/published` | 330,000 | 6: `n0jw4waws`, `nn727yxjg`, `ntp99vtzx`, `n4strafn9`, `nf5rvzgff`, `njacmge93`; and the second report of `nv0t7k1dz`, which stays open for its first |
| **3b. The calculation's table** | §6 | `case-facts`, `case-evidence` (`bytesOf`), `case-checks`, `case-judging`, `tool/case-checker`, `ui/published`, `edge/words` | 200,000 | none |

- **Part 1 closes `nymfre95t` alone.** Twelve others that it was to close carry item 1180's text too, and close with 2b; `nhb66veet` with the photos.
- `wg6dga`'s three (`n56bnm5wb`, `nh8vhpbne`, `nk2b8zshh`) stay with like cases, which hold its figures and exports.
- **The published form** is free until a first case is signed, so version 1 changes in place, each thing once: `HomeDetail.person_fact` in 2b; `RegisterExtract.covered` in 3a; `personFacts` and `NamedPerson.beside` in `material-trait`; `NamedPerson.name` and `title` in 4; `CalculationInput.covered` in 3b.
- **Bytes** (100,000 is the limit): `case-facts` 96,005, plus some 500 in 2b, 400 in 3a, 400 in 3b; `case-evidence` 90,302, plus 2,500; `case-document` 89,476, plus 1,200; `docket` 97,033, plus 200; `found/jurisdictions` 89,770. The rest have room.

**The checker** reads the new forms and refuses, with no record: a covered copy that covers nothing or lists a kind twice; a row whose `covered` and marks don't agree; an `answer` with a digest beside a covered cell; a fact or a `beside` with no reason; in 4 a person with neither name nor title, or a private party with nothing cited. **It says under `not_judged`** that it can't tell whether a document that travels whole is a list, whether everything in one was covered, whether a sentence tells a fact that isn't material, whether a name stands beside its own covered row, and who stands behind a title.

**An AI** does nothing here: each look, answer and reason is admitted to a member's session alone, and no model is called, in a test or otherwise.

## 10. The tests that are owed

One for each line, in the suites that stand.

- **2b.** *`case-drafts`:* a fact without a reason is refused, a machine's draft of one too, and a contributor can't write `beside`. *`renditions`:* in a delimited file, a workbook and a web page every column is told, a ZIP code, an employer and "Officer name" among them, and goes unless ticked; race goes too, and stays where it is material; James Black goes and the race "Black" stays; "Doe, Jane A." in the paragraph beneath goes, "Doe" alone is told, "sleep" keeps its "lee"; an official in `visible` stays; a "Name/Race" column keeps the race with its names covered; a name in a hidden sheet goes; a view that reads no headings tells the same columns; 10,000 rows within the suite's own time. *`found/redaction`:* a name in running text of a PDF is told as followed, one in a column isn't. *`case-evidence`:* each cause of `list_uncovered`; a look of part 1's counts as none; an entry taken out ends the look and a held case; `njgrz556e`'s own.
- **3a.** A cited row waits for its look, whatever its headings, goes with its marks, and is quoted alike; one cited since asks again; an answer so covered has its digest nowhere in the case. A photo marked before counts as unchecked; its `fact` area is covered in one case and shown in another that calls it material. A reader outside sees no quoted words of a document nobody looked through, and what the case would show after; a copy drawn before isn't shown.
- **`material-trait`.** A claim that names Jane Doe on her row passes where her race is covered, is `fact_beside_name` where it can be read, and passes with an owner's reason, which is printed; so for an entry of `people`; it passes with "an applicant". An owner who can't see the list is told nothing of it. A calculation grouped by "Race" waits until a fact has it. A covered name in the document's address is `home_detail_told`. A review copy leaves out the passage that `fact_beside_name` stops. The facts and reasons stand on the page.
- **3b.** A calculation over race alone is made again by the checker from the covered table; one joined by name isn't carried.
- **4.** Told by title, a signer stands so in `actedBy` and their name in none of the case's own words, in the edition or an outsider's copy; the name in a sentence is `person_without_basis`; three with one title are three; a changed choice ends the held case; a private party with nothing cited is refused; two documents by one person so told are one source.

**Read twice,** by somebody who didn't write it: in 2b `covering.ts`, the search for names, `look.ts` and `followed`; in 3a the seal of an answer, `copied.ts`, `cut-rules.ts` and the two copies of a photo; in `material-trait` `covered.ts` and `tellsCovered`; in 3b `calculations.ts`; in 4 `toldAs`, `act-told.ts` and what a review copy gives outside.

## 11. Decided here, for the pull requests' descriptions

1. *In a list every column is covered until a member ticks that it stays.* *Tradeoff:* whoever ticks too few shows readers less than they could see, and the case then says "could help to tell". The other way round, a column that nobody looked at would go out for good.
2. *The program tells of every table, and its guess never decides.* *Tradeoff:* a workbook of many sheets has more to look at, beneath one fold.
3. *What is material is said once for a case,* in the member's words, and each list then says whether it shows it. *Tradeoff:* the program can't check that "race" was said of the right column; the member and the owners see it.
4. *On a calculation the case waits for an answer; on a list it goes covered without one.* A calculation can't be covered.
5. *Only an owner writes why a private person is named beside a fact* (1185, reading 2). *Tradeoff:* a contributor who writes the rest of the entry asks one.
6. *Where no fact can be read in the row, a name beside it is refused no more.* *Tradeoff:* a reader may learn from the case whose row it is, and so whatever else can be read there: that she was denied, and when. That is what the case says of her anyway, on its basis.
7. *A fact on a photo is covered for every case but one that says otherwise.* *Tradeoff:* a second copy of such a photo.
8. *No word in a sentence, a caption or a quotation is refused or warned of.* *Tradeoff:* one that gives somebody's race though it isn't material goes out if no owner sees it.
9. *A gap that tells a name's width is told, with one press to close it,* and not closed unasked. *Tradeoff:* a member may leave it.
10. *A full date of birth tells who somebody is; a year of birth and an age are facts.* *Tradeoff:* an age worked out from a day can't be checked.
11. *One word of a name is told and not covered.* *Tradeoff:* "Ms. Doe" stands until the member adds it.
12. *Each register's file is looked at once for the rows cited, whatever its headings.* *Tradeoff:* a look more for each file, and another where a row is cited later.
13. *A review copy shows no quoted words of a document until somebody looked through it.* *Tradeoff:* a reviewer sees less until then.
14. *The names with "home" stay in the code* (`HomeDetail`, `checkHomeDetails`, `home_details_check`). *Tradeoff:* they say less than they mean; a dozen packages aren't opened for a name.
15. *For part 4:* the title is the owners' own words, held to what the entry cites; whoever took part and isn't in `people` stands by the record's name, and is refused until a basis is given; a private party needs something cited.

Nothing here is asked of Bob: his three rulings settle what is published. The first, the sixth and the eighth are the ones to judge.
