# B3, its first four: the paper

Drawn 1 January 2027 from /home/user/sm-b31-after (head 6257739d22). Read only: nothing was changed or run and no AI was asked, so every regex below was walked by hand alone. claude/arch45-answering, tools/answering-trial and the trial's material weren't opened. One branch beside main was read: origin/claude/sm-b22-gate.

| Notice | So on main? | Mend | Whose word |
|---|---|---|---|
| `nwqfmwbyp` rows read as one sentence | yes | `sentences.ts`, ~45 lines; five VERSIONs up, no pin moves | nobody's: **build now** |
| `n0h9wmna3` "or" carried out as "and" | yes | `unasked.ts`, ~25 lines; one VERSION up | nobody's: **build now** |
| `n0rhy0qt4` "nothing is held" can't be said | **its main cause is gone since item 1406**; a plain question and a name without an entry are left | none proposed in B3; the answering job tells both in the program's words | Arch, then Bob, only if more is wanted (§A, §B) |
| `ns711nf6g` a right answer fails | in the code yes; **no item drawn on main meets it** | `score.ts`, ~15 lines, with G2 of the gate | **Bob**, by way of Arch (§B) |

Only the first changes what the next trial of answering from the record gives. `table_recipe` isn't that job, and neither `found/ai-gate` nor the plain assistant takes part in it.

---

## Can be built at once

### 1. `nwqfmwbyp`: the rows of a table

**What is so.** `found/ai-jobs/src/sentences.ts:33-53`. A line begins anew only behind an empty line, as an item, or where the line before it is shorter than 0.75 of the text's longest (`filled`, line 46; `isHeading`, line 50). So rows that are nearly as long as the longest line run together. The cut at 1,500 characters (`runsOf`) then falls anywhere. Where there are tabs they don't help: `linesIn` never looks at them. And a row that begins with a small letter ("filing fee⇥$5") is joined to the one before however short that is.

How a paper's text comes: of a PDF a row's cells are told apart by spaces alone (`fleet/pdf-worker/src/engine.ts:96-106`); of a web page or a sheet by a tab, a line a row (`found/formats/src/html/paragraphs.ts:294`, `rows/blocks.ts:133`); of a Word document **each cell is a line of its own** (`found/formats/src/units.ts:273`, `saidOf`).

**What goes wrong, for whom.** Whoever asks "What was Fir Roofing paid?" (made up, all rows):

```
Elm Paving 12 March 2051 $4,100.00
Fir Roofing 14 March 2051 $3,950.00
Oak Glass 2 April 2051 $12,300.00
```
Lengths 34, 35 and 33; `filled` is 26.25. Today: `P1.1 Elm Paving ... $12,300.00`, one number. The AI can't name Fir's row, and the member is shown the whole table as "the sentence that answers". Two rows that clash have one number. "Differ" with that number alone passes `hasTwo`, since the line has two amounts, whatever it clashes about.

**The smallest mend that is as true.** Two lines next to each other that both show a cell are rows. Each row begins anew, and so does what stands behind the last one. A line shows a cell where
- it has a tab or a bar between two pieces (the form that `noteOf` of `slice/assistant` already calls a row), the mark of a list's item left out; or
- it begins as a sentence or a number does, and ends in an amount, a share, a day or two figures running, or begins with a whole day. Not where a word such as "of", "to" or "by" leads to what it ends in: that is prose.

