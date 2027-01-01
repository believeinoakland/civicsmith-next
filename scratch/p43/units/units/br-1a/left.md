# br-1a: names changed in found/rule-questions (first commit "contract: ...", pushed to claude/br-1a)
For br-1b (lists as data), each list now needs:
- `settledBy[]`: one field more, `gives: "day" | "by_then"` (a capture, a photograph, a last publication: `by_then`).
- `readings[]`: one field more, `version` (the list's version that was read); an earlier version's reading counts for none.
- `absence.listed` may be `null`: the record is one file, `each` being that file.
- `DayFrom` may be `{ the: "either", of: DayFrom[] }`: each way to count is tried.
- a question kind more: `{ kind: "open", because: "readings" | "form", ways: string[] }`; like a judgment it has no document and no sample; a TextPart of it is `asked`.
- `LIST_MAX.words` 2_000 (characters of any string but a law's text, a printing and a part).
- a turn may name a judgment and an open question, never a day question without a test.
For br-4 (published form, checker):
- `DocumentLaid.copy` is `"A" | "B" | "C" | null` (8399w9 has no D). `dated` holds the copy's day for a `by_then` kind that gives none.
- `Laid.through: ReadThrough | null`, how far a document of one act was read for `elsewhere`.
- `RecordLooked.listed[].begins`, beside `reaches`.
- `standsIn` finds words of `done` and `vote` too.
- `Shown.reads` may be `day_only`; `Shown.against`: the limit or the day it was held against. `Beside.differ` may read `day_only`.
- `NotReadCode` more: `read_in_part`, `only_by_then`, `left_open`.
Found in found/jurisdictions (br-1b's):
- `ruleListFor`: where only ONE list has the words but the citation given is of another place's law, it finds that list, so one city's exceptions and calendar judge another city's rule with the same text. A citation given that isn't the list's should be `none`, or at least the comment should say what happens.
- two lists for two parts of one rule (rule-lists.md, "Which part was missed") have the same words and citation; `ruleListFor` gives one list only. Not needed for a right outcome.

## At the end
- Added after the contract commit: `daysIn`; `Statement.actShownBy` and `Statement.datedBy` in the paper (for 3b).
- `accusingWords` reads the kind `accusing_words` when br-1b has merged; `edge/words` test lists `RuleListFound` of found/jurisdictions as unmet, so br-1b needn't.
- br-1b: `port-ellery-contracts-over-50000` fails `readList` ("£" isn't read by the place's words). Whichever merges second is red until it is mended.
- main's type check of slice/filings is red (family.ts lacks `time`); mended on br-3a, sm-26-b, sm-b6-import.
- Only its writer has read: every commit of claude/br-1a after 683939d7c.

## After the blind check (f3887ab6d)
For br-1b (lists as data; besides `ruleListFor` above, which is yours to mend):
- No type or code changed. New rule "doubtful words" in the contract: samples that say "$45,000 per year", "not yet approved", "be approved" now read `null`. A list that takes "be approved" as an approval names that phrase itself.
- `absence.terms`: a needed term must be one the record itself uses; `once` never for what can be done again; `from` early enough for the first vote.
- A language needs its words in `src/doubts.ts`, else nothing is read.
For 3b and br-4a:
- `RecordLooked.listed[].days`: one entry for each MEETING, so a day with two stands twice and needs two documents held.
- `standsIn` gives wider stretches (with the words that make a hit doubtful): `Laid.elsewhere` must be filled by it as it is, never trimmed.
- A keeper's writing that names a day before the last one looked at is `other_day`: ask the clerk for a letter that names none.

## Third round (names, set before they are built; br-1b, br-3b, br-4a, br-4b)
- `AbsenceFrom.terms`: an element is `{term, calls, needed, most}` as before, or `{term, calls, words: readonly string[]}`: the list's own phrases, always searched, no passage; every item that holds one goes into `RecordLooked.held[].named`; an entry of `RecordLooked.terms` that names it is passed over.
- A silence never rests on one word that a member chose: a list's `terms` need one of `words`, or two that are `needed` (`readList`: `field_invalid`), and those two must be laid as different words (else `term_missing`).
- `NotReadCode` more: `words_unknown` (a sentence the answer would rest on holds words the program doesn't know). `edge/words` needs words for it.
- `QuestionRead.gave[]`: one field more, `sentences: readonly string[]`, those that couldn't be read.
- New `wholeSentences(text, start, end, place)`: a passage laid is widened by it to whole sentences, so nobody can cut away what makes it doubtful; `standsIn` gives whole sentences too.
- `AbsenceFrom.yearly: boolean`: the record's calendar (`listed`) is of one calendar year; `false` where `listed` is `null`. `RecordLooked.listed[].year: WordsRead | null`: the words in which it names its year. With both, it lists from 1 January to 31 December of that year (never past the day it was made), and consecutive years join; else from `begins` to `reaches`, `begins` being the first day it lists.
- `AbsenceFrom.samples[]`: `{term, words, as}`: a sentence of such a record for each term, and what in it the term is. A `done` question, or a `vote` by words, needs a sample that reads "yes". `once` is never true of a `vote`.

**What the names above ask of each** (all built; contract rules "known words", "silence", "what a list's second reader looks for")
- br-3b, br-4a: whatever a member marks goes through `wholeSentences` before it is `Laid.shows` (the keeper's letter and `Laid.day` too); `Laid.elsewhere` is `standsIn` as it is, now whole sentences. `held[].named` takes every item in which a term stands, or one of the list's own `words`. `listed[].year` is a passage of the calendar; `begins` is the first day it lists. A `figure_unsettled`, `day_unsettled`, `words_unknown` or `named_unread` has its `sentences` to show.
- br-4b: compare `listed[].year` and `wholeSentences` with the document's text as `standsIn` is.
- An office is known in a passage only where the question's `asks` or `quotes` name it: a list whose rule speaks of "the Selectboard" says so in `asks`.
**br-1b's two lists held to `readList`** (e71825770). Form, both absences of contracts-over-50000: `yearly` (true, if the clerk's calendar lists a whole year), `samples` with one sentence for `other_party` and for `contract_number` ("Item 7: contract 24-118 with Dray and Sons."). `listed[].year` in whatever is laid. With those, these samples read `null` now:
  - "Item 7: contract with Dray and Sons for the quay, approved, 5 votes to 0." and its "rejected" twin: what a contract is for isn't known words. Drop "for the quay" (reads yes, no), and keep the long one as a `null` sample.
  - "Emergency Order 4: the contract with Dray and Sons for the quay.": likewise. "The order naming Dray and Sons was revoked.", "No emergency order was made for Dray and Sons.": write "The emergency order was revoked." with `revoked` alone in `undoneBy`, or name the whole phrase there; else `null`.
  - "The Supplier is a public body of Marlow County.": end it at "public body".
  - answers-to-complaints: "Complaint 14: closed, not withdrawn.": "Complaint 14: not withdrawn."
  Everything else of both holds.
- The nine silences of rule-lists.md: use `words`.

- Pushed: 015c62479. Read by nobody but its writer: 4c3781c89, 015c62479.

## Fourth reading (de862084d; no name or type changed)
- Read now as not known: see the contract's rules "known words" (two new points) and "silence". br-1b's two lists hold as before: no new fault.
- br-3b, br-4a: `listed[].reaches` now bounds a `yearly` calendar that gives no day of its own, so fill it with the copy's day at the latest. A clerk's letter that says "on 3 March 2026 the council took no vote" is `other_day`: ask for "by 3 March 2026", or no day.
- Read by nobody but its writer: de862084d.
- Also read by nobody but its writer: a8c51cbc7 (a count that denies the words reads `says_both`).

## What can't be read is never told as what isn't there (no name or type changed)
- `standsIn` gives more: every sentence that may answer, read or not, for a vote by its counts too (`Laid.elsewhere` is then filled for it as for the rest; it was empty).
- `daysIn` gives `day: null` for "2 March" and "March 2026" too. br-3b, br-4a: a calendar in which it gives a `null` is laid with `through: "part"`; one with no day at all tells nothing (`record_incomplete`).
- Read by nobody but its writer: ba88262c5.
