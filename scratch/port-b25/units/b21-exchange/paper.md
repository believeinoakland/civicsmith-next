# `found/ai-exchange` (18vwa4) and `found/ai-jobs` (0cznyk), and how their three users take them up
Read: 9mfang and its nine entries, items 1307 to 1332, both design pages, the trial's code, and its stored messages (190 exchanges; copies in `j/`). The words an AI is told, whole: `words.md` beside this page. Nothing that serves a member reaches either package before unit 9.
## 1. Contract of `found/ai-exchange` (about 200 lines). No dependency
```ts
export type JsonValue;                       // as in found/ai-gate
export const EXCHANGE_VERSION: string;       // "1"; new with any change of the state's form, a code, its order, a word told, or the reading
export type CodeName = "says_it_directly" | "read_as_meant" | "no_check" | "not_settled" | "held"                 // no flaw
  | "held_against_proof" | "unclear" | "not_offered" | "left_out" | "contradicts_itself" | "source_unknown" | "figure_not_read"; // flaws, the worst last
export const CODES: { readonly [C in CodeName]: number };   // the order; what an AI is told for a flaw stands in src/words.ts
export const isFlaw: (code: CodeName) => boolean;
export type FormRepair = "words_around" | "json_mended" | "unwrapped" | "list_as_object" | "field_dropped" | "empty_read" | "one_as_list" | "list_as_one"
  | "spelling" | "paper_put_before" | "mark_taken_off" | "idle_part_dropped" | "put_in_its_place" | "kept_as_it_stood";
export type SourceRepair = "count_of_its_days" | "words_that_differ" | "filled_from_source" | "label_from_source";
export type Repair = FormRepair | SourceRepair;
export type Shape = { is: "choice"; of: string[]; also?: { [said]: string }; orNone?: true } | { is: "sentences"; known: (at) => boolean; of?: string }
  | { is: "text"; orNone?: true } | { is: "parts"; parts: { [name]: Shape } };            // all readonly
export type Element = { id: string; words: string; form: string; shape: Shape };          // what holds only together is one element
export type Values = ReadonlyMap<string, JsonValue>;
export type Finding = { code: CodeName; words?: string; at?: string[]; other?: string; ways?: [string, string]; says?: string; parts?: string[]; isFirm?: true };
export type Way = "told" | "narrow" | "afresh";
export type Later = { purpose: "open_again" | "both_again" | "result";
  asks: (standing: Values) => { told: string; said: string; elements: Element[] } | null; takes: (standing: Values, given: Values) => string[][] };
export type Job = { name: string; version: string; digest: (text: string) => string; told: string; elements: Element[];
  asks: (again: { ids: string[]; way: Way; best: Values } | null) => string | null;       // null: this way would show what "told" shows
  cite: (at: string) => string | null; mend: (id, value) => { value: JsonValue; repairs: Repair[] };
  check: (values: Values) => ReadonlyMap<string, Finding[]>; later: Later | null };
export const formOf: (elements: readonly Element[], way: Way | "first") => string;        // for a Later's own message
export const inLine: (text: string) => string;  export const standsIn: (sentence: string, words: string) => boolean;
export type Ended = "met" | "not_settled" | "held" | "most_tries" | "no_better" | "nothing_new_to_ask";
export type State = { made: string; mark: string; try: number; waits: { purpose; way: Way | null; asked: string[] } | null;
  versions: { [id]: { try: number; value: JsonValue; repairs: Repair[]; read: Finding[]; open: string | null }[] }; chosen: { [id]: number };
  held: { id; value: string; fault: string; at: string[]; isRefuted: boolean }[];
  rounds: { purpose; way; asked: string[]; better: string[]; repairs: Repair[]; codes: { [id]: CodeName[] } }[]; tried: Ended | null; ended: Ended | null };
export type Message = { id: string; purpose: "first" | "again" | Later["purpose"]; told: string; said: string };
export const begin: (job: Job) => State;                                   // with no element: ended "met" at once, and nobody is asked
export const takenUp: (job: Job, stored: JsonValue) => State | null;       // null: begin anew (below)
export const next: (job: Job, state: State) => Message | null;             // the one message that waits; the same each time it is asked for
export const take: (job: Job, state: State, message: string, reply: string) => State;   // another id than the one that waits changes nothing
export type Outcome = { made: string; ended: Ended | null; tries: number; lacking: string[];
  elements: { id: string; value: JsonValue; open: string | null; findings: Omit<Finding, "says">[] }[];
  putRight: { form: { [R in FormRepair]?: number }; source: { [R in SourceRepair]?: number } } };
export const outcomeOf: (job: Job, state: State) => Outcome | null;        // null before the first reply; `ended` null where the driver was cut short
export type Counts = { made: string; job: string; ended: Ended | null; tries: number; codes: { [C in CodeName]?: number };
  repairs: { [R in Repair]?: number }; rounds: { purpose; way; asked: number; better: number }[] };
export const countsOf: (job: Job, state: State) => Counts;                 // no word, no id: all that stays of a member's run (hrs4jx)
```
- **The six and the three** are constants in `src/rounds.ts` (1329.5). A question after the end (`later`) is one of the six; the trial let it be a seventh.
- **State:** `made` is `<exchange>/<job>@<version>`; `mark` is the caller's digest of all that the job's first message says. It holds no message and no word of a document, only answers, codes and numbers of sentences; `next` makes the message anew.
- **A state of an older release** has another `made`; documents, rules or a question that changed give another `mark`. Both read `null`: the driver begins anew. Nothing is migrated, and a part of an old exchange is never joined to a new one.
- **Nothing twice, with no message kept:** "told" and "narrow" go out once for the same elements since an answer or a hold last changed, "afresh" once for the same elements at all; worked out from `rounds`.
- **`putRight` counts what stands:** the chosen versions' repairs and those of the replies they came in. `form` not empty: right after the program put the form right. `source`: the program corrected the answer itself. The gate can count `form` as a fault or not (qgtb4y7hc), and no contract changes.
## 2. Contract of `found/ai-jobs` (about 260 lines). Uses `found/ai-exchange`, `found/calc`
```ts
export const JOBS_VERSION: string;           // "1"; new with any change of a layout, a word, a form or a check
export type JobName = "rule_beside_record" | "another_account" | "two_editions" | "table_recipe" | "for_and_against";
export type RulesTold = { work: string; short: string };   // handed in whole; `short` is for the question on a table's result alone
export type Handed = { rules: RulesTold; digest: (text: string) => string };
export type Document = { id: string; title: string; text: string };
export type Quote = { document: string; from: number; text: string };      // cut by the program out of the document's text, at that place
export type AiWords = { readonly byAi: string };           // an AI's own words: judged by slice/answer-check before anybody sees them
export type Fault = { code: CodeName; words: AiWords | null; ways: [string, string] | null; other: string | null; quotes: Quote[] };
export type JobTooLarge = { ok: false; code: "job_too_large"; what: "documents" | "points" | "rows" | "columns" | "sentences" | "counts" | "text"; most: number };
export type Made<R> = { ok: true; job: Job; resultOf: (outcome: Outcome) => R } | JobTooLarge;
type Part = { faults: Fault[]; open: AiWords | null };
ruleBesideRecord(h, { rule: Document[]; record: Document[]; points: { id: string; words: string }[]; countDays: (from, to, kind: "calendar" | "business") => number | null })
  : Made<{ points: ({ point: string; label: "aligns" | "diverges" | "open" | null; rule: Quote[]; record: Quote[]; count: { from; to; days; kind } | null } & Part)[] }>
anotherAccount(h, { claim: string; rests: string[]; read: Document[] })      // read: what the AI opened whole; rests: ids among them
  : Made<{ found: boolean | null; account: AiWords | null; quotes: Quote[]; looked: string[] } & Part>
twoEditions(h, { first: Document; second: Document })
  : Made<{ first: ({ quote: Quote; label: "same" | "moved" | "reworded" | "changed" | "gone" | null; as: Quote | null; differ: { was: string; now: string } | null } & Part)[]; added: Quote[]; second: ({ quote: Quote } & Part)[] }>
tableRecipe(h, { title: string; headings: string[]; rows: { id: string; cells: string[] }[]; question: string })
  : Made<{ columns: ({ holds: ColumnHolds | null } & Part)[]; keeps: string[]; recipe: { group: number | null; take: Take; of: number | null; sort: number | "result" | null; order: "up" | "down" | null } | null; faults: Fault[] }>
forAndAgainst(h, { claim: string; meaning: string | null; papers: Document[] })
  : Made<{ papers: ({ document: string; label: "for" | "against" | "both" | "neither" | null; for: Quote[]; against: Quote[]; word: { word: string; plainest: AiWords; other: AiWords } | null } & Part)[] }>
```
- `label`, `found` and `recipe` are `null` only where nothing usable came; its fault says why. `other` is the caller's own id, or a part's name. `differ` is `null` where the sentence doesn't hold the AI's words; its fault then has them as `AiWords`.
- **Most that is taken** (`src/laid.ts`): 40 documents, 20 points, 60 rows, 20 columns, 300 sentences an edition, 300 counts, 120,000 characters. The largest tried, in that order: 28, 8, 21, 7, 21, 127, 64,000. Beyond them the job is refused, and the old way stays.
- A row with more cells than headings, or a `rests` that isn't in `read`, is a fault of the caller's code and throws.
## 3. Modules (lines, formatted) and what comes of the trial's files
| New | Lines | From | Carried, changed or left, and why |
|---|---|---|---|
| exchange `src/codes.ts` | 60 | `codes.ts` | Changed: ranks and members' words out (1329.6), no use in code; `readings_differ` out with asking twice; what is told goes to `words.ts` |
| `src/reading.ts` | 310 | `read.ts` | Carried but for `known` and `hasFacts` (left: no fact was named in 190 exchanges, and the approved rules allow none), and `true`/`false` as yes and no (no job asks that) |
| `src/words.ts` | 95 | `words.ts`, `codes.ts` | Carried: what goes back. The jobs' own lines move to `ai-jobs` |
| `src/rounds.ts` | 390 | `exchange.ts` | Changed: one message at a time, `later` within the six, no message in the state, `take` by the message's id; choosing, holding and sending back carried line for line |
| `src/kept.ts`, `src/text.ts` | 80 | new, `exchange.ts` | `takenUp`, `outcomeOf`, `countsOf`; `inLine`, `standsIn` |
| jobs `src/sentences.ts` | 95 | `sentences.ts` | Changed: gives each sentence's place; runs once through a text (today each stop goes through all before it); cuts a sentence over 1,500 characters at a space |
| `src/laid.ts` | 130 | `exchange-kinds.ts` | New shape: numbers documents, lays them out, limits, quotes and faults back to the caller's ids |
| `src/days.ts`, `nearest.ts`, `together.ts`, `names.ts` | 280 | `brief.ts` | Carried |
| `src/compare.ts` | 200 | `brief.ts` | Carried; `whatDiffers` and `changedBetween` as one step with one repair |
| `src/table.ts`, `recipe.ts` | 250 | `brief.ts`, `exchange-recipe.ts` | Carried; `tableOf` left (the table comes as cells); `evaluate` is given `cells`, a bound |
| `src/rule-beside-record.ts` 260, `another-account.ts` 140, `two-editions.ts` 220, `table-recipe.ts` 290, `for-and-against.ts` 150 | 1,060 | `exchange-kinds.ts` | Changed: each makes its question from typed fields; the trial cut it out of an old item's words with patterns (`swapped`, `caught`). `answerOf` stays with the gate and the tests |
| Left | | `twice.ts`, `STEPS`, `rule-sets.ts`, the runner, stand-ins, `NOTES.md` | Asking twice showed no gain (1317); every step that stayed is always on; trial rules are the tests' own. What `NOTES.md` still says of what is carried goes into each `CLAUDE.md` |
## 4. The five jobs (questions and forms word for word: `words.md`)
| | Rule beside record | Another account | Two editions | Table | For and against |
|---|---|---|---|---|---|
| **Laid out** | Rule's and record's sentences numbered; days counted between every two days of the record; points | Each paper's sentences, and which numbers and names it has | One sentence a line, `E` and `F`; which stand word for word in both | Cells by letter; what each column holds by form; rows of sums | Numbered papers; figures of one kind added up |
| **Asked of each** | Point: label, sentence of each, count | Paper: accounts or nothing; one answer: outcome, text, sentences | Sentence that isn't settled: label, `as`, was, now; or new | Column: one of 7 labels; row: keep or leave; the five parts | Paper: sentences for, sentences against; the program makes the label |
| **Put right** | Sentence in the wrong list; count in the rule's kind of days; what stands idle beside "open" | Text or quotes beside "not in record" | The words that differ, found by the program; marks, capitals | A column of days is a date | Number without its paper |
| **Proved wrong** | Label with no sentence; count missing or against the label | Figure or day not in the sentences named; answer and paper disagree | Two for one sentence; `as` of another; "same" with other words; words that don't stand there | Parts that clash; a sum's row kept with its parts; an empty cell in the column taken; money or a date in a column with none | A sentence that isn't there. What it means for the claim, code can't prove |
| **Asked once more** | Points "open", with the 24 nearest sentences of each side | Nothing | Nothing | What came out, beside the question; changed only by "no" with a whole new recipe | Papers "both"; one side only by a word that stands in the claim, with both meanings |
| **Comes as** | `ComparisonProposal` rows | The run's answer | The run's answer | Proposal of a recipe | A proposal for each paper that isn't "neither" |
## 5. What a hostile document or reply can do
- **A document** can't make itself look like another: the program gives every number, folds each sentence, title, heading, cell and point onto one line behind its own number, and shows `|` in a cell as `¦`. It never reaches `told`. It can still talk an AI into a wrong label: that is caught only by the two sentences side by side and the list of what was looked in.
- **It can't stall the program:** the limits of §2, sentences of at most 1,500 characters, and one run through a text. The trial's splitter and its pattern for a rule's duty grow with the square of the length.
- **A reply** is JSON that is read against a closed shape: the ids are the program's, other fields are dropped and counted, answers are looked for two deep, and a value nested past 32 is no answer, since writing it out again would break the program (the trial's code did that). It can't add an element, a try or an end, name a sentence of another paper, or end the exchange early except by leaving an item open.
- **What is shown as a source is never the reply's:** a sentence is a number, and `Quote` is cut out of the document handed in; days are the caller's count; `was` and `now` must stand in the two sentences; the table's result is calculated. What an AI wrote itself is `AiWords`, so no screen can show it as text by mistake. In an account's text each figure and day in digits must stand in a sentence named; one written in words isn't noticed here.
## 6. The users
- **`fleet/agent`** (nqwevzw4t). A step `exchange`: the rules of writing, and `SORTS`. For a job its table is `exchange, send`, and for another account `plan, look, exchange, send`; `sent_back` leads to `exchange` again, and the package alone ends it. All other tables stay, "mended once" with them. No state. A step named this way changes `INSTRUCTIONS_VERSION`.
- **`found/ai-gate`** (n3xmthrxa, nrr5xc5x1). Of the five only `investigate_account` and `investigate_no_account` are forms on `main`: after the looking as today, `nextTurn` makes `anotherAccount` of the passages read whole and gives `next`'s message; `exchange` in `WordsTold` hands it the rules. It keeps no state: the replies are played again. It scores `Outcome`, and says beside it `putRight.form` and `putRight.source`. The questions of the other four jobs are kept in the tests' store, and Arch's programs hand them to the same builders. nsnkz0kjt asks nothing new of it.
- **`slice/assistant`** (fzfabr; it has no notice for this, so the unit goes by the entry). At each `exchange` step it reads the documents its member and AI may see now, makes the job, `takenUp` or `begin`, orders `next`, and on the answer `take`s it. The state is a new kind `exchange` of its `words` rows, so it goes when they go, no table changes, and an expunged document makes it begin anew. A run cut short by a bound hands over `outcomeOf` as it stands. `AiWords` go through `checkAnswer`; then `ComparisonProposal`, a recipe, or the answer. `countsOf` stays with the run, beside its tokens and times.
- **A gap there:** a recipe of `found/calc` chooses rows by what a field holds, never by a row's id, and has no "first" and no order by letters. So the unit names the rows by a column whose cells are all filled and all different, writes first and last as the order by that day, and gives the recipe without an order by letters, saying so. With no such column it proposes none, and the result is told as the run's answer.
- **What holds the jobs shut (3axwg0):** until unit 9 nothing that serves a member imports the two packages. From then on `JOBS_OFFERED: readonly JobName[]` in `slice/run-kinds`, empty, is the one list by which `slice/assistant` starts a job: asked for any other it refuses, `job_not_offered`, before an AI is chosen. A test holds it empty and names the two things that must come first: Bob's approval of the final rules, and a test passed under them. No setting opens it.
## 7. New test files (each case in `node:test`, replies written by hand, no AI)
- **`ai-exchange/test/reading.test.ts`:** forms with one meaning (words around, a fence, a comma too many, fields more, lists, another spelling, a number without its paper), each with its repair; two choices named, an unknown sentence and an unknown word aren't guessed; a list of answers; `__proto__` and 40-deep nesting change nothing; no JSON at all leaves every item out.
- **`ai-exchange/test/rounds.test.ts`:** a good first reply ends in one try; one fault goes back alone and the rest is kept; told, narrow, afresh, never the same message; three idle, six in all with `later` among them; a hold that code can't refute and one that it can; left open beside an answer, and never in its place; two that clash are taken together; `later` taken whole or not, never a worse one; the state through JSON between every two steps gives the same message; `takenUp` is `null` for another version, job, document or rule; an old message's id changes nothing; no element, nobody asked; `countsOf` holds none of the words or ids planted; `putRight` keeps the two kinds apart and leaves out a version not chosen; the codes, order and words as pinned for `EXCHANGE_VERSION`.
- **`ai-jobs/test/laid.test.ts`:** sentences as in the trial's case, with places (`text.slice(from, ...)` is the sentence); a document that imitates `[P2]` and `P2.1`; each limit; 120,000 characters of `A. ` and of `shall ` end in one run.
- **One file a job:** the first message as pinned for `JOBS_VERSION`; each repair; each proof with its line; the question once more, taken and not taken; `resultOf` with the caller's ids. Besides: *rule*: a limit that is a condition, at least and at most, business days, notice before a day; *account*: a figure of no sentence named, papers that disagree with the answer, nothing else read asks nobody; *editions*: moved, a sentence that stands twice, two places that differ, two the same ask nobody; *table*: sums of sums, a day column mislabeled, a recipe that can't be carried out isn't shown; *for and against*: sums and those that aren't made, a word that isn't in the claim.
- **Whole suites, once, by the last reader:** both new packages and `edge/words`; from unit 7 on `fleet/agent`, `found/ai-gate`, `slice/run-kinds`, `slice/assistant`. The workers' lists of packages never run here hold.
## 8. Decisions, as rulings
1. **What was tried is kept to the letter; `words.md` marks each departure.** *Tradeoff:* clumsy words stay until a run shows better ones.
2. **Of two editions only what code can't settle is asked.** Today's code overrules the AI on the others anyway. *Tradeoff:* the form differs from the one that had 9 of 10, and the AI no longer reads each sentence in turn.
3. **A sentence that stands twice in an edition is said to.** The trial told the AI that it stands nowhere in the other, and would have sent back a right "same".
4. **The question once more counts among the six.** *Tradeoff:* after six tries with faults an open point isn't asked again.
5. **An older state is never read; the exchange begins anew.** *Tradeoff:* up to five calls already paid are lost in a run that a release interrupts. The run's own bounds still hold.
6. **`known`, the fact that everybody knows, isn't built.** If the final rules allow it, a field of the form, of a version and of `Part` is added then. *Tradeoff:* a run under `trial-2` can't go through these packages before.
7. **Repairs are of two kinds, of form and from the source.** *Tradeoff:* putting a sentence into the right list of two is called form, though it is one step beyond spelling.
8. **The builder numbers everything itself.** *Tradeoff:* the messages of a test show other ids than its item.
9. **Two versions, raised by hand, each held by a pinned test.** *Tradeoff:* a change of one job's words makes the results of all five of an older version.
10. **What isn't whole can be handed over** (`Outcome.ended` null), since a bound may stop a run. The trial had nothing to give then.
11. **Rules are handed in as finished text,** and which of the 24 a step tells is `fleet/agent`'s alone. *Tradeoff:* rule 5 (quote word for word) and "give its number" stand side by side until the final rules (1329.4).
## 9. Doubts for the blind reader
1. Decision 2: is a changed form right before any run, or should it be asked as tried? 2. "changed: so that one could be true and the other false" was written after the last run on editions, so no AI was ever asked with it. 3. Days between every two days of a record: a file of 25 days makes 300 lines; is refusing beyond that right, or should only days of one document be paired? 4. `short` rules for one question of one job: worth a field? 5. `meaning` of a claim: all tried claims that were kept had such a remark, a member's claim has none, so how evidence goes without it isn't known. 6. Is "says_it_directly" worth keeping, now that only a table's column of days gets it? 7. Does a new step make every AI's present test result one of an older version, and does that cost anybody anything today? 8. The sum shown to the AI isn't in `forAndAgainst`'s result: should the member see it?

No question here is Bob's: the open one is qgtb4y7hc, and both answers fit.
## 10. Units, one writer each, in this order (lines with tests)
| | What | Lines |
|---|---|---|
| 1 | `ai-exchange`: package, codes, words, reading, its test | 750 |
| 2 | `ai-exchange`: rounds, state, outcome, whole contract, its test; words in `edge/words`. Lands with 1 | 950 |
| 3 | `ai-jobs`: package, sentences, laying out, limits, `forAndAgainst`; words of `job_too_large` and the labels | 950 |
| 4 | `ruleBesideRecord` and `anotherAccount` | 1,050 |
| 5 | `twoEditions` | 650 |
| 6 | `tableRecipe` | 850 |
| 7 | `fleet/agent`: the step and its tables | 250 |
| 8 | `found/ai-gate`: the two forms through the exchange, form counted apart | 500 |
| 9 | `slice/run-kinds` (the empty list) and `slice/assistant` (drives, keeps, proposes); a paper of its own first | 1,100 |

4, 5 and 6 may go side by side after 3: they share only the contract's end and the pins. A line in `edge/words` for every code that a member meets; the others are named in `test/unmet-types.ts` (`between_packages`, `told_an_ai`).
