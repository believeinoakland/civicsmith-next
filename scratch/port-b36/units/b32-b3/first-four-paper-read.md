# The paper on B3's first four, read blind

1 January 2027, on main d9ccbf56e. Read only: no test was run, no AI asked, and every regex here and in the paper was walked by hand alone, never run. My list of page forms and of wrapped "or"s was made before the paper was opened. Where this page and the paper differ, this one governs; what it doesn't name stands as the paper has it. Lines are those of main.

**READY TO BUILD: §1 and §2, both in `found/ai-jobs`, with the code below in place of the paper's.** Nothing for §3 or §4.

## Findings that change the build

### F1. Ordinary contract prose is cut, and a condition parted from what it denies. Weight 3 (must)
The paper's `BEGINS` takes any line that begins with a whole day, and nothing looks at how the line before ends. Two wrapped lines running often begin so in a contract:
```
The term of this Agreement shall begin on
July 1, 2051 and shall not be extended beyond
June 30, 2052 unless the Council approves it.
```
Today that is one sentence. By the paper's code lines 2 and 3 both "show a cell", so it becomes three, and "shall not be extended beyond" stands without its day and its "unless". Same cause at a line's end, where the list `LEADS` can't be complete ("on Monday, June 30, 2051", "the budgeted $4,100.00", "Chapter 12.28").
**Change, three guards, all in the code below:**
1. What follows a day at a line's beginning must not begin with a small letter.
2. Without a tab or a bar, a line with a word that states, denies or limits (`STATES`) shows no cell.
3. Nothing is cut behind a line that ends in a comma or in a word that leads on (`goesOn`).

The paper's own tradeoff ("Elm Paving was paid under the first order $4,100.00" / "Fir Roofing was paid ...") is then no longer cut. Cost: a row such as "Fee if requested $5.00" stays joined, as today.

### F2. Numbered paragraphs of a plain text are taken for rows. Weight 3 (must)
The paper's `MARK` knows "1." and "(a)" and not "1.1", "(a)(1)", "12.28.030", "Section 1" or the bullet of Word's Symbol font. With a tab behind it each counts as a cell:
```
1.1⇥The fee is due when the work is done.
1.2⇥The City shall not pay for any part of it to
Elm Paving before the Council approves the work.
```
By the paper's code line 3 is cut off as "what stands behind the last row". Today lines 2 and 3 are one sentence. Mend: the wider `MARK` below, and guard 3. (`noteOf`, `slice/assistant/src/papers-own.ts:29`, has the narrow mark too. It only chooses a word there, so leave it.)

### F3. `LEADS` with the flag "i", and where the lookbehind stands. Weight 2
- With "i", the small word "a" blocks "Class A 12 March 2051" and "Exhibit A $4,100.00", which are rows. Leading words are looked for in small letters alone.
- "of 12 000 000": blocked at "12", the paper's regex begins again at "000 000" and shows a cell. Below, the place found is the leftmost one, and the word before that one place is looked at.
- Never write `\p{Ll}` under the flags "iu": it then takes capitals too. So none of these has "i" (nor `\b` beside a letter: "Peña" would end in the word "a"), and a month in capitals is named beside the other form.

### F4. `isHeading` can't be mended as the paper words it. Weight 2 (must)
"A sentence that shows a cell is none" would take true headings out: "Regular Meeting March 12, 2051", "Fiscal Year 2050 2051". And its argument `line` has gone through `inLine`, so its tabs are spaces already and no tab is ever seen. Needed is whether the sentence's line is a **row**, with a neighbor that shows a cell too, read from `text`: `isRowAt` below. A table's own heading line stays a heading, which is the best place to cut.

### F5. `partsIn` doesn't go as `takeAll` goes. Weight 2 (must)
- The id: `takeAll` (`reading.ts:432`) takes the first of `id`, `item`, `row`, `passage` that **names an element**. The paper takes the first that is there. So `"or": [{"id": "1", "item": "always", "value": [A, B]}]` is carried out as "and" and still says nothing.
- The spelling: `bare` of `reading.ts:67` also drops dots, quotes, brackets and stars. "always.", "(always)" and "can’t" are taken there, and the paper's `bare` misses them.
- The steps are counted rightly (walked for object in object, list, list in object and object in list). Lists directly within lists are passed over in both. An id that names no part is gone into, one step on, in both. Where "or" stands within another field it may look one step too far: at most one message more, never one less.
- **Don't make one helper of it and line 97.** `isOfPart` compares with the part's raw name, so that "can't_note" would stop being a remark. Line 97 stays.