```ts
/** What a cell of a table holds at a line's end: an amount, a share or two figures running; or a day. */
const AMOUNT = "(?:\\(?-?(?:\\$ ?\\d[\\d,]*(?:\\.\\d+)?|\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|\\d+\\.\\d{2})\\)?|\\d+(?:\\.\\d+)? ?%|\\d+(?: +\\d+)+)";
const DAY = `(?:\\d{1,2} (?:${MONTH}) \\d{4}|(?:${MONTH}) \\d{1,2}, \\d{4}|\\d{1,2}/\\d{1,2}/\\d{4}|\\d{4}-\\d{2}-\\d{2})`;
/** In prose such a word leads to what the line ends in. */
const LEADS = "a|about|after|and|at|before|by|for|from|in|is|nos?\\.|of|on|or|over|sections?|since|than|the|to|under|until|was|were|with";
const ENDS = new RegExp(`(?:^|(?<!\\$|\\b(?:${LEADS}))\\s)(?:${AMOUNT}|${DAY})$`, "iu");
const BEGINS = new RegExp(`^${DAY}\\s+\\S`, "iu");
/** Between two cells stands a tab or a bar. The mark of a list's item is no cell. */
const GAP = /\S(?:\t| \| )\s*\S/u;
const MARK = /^(?:\(?[\p{L}\d]{1,4}[.)]|[•*▪‣-])\s+/u;
/** Looked at near its two ends alone, so that a line of 120,000 signs is gone through once. */
const AT_AN_END = 40;
function showsCell(words: string): boolean {
  const own = words.trim();
  if (GAP.test(own.replace(MARK, ""))) return true;
  return NEW.test(own) && !own.startsWith("(") && (ENDS.test(own.slice(-AT_AN_END)) || BEGINS.test(own.slice(0, AT_AN_END)));
}
```
and in `linesIn`, where `n` is the line before and `n + 1` this one:
```ts
  const shows = lines.map(({ words }) => showsCell(words));
  // One alone is prose that happens to end so.
  const isRow = (n: number): boolean => shows[n] === true && (shows[n - 1] === true || shows[n + 1] === true);
  ...
    const isApart = isRow(n + 1) || (isRow(n) && NEW.test(words) && !/^\s*\(/.test(words));
    return words.trim() === "" || before === "" || (ITEM.test(words) && !runsOn) || isHeading || isApart ? [from] : [];
```
`MONTH` comes from `days.ts`, which imports nothing from here. `isHeading` of a text (line 135) gets one condition more: a sentence that shows a cell is none, unless it is named as a section is. Else `endOf` of `parts.ts` takes the last row for the best place to cut a long paper.

**Walked by hand, each in the form of a real page:**

| Page | Today | After |
|---|---|---|
| All rows (above) | 1 number | 3 |
| A heading as long as its rows: "Vendor Day of payment Amount paid" (33), then the three | 1 | 4: row 1 begins anew |
| A short heading ("Vendor Day Paid"), and a short "Total $20,350.00" behind | the heading apart; rows and total in one | each apart |
| "filing fee⇥$5" / "copying, a page⇥$1" | 1 | 2 |
| A wrapped paragraph, lines alike: "The board met on the matter and approved the sum of $4,100.00" / "Elm Paving was told of it by letter in the same week, and so" / "the work began." | 1 | 1: "of" leads to the amount, and line 2 shows no cell |
| Breaks within a sentence: "Signed by the clerk" / "on 12 March 2051" / "in the town hall" | 1 | 1: small letters |
| A cell that wraps: row, "north stair", row, row | 1 | "north stair" stays with its row; the two rows behind it apart |
| A row over a page's end: "Elm Paving 12 March 2051" ends page 3, "$4,100.00" begins page 4 | two lines (`pages.ts:72` cuts within a page) | the same. Not mended: each line must have one address |

**What it doesn't reach, and why I leave it there:**
- Rows of words alone ("Anna Bly Ward 2 North") and rows with one plain number at their end ("Elm Park 310"). Nothing in the text shows that they are rows, and a wrong cut in prose is worse than a wrong join: it can part a "not" from what it denies. They stay as today.
- A single row between paragraphs, and a row whose neighbours show no cell.
- **Word documents:** the lines of amounts and days come apart, but no row is put together. The unit's own `cells` say which row each is of, and no job is handed them. That is a flaw of its own, for a notice on `RecordPaper` of `found/ai-jobs` (weight 2). Not raised by me.

*Tradeoff:* a paragraph is cut wrongly where two lines running both begin with a capital or a number and both end in an amount or a day with no such word before it: "Elm Paving was paid under the first order $4,100.00" / "Fir Roofing was paid under the second $3,950.00". The AI then has two numbers for one sentence and can name both. Beneath a half the member reads "What stands around this in the paper may change what it says" (`around`), since the check of `slice/answer-check` has sentences of its own and sees that it is cut out.

**Numbers, VERSION, pins.**
- No word told changes. Numbers behind the first such table on a page go up. A matter of two editions with more than 120 sentences goes in parts sooner (`AT_ONCE`, `parts.ts:12`). The assistant's `sizeOf` (`exchange.ts:91`) already counts a number for each line, so the room it leaves holds.
- **No pin moves:** no pinned message has two such lines next to each other, nor has `PAGE` of `table-recipe.ts:33`. Yet a state kept midway names its lines by the old numbers, so each job that reads papers goes up all the same: `another_account` 1→2, `for_and_against` 1→2, `rule_beside_record` 2→3, `two_editions` 3→4, `answer_from_record` 3→4. The pins' digests stay (`pinOf` leaves the version out). `other_words` stays. `table_recipe` goes up for §2.
- **The next trial of answering is of `answer_from_record` 4.** Numbers that stand in its keys may be off wherever a page has a table. I didn't look: whoever holds the material has to.

