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