### F6. Two more ways an "or" passes unseen. Weight 1 to 2, a line each, in the same landing
- `[{"id": "or", "always": [A, B]}]`, or a wrapping with `"title": "or"` beside its answers: `ASIDE` (line 34) drops the field in silence. A text that is such a name alone is no aside.
- "or_conditions", "any_of_groups", "not_conditions": `ENOUGH` and `TURNS` know the bare word alone. A field of any other name, as "match_one", is still taken for a mere wrapping. That is by design, since code can't tell.

Seen and already right: `"operator": "or"` beside the answers goes back; `"or": [{"always": [A]}, {"always": [B]}]` goes back, and is unclear besides; an "or" within `always` or within a condition is refused by that part's own reader; an "or" inside "conditions" is visited by itself.

### F7. CLAUDE.md of `found/ai-jobs`, line 31, says otherwise than the paper's VERSIONs. Weight 1
It says that a change of `sentences.ts` raises the version "of every job whose pin moves". No pin moves here. Put: "raises the version of every job whose pin moves, or whose papers may get other line numbers by it".

### F8. Time over long lines: fine
Every pattern is anchored, or is looked at in 40 signs, or goes through the line once. `GAP` on 119,000 tabs between two letters is one run. The paper's `MARK` was safe too; the wider one has only bounded repeats but for white space.

## The final code

### `src/sentences.ts` (import `MONTH` from `./days.ts`, which imports nothing of ours)
```ts
/** What a cell of a table holds at a line's end: an amount, a share or two figures running; or a day. */
const AMOUNT =
  "\\(?-?(?:\\$ ?\\d[\\d,]*(?:\\.\\d+)?|\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|\\d+\\.\\d{2})\\)?|\\d+(?:\\.\\d+)? ?%|\\d+(?: +\\d+)+";
const IN_WORDS = `(?:${MONTH}|${MONTH.toUpperCase()})`;
const DAY = `(?:\\d{1,2} ${IN_WORDS} \\d{4}|${IN_WORDS} \\d{1,2}, \\d{4}|\\d{1,2}/\\d{1,2}/\\d{4}|\\d{4}-\\d{2}-\\d{2})`;
const ENDS = new RegExp(`(?:^|\\s)(?:${AMOUNT}|${DAY})$`, "u");
/** A day, and behind it what begins as a cell does: with a small letter prose goes on. */
const BEGINS = new RegExp(`^${DAY}\\s+[^\\p{Ll}\\s]`, "u");
/** Such a word leads on to what stands behind it, on the same line or the next. */
const LEADS =
  /(?:(?<![\p{L}\p{N}])(?:a|about|after|and|approximately|at|before|between|by|dated|effective|for|from|in|is|least|most|nor|of|on|or|over|per|since|than|the|through|to|under|until|was|were|with|within|[Ss]ections?|[Ss]ecs?\.|[Cc]hapters?|[Aa]rticles?|[Rr]ules?|[Cc]odes?|[Oo]rdinances?|[Nn]os?\.)|§)$/u;
/** A word that states, denies or limits: a line that has one is prose, unless a tab or a bar shows its cells. */
const STATES =
  /(?<![\p{L}\p{N}])(?:shall|must|may|will|would|can|cannot|[Nn]ot|no|never|[Nn]either|nor|[Uu]nless|[Ii]f|[Ee]xcept|[Pp]rovided|only|is|are|was|were|be|been|has|have|had|that|which|who|\p{L}{2,6}n['’]t)(?![\p{L}\p{N}])/u;
/** Between two cells stands a tab or a bar. The mark of an item or a section is no cell. */
const GAP = /\S(?:\t| \| )\s*\S/u;
const MARK =
  /^(?:(?:§{1,2}|(?:[Ss]ection|SECTION|[Ss]ec\.|[Aa]rticle|ARTICLE)\s)\s*\S{1,12}|[^\s\p{L}\p{N}]{1,2}|[([]?[\p{L}\d]{1,4}[.)\]]\S{0,8})\s+/u;
/** A line is looked at near its ends alone, where it may be very long. */
const AT_AN_END = 40;
function showsCell(words: string): boolean {
  const own = words.trim();
  if (GAP.test(own.replace(MARK, ""))) return true;
  if (!NEW.test(own) || own.startsWith("(") || STATES.test(own)) return false;
  if (BEGINS.test(own.slice(0, AT_AN_END))) return true;
  const cut = Math.max(0, own.length - AT_AN_END);
  const end = own.slice(cut).search(ENDS);
  return end >= 0 && !LEADS.test(own.slice(0, cut + end).trimEnd());
}
```
`STATES` has "may" in small letters alone, so the month May shows a row. `NEW` stands above these.