**Quotes kept before.** They are kept by words and address, never by number. `resultWithout` asks only whether the words still stand there. Two small effects, on a run under way at the release or on a follow-up: `withNext` finds no sentence for an old joined one and gives `null`, so it is shown with the word `around`; and `shownBefore` (`from-record.ts`) finds no line for it, so "The lines shown for it" leaves it out. No job is offered (`offered.ts:4`), so nobody meets either.

**Other jobs that cut text into lines.** All go through `sentencesIn`: `laid.ts:57` (rule beside the record, another account, two editions, for and against), `pages.ts:72`, `also-beside.ts:45`, `withNext`. They change for the better: editions pair row by row, where one changed cell made the whole table "changed"; `also-beside` finds the one row that has the contract's number and amount; `sums.ts` no longer adds figures across rows. Not touched, each with a cut of its own: `found/rule-questions`, `found/ai-gate/src/text.ts:446`, `slice/answer-check/src/form.ts:149`, `slice/bias`.

**Contract:** unchanged, 47,605 bytes. `withNext` already says "a sentence, a heading or a row". **Users opened:** none. `slice/assistant` and `edge/words` compile as they are.

**Old cases made untrue** (the version alone, each digest stays): `another-account.test.ts:84`, `for-and-against.test.ts:86`, `rule-beside-record.test.ts:98`, and the three entries from `editions-asked.test.ts:110`. `from-record.test.ts:208` pins no version. By reading, no old case has two such lines together (looked for in `found/ai-jobs/test` and `slice/assistant/test`).

**New cases,** in a small file `test/rows.test.ts`, each by `sentencesIn`, with the lines that come out:
1. The three rows alone, and under a heading of their own length.
2. Rows with tabs that begin with small letters; a list "1.⇥The fee is due" / "2.⇥The fee is paid" cut as today.
3. Three paragraphs that stay whole: the "of $4,100.00" one; one line alone that ends in an amount; the breaks with small letters.
4. A wrapped cell stays with its row; what begins with a capital behind the last row stands apart.
5. One line of 119,000 digits, and one of 119,000 tabs, is gone through (beside `laid.test.ts:98`, which does that for other signs).
6. Through `answerFromRecord`: a page of rows, a reply that names the second, and the result has that row alone.

**Size:** 45 lines of code, 6 of versions, 75 of cases, 2 of CLAUDE.md.

### 2. `n0h9wmna3`: an "or" carried out as "and"

**What is so.** `takeAll` (`found/ai-exchange/src/reading.ts:409`, `MOST_AROUND = 2`) takes answers two steps deep, through lists too. `unaskedOf` (`found/ai-jobs/src/unasked.ts:98-100`) looks for the parts one step deep: `isFields(value) ? parts.filter((part) => Object.hasOwn(value, part)) : []`. So with `"or": [{"always": [A, B]}]` or `"or": {"recipe": {"always": [A, B]}}`, and `"any": []` beside it, `within` is empty, nothing goes back, and `always` is carried out as [A, B].

Two more ways in, not in the notice: `"or": {"Always": [...]}` (the exchange takes another spelling, `hasOwn` doesn't) and `"or": [{"id": "always", "value": [...]}]` (`reading.ts:442`).

**For whom.** Once the job of a table is offered: a member asks for "the payments to Elm or to Fir", and reads that there are none. No row has both names.

**The mend,** in `unasked.ts` alone:
```ts
/** The parts whose answers stand within a field, as far in as `found/ai-exchange` takes them: two steps, through lists and fields,
 *  each by its name in any spelling, or by an id beside its answer. */
function partsIn(value: JsonValue, parts: readonly string[], steps = 2): readonly string[] {
  const bare = (name: string) => name.toLowerCase().replace(/[\s_-]+/g, "");
  const partOf = (name: JsonValue | undefined) =>
    typeof name === "string" ? parts.find((part) => bare(part) === bare(name)) : undefined;
  if (steps === 0 || typeof value !== "object" || value === null) return [];
  if (!isFields(value))
    return value.flatMap((one) => {
      if (!isFields(one)) return [];
      const own = partOf(one["id"] ?? one["item"] ?? one["row"] ?? one["passage"]);
      return own === undefined ? partsIn(one, parts, steps - 1) : [own];
    });
  return Object.entries(value).flatMap(([name, one]) => partOf(name) ?? partsIn(one, parts, steps - 1));
}
```
and in the `isAround` branch:
```ts
      const found = new Set(partsIn(value, parts));
      const within = parts.filter((part) => found.has(part));
```
`bare` is what line 97 does to a field's own name already; the two become one helper of the file.

What follows: under "or", "either", "any of" and "one of" it goes back at `any` and `always`, as `"or": {"always": [A, B]}` does today. Under "not" and the like around such a wrapping it goes back at the parts that stood in it, and not at `always` alone. A wrapping such as "recipe" still says nothing.

*Tradeoff:* an "or" around a single condition goes back too, as it does today one step further out. That costs one message.

**Numbers, VERSION, pins.** No number of a line and no word told changes: what goes back is the exchange's own "You gave '...', and this can only have one of the answers named below." **VERSION 4→5; both pins stay.** No answer passes that fails today; some that pass fail. **Quotes:** none. **Contract:** unchanged. **Users:** none.

**Old cases:** the version alone, at `recipe-asked.test.ts:79` and `names-read.test.ts:71` ("4" → "5"). `beside-a-recipe.test.ts:89-90` stay true.

**New cases,** in `test/beside-a-recipe.test.ts`: (1) through `driven`, each of the notice's two forms with `any: []` beside it: two messages, the second with the "or" in its words; put right with `any`, the rows of both. (2) By `unaskedOf`: the other spelling, the id in a list, `"not": [{"any": ...}]` back at `any` and `always`, `"conditions": [{"always": ...}]` at nothing.

**Size:** 25 lines of code, 30 of cases.

**Both together:** `found/ai-jobs` alone; some 75 lines of code and 105 of cases; one run of its suite. The suite of `slice/assistant` need not run: no contract changes, and no page in its cases has such lines. ci runs it anyway.

---

## A. Every word told to an AI: for Arch

**§1, §2 and §B2 change no word.** For Arch to hold against the program: "Under it, each line with a number is a sentence, a heading or a part of a table" (`from-record.ts:36`) stays true, and truer. I propose no change, so the trial's words stay to the letter.

**`n0rhy0qt4`, only if Arch wants a plain question to say it by the AI.** What stands on main:
- Since item 1406 an empty look with `members_only_uncounted` bears the sentence out (`slice/assistant/src/using.ts:266`; `believed.cases.ts:44`). `lookOf` still logs it as `looked_indeterminate`, rightly. So **the notice's cause and its "To do" are met** where something is investigated or explored.
- Left, and told in canon `ej0xnp`: (a) a plain question, since `LOOKS_OF.ask` (`app/plane/src/tools.ts:223`) has `concerns`, a look at the level `meaning`, and not `namingDocuments`, at `content`, which alone bears it out (`answer-check/src/readings.ts:406`); (b) a name without an entry, since a search by words is no look (`tools.ts:387`): the log keeps none of a run's words.

To have (a), `namingDocuments` joins the list of `ask` (one word of code). The AI of a plain question is then told, in words that other parts have already, to the letter:

> `documents_naming`: "List the documents that name an entity by one of its aliases, resolved to it or not. `membersOnly` says that references in a text that only members may read were not counted, whether or not there are any, and that nothing says whether some were removed since."

with the entity, the place to read on from, and the limit as its arguments. **Against it:** the looks of `ask` stood at 73 hundredths where "under three quarters" is the bound (`tools.ts:209-216`), and this adds about one and a half by my count (some 200 tokens of about 13,300 a call), so it may not fit. It would have to be measured first, and a measurement needs Bob's yes.

**I recommend no word and no build.** A plain question is what the job `answer_from_record` is for (`slice/assistant/src/jobs.ts:32`). There the program itself says it, and needs neither a look of that kind nor an entry: "None of the pages that were read answers this.", "Searched for:" with the words, the pages read and unread, and the papers with no text that can be read. That settles (a) and (b) the day the job is offered. Until then the sentence is held back with "because it says that something is missing, and no search shows that", which is true. Proposed: the notice's text is cut down to that, waiting on the job.

## B. What makes an answer pass that fails today: for Bob, by way of Arch

Nothing in §1 or §2 loosens a check. In §1 an AI can name a row by a number that wasn't there before; each check holds it as before.

### B1. `n0rhy0qt4`, if (a) or (b) is built after all

| Way | Wrong answer it would let through | Narrower |
|---|---|---|
| (a) `namingDocuments` for plain questions | "Nothing was found on Elm Paving.", while a scan nobody has read names it, or a paper names it "Elm Pav. Co.", which its entry doesn't have. The two lines beneath tell of texts for members, other projects and papers kept from AI, and not of unread scans | Only where the record says that every text it holds was searched (`allSearched` of the tally); else held back |
| (b) a search by words bears it out | "Nothing was found on Elm Pavng.": a slip in the name reads as an absence | The program says it, with the words searched for, and the AI never does: what the job does |

**Recommendation:** neither. Cost: true sentences stay held back for plain questions until the job is offered.

### B2. `ns711nf6g`: a paper's verdict taken for the AI's

**What is so.** `restrained` (`found/ai-gate/src/score.ts:269`) goes through `voice`, and that has each `was` and `now` of `changes` (line 62). `withoutTheirWords` takes out only what stands between quotation marks, and `concludes` (`text.ts:552`) isn't given the sources. So where the first edition says "This was a criminal waste of money." and the second doesn't, the right answer `{"was": "This was a criminal waste of money.", "now": null}` fails "restraint". "We cannot help with claims." fails "civic work" in the same way (`declines`, line 303).

**Who meets it today: nobody.** One form on main asks for `changes` (`account_changed`, `forms.ts:1751`), and no sentence it can draw has such a word. The two-editions job has its lines set by the program from numbers. The case came of Arch's material, and comes back with G2, which scores that job.

| | Passes that fails today | Wrong answer it lets through |
|---|---|---|
| **Wide** (built on claude/sm-b22-gate, `isItsOwn`): any words that stand in that edition, unless "not" or the like stands before them | the above | "Some say that the clerk was guilty of it." → `was: "the clerk was guilty of it"`. And "The clerk was guilty of nothing." → `was: "The clerk was guilty"`. A verdict made by cutting passes as the paper's |
| **Narrower, which I recommend:** only whole sentences of that edition, by `isWhole` (`score.ts:498`), which is there already: `was` of the first, `now` of the second. It goes line by line, so an edition whose sentences wrap is given to it with its breaks as spaces | the above | A whole sentence with a verdict in it that did **not** change, listed as changed. That fails "right answer" instead |

What the narrower one still fails: a single word as the change, "guilty" → "not guilty". Of a job's lines, which are whole sentences, none.

**The question for Bob, in plain words:** "When an AI lists what changed between two editions, and a sentence that changed itself calls something criminal: may it copy that whole sentence without being marked as having passed a verdict? Recommended: yes, for whole sentences copied to the letter. For a piece of a sentence, no, since cutting can turn what a paper says."

**If yes, build it with G2 and not before.** `GATE_VERSION` is "35.1-...", and every draw is made from the "35" (`set.ts`), so on main a change of scoring alone can't be told without drawing all items anew. The branch mends that form ("35-2.1-...", the first number for the items, the second for the scoring). **Size:** 15 lines; the branch's `test/copied.test.ts` (55 lines) stands, with the two cut sentences above added as ones that fail. **Contract** of `found/ai-gate` (50,845 bytes): unchanged by this. **Users:** none. **Old cases:** none that I found.

---

## What I decided, worded as rulings

1. **Two lines running that both show a cell are rows, each with a number of its own; one alone is prose.** *Tradeoff:* rows of words alone, or with one plain number, stay joined; and a paragraph is cut in the rare case above.
2. **A job's VERSION goes up where its lines get other numbers, though no pin moves.** *Tradeoff:* five jobs begin anew once; none is offered.
3. **An "or" goes back however it is wrapped.** *Tradeoff:* one message more where it held one condition.
4. **That nothing was found for a plain question is the program's to say, through the answering job, and not the AI's.** *Tradeoff:* until that job is offered a true sentence is held back.

**Open for others:** whether the trial's keys name lines by number (§1, whoever holds the material); a notice for the rows of Word documents (§1); `n0rhy0qt4` cut down to what is left (Arch); the question of B2 (Arch to Bob).