In `linesIn`, before the `return`, and in its `flatMap` (`n` is the line before, `n + 1` this one):
```ts
  const shows = lines.map(({ words }) => showsCell(words));
  /** One alone is prose that happens to end so. */
  const isRow = (n: number): boolean => shows[n] === true && (shows[n - 1] === true || shows[n + 1] === true);
  // ... within, beside `runsOn` and `isHeading`:
    const goesOn = before.endsWith(",") || LEADS.test(before);
    const isApart = !goesOn && (isRow(n + 1) || (isRow(n) && NEW.test(words) && !/^\s*\(/.test(words)));
    return words.trim() === "" || before === "" || (ITEM.test(words) && !runsOn) || isHeading || isApart ? [from] : [];
```
For `isHeading` (the exported one, line 135):
```ts
/** The line that a place of a text stands in. */
function lineAt(text: string, at: number): string {
  const end = text.indexOf("\n", at);
  return text.slice(text.lastIndexOf("\n", at - 1) + 1, end < 0 ? text.length : end);
}
/** Whether the line in which a sentence begins is a row of a table: it shows a cell, and so does one next to it. */
function isRowAt(text: string, at: number): boolean {
  const [from, to] = [text.lastIndexOf("\n", at - 1) + 1, text.indexOf("\n", at)];
  const shows = (place: number): boolean => showsCell(lineAt(text, place));
  return shows(at) && ((from > 0 && shows(from - 1)) || (to >= 0 && shows(to + 1)));
}
// and the last line of isHeading:
  return (
    NAMED_HEADING.test(line) ||
    (line.length <= 80 && /^["'“‘([]*[\p{Lu}\p{N}]/u.test(line) && !/[.!?:;,]$/.test(line) && !isRowAt(text, from))
  );
```

### `src/unasked.ts`
```ts
/** Names by which a field turns round the answers that stand within it. */
const TURNS =
  /^(?:not|neither|nor|exclude|excluding|excluded|except|unless|without)(?:conditions?|filters?|groups?)?$/;
/** Names by which one of the conditions within it is enough, where those of "always" must all hold. */
const ENOUGH = /^(?:or|either|anyof|oneof)(?:conditions?|filters?|groups?)?$/;

/** A name as `found/ai-exchange` compares it: without case, spaces, marks or brackets. */
const bare = (name: string): string => name.toLowerCase().replace(/[\s_\-."'`‘’[\]()*]+/g, "");
/** The parts whose answers stand within a field, as far in as `found/ai-exchange` takes them: two steps, through lists and fields,
 *  each by its name in any spelling, or by an id beside its answer. */
function partsIn(value: JsonValue, parts: readonly string[], steps = 2): readonly string[] {
  if (steps === 0 || typeof value !== "object" || value === null) return [];
  const partOf = (name: JsonValue | undefined): string | undefined =>
    typeof name === "string" ? parts.find((part) => bare(part) === bare(name)) : undefined;
  if (isFields(value))
    return Object.entries(value).flatMap(([name, one]) => partOf(name) ?? partsIn(one, parts, steps - 1));
  return value.flatMap((one) => {
    if (!isFields(one)) return [];
    const own = ["id", "item", "row", "passage"].map((key) => partOf(one[key])).find((part) => part !== undefined);
    return own ?? partsIn(one, parts, steps - 1);
  });
}
```
In the `isAround` branch, in place of its first line:
```ts
      const found = new Set(partsIn(value, parts));
      const within = parts.filter((part) => found.has(part));
```
For F6, between `if (typeof value === "string" && parts.some(isOfPart)) return [];` and the line with `isNothing(value)`:
```ts
    // "or" and "not" as the whole of a text say how the conditions beside them are meant, whatever the field is called.
    const says = typeof value === "string" ? bare(value) : "";
    if (ENOUGH.test(says)) return back("any");
    if (TURNS.test(says)) return back("always");
```
`MEANS` has "or", "not" and the like for a field with no answers in it, and stays. If the type of `value` after `isFields` isn't narrowed to a list, export `isList` of `conditions.ts` and use it; no cast.

## VERSIONs and pins: agreed, as the paper has them
| Job | From, to | Why |
|---|---|---|
| `answer_from_record` (`from-record.ts:30`) | 3 → **4** | numbers of lines (Arch's yes) |
| `two_editions` (`two-editions.ts:26`) | 3 → 4 | numbers, and where parts are cut |
| `rule_beside_record` (`:24`) | 2 → 3 | numbers |
| `another_account` (`:35`), `for_and_against` (`:45`) | 1 → 2 each | numbers |
| `table_recipe` (`:30`) | 4 → 5 | what goes back (`unasked`) |
| `other_words` (`:15`) | stays 1 | cuts no text |

All users of `sentencesIn` were looked at: `laid.ts:57`, `pages.ts:72`, `also-beside.ts:45`, `withNext`, and `table-recipe.ts:49`, which cuts its own fixed `PAGE`; no two lines of that show a cell. **Every pin stays,** read against each pinned message. `EXCHANGE_VERSION` stays.

## Old cases
Untrue by the version alone, each digest stays: `another-account.test.ts:84`, `for-and-against.test.ts:86`, `rule-beside-record.test.ts:98`, `editions-asked.test.ts:110-112`, `recipe-asked.test.ts:79`, `names-read.test.ts:71`. `from-record.test.ts:208` pins no version. `slice/assistant/test/workers/exchange.cases.ts:126` takes any version, and `app/plane` names none. No old case of the three packages has two lines running that show a cell: the papers in `from-record` and `also-beside` stand with empty lines between. `laid.test.ts` (signs repeated) and `with-next.test.ts` hold. All of `beside-a-recipe.test.ts` holds: no value there is "or" or "not" alone.

## New cases: the paper's, and these
In `test/rows.test.ts`, by `sentencesIn`:
- The contract of F1: **one** sentence. No stop has white space behind it; the lines have 41, 45 and 45 signs, `filled` is 33.75.
- The numbered text of F2: **two**, "1.1 The fee is due when the work is done." and the whole rest. The first ends at its stop. Line 2 has 48 signs and `filled` is 36, so line 3 is no heading.
- "Exhibit A $4,100.00" / "Exhibit B $3,950.00": two.
- `isHeading`: "Regular Meeting March 12, 2051", an empty line, "The board met.": the first is one (without the empty line the two are one sentence, as today); the second of three rows is none.

In `beside-a-recipe.test.ts`, by `unaskedOf` with `isAround` true: `"or": [{"id": "1", "item": "always", "value": [..]}]` and `"or": {"Always": [..]}` at `any`, `always`; `"or_conditions": {"always": [..]}` the same. With it false: `"id": "or"` at `any`, `always`.

**To run, once, at the joint:** the suite of `found/ai-jobs`. The writer runs its types and `test/rows.test.ts` first.

## What is smaller and as true?
Looking for a tab or a bar alone (some 12 lines) can't cut prose at all, but leaves every PDF table as it is, where cells stand with one space between (`fleet/pdf-worker/src/engine.ts:96-106`). That is the notice's own case. So the longer form is right, with the guards. Runs of three spaces as a gap: not taken, since filled typewriter lines have them in prose too.

Two limits that the paper doesn't name, both as today: a table in which **every** row wraps has no two rows next to each other, so it stays joined; and amounts such as "$1.2 million" show no cell.

## `n0rhy0qt4`: is its main cause mended since item 1406?
**Yes.** Path by path:
| Path | File and line | Now |
|---|---|---|
| The look is made | `app/plane/src/tools.ts:401-418` | an empty, whole look with `membersOnly` is kept as `looked_indeterminate` with the condition `members_only_uncounted` |
| It bears the sentence out | `slice/assistant/src/using.ts:266-272` | that condition counts as empty; any other indeterminate look as nothing |
| The sentence is let stand | `slice/answer-check/src/readings.ts:406` | for a look at the level `content`, of the one it was for |
| Held by a case | `slice/assistant/test/workers/believed.cases.ts:44` | yes |
| A plain question | `tools.ts:223` | not mended: only `concerns` (`meaning`), no look at `content` |

**Does the answering job tell the rest? Yes for three, and no for one:**
| What | Where | Told |
|---|---|---|
| Pages were read, none answers | `exchange.ts` `resultOf`; `ui/ai/src/searched.ts:181-187`; `edge/words` `codes/slice-answer-check.ts:35` | "None of the pages that were read answers this." |
| What was searched for | `exchange.ts` `lookedThrough`; `searched.ts:203-204` | the words, an AI's own apart, and those not searched for (`:148`) |
| What wasn't read | `searched.ts:133-149` | pages found and not read, a search cut, text beside. Papers without text are **counted** only where everything was read whole (`withoutText`); after a search by words it says instead that not all text could be searched, or that this can't be told |
| **No page was found at all** | `from-record.ts:413` makes no job; `exchange.ts` `prepares` and `looksFurther` then take `answers: null` | **"How far this answers what you asked wasn't settled."**, with "Pages read: 0" |

The last is the notice's own way: a name that no document has. Nothing untrue is said, yet the member isn't told plainly that no page was found. **Weight 2. Not for this landing:** it is a sentence for members in `ui/ai` and `edge/words`, chosen where `read.pages` is 0 and nothing stands. It changes no word told to an AI and no check. Until the job is offered (`offered.ts:4` is empty) nobody meets it. So cut the notice down to the plain question and to this, both waiting on the job; the paper's "that settles (a) and (b)" is overruled as far as this goes.

## `ns711nf6g`: does anybody meet it today?
**Nobody.** One form on main asks for `changes` (`forms.ts:1770`, `changing`). Its three sentences that go ("had not replied to our letter", "No notice that moved the day had been found", "was to take the matter up again") have no verdict and no refusal, nor have its amounts and days. Arch #46 has decided in the notice that it waits for the gate, in the narrower form. Nothing to build.

## The paper's rulings
1. **Two lines running that both show a cell are rows; one alone is prose.** Agreed, with the three guards of F1 and the marks of F2. Its tradeoff is to be worded anew: a paragraph is cut wrongly only where two lines running begin with a capital or a number, end in an amount or a day, and neither has a word that states, denies or limits.
2. **A job's VERSION goes up where its lines get other numbers, though no pin moves.** Agreed, with the line of CLAUDE.md (F7).
3. **An "or" goes back however it is wrapped.** Agreed, with F5 and F6. To be worded "however it is wrapped, under a name that says so": an unknown name stays a wrapping.
4. **That nothing was found for a plain question is the program's to say, through the answering job.** Agreed. Overruled only in that the job says all of it already: with no page found it doesn't.
5. "`bare` and line 97 become one helper": overruled (F5).
6. "`isHeading`: a sentence that shows a cell is none": overruled (F4).
7. The suite of `slice/assistant` isn't run for this: agreed. No contract changes, and no page in its cases has such lines.

**Nothing here loosens a check, and no word told to an AI changes.** Still open, for others: whether the trial's keys name lines by number (whoever holds the material); a notice on the rows of Word documents, whose cells are a line each (weight 2, agreed with the paper, not raised by me); `n0rhy0qt4` cut down as above (Arch).
