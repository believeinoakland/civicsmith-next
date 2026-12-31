# Jobs larger than one message: a design on paper

31 December 2026, by Arch #39. **Decided by the session (item [1344](../../../../harvest/rulings/1344.md)); nothing of it is built or tried.** The jobs: [`ai-exchange-first-jobs.md`](ai-exchange-first-jobs.md).

## 1. In short

1. **The program first takes out what needs no AI:** sentences that stand in both editions, and all rows of a table.
2. **What is left is cut into parts, of a tried size where there is one.** Each part is an ordinary job with its own exchange. The program joins the answers by the caller's ids.
3. **What rests on something being absent is said only where every part came back:** "nothing found", "the record doesn't tell", "gone", "new".

`found/ai-exchange` stays as it is. *Main tradeoff:* no call sees everything, so what shows only when two far-off places are read together can be missed.

## 2. What today's limits rest on

**On caution.** `laid.ts` gives no reason but the largest size tried.

| | Limit | Largest tried |
|---|---|---|
| Documents / characters | 40 / 120,000 | 28 / 64,000 |
| Points / counts of days | 20 / 300 | 8 / 127 |
| Sentences an edition | 120 | 21 |
| Rows / columns | 60 / 20 | 21 / 7 |

- **Not on the context of the two cheap models:** Luna and Haiku 5.5 take about 1,000,000 tokens by their makers' pages, and 120,000 characters are 30,000 to 48,000.
- **Not on cost:** both list $0.10 for a million tokens in (Haiku "from").
- **Attention:** no trial compared sizes.

**A larger limit is the right answer for columns:** once rows aren't shown, each costs a few lines. Up to 26 only the number changes.

A part holds at most 28 documents, 64,000 characters and 8 points. The 120 sentences and 60 rows stay untried.

## 3. The five jobs

### Evidence for and against
- **Whole:** only the claim. Each paper is judged by itself.
- **Cut:** papers in batches. A paper over 64,000 characters is cut at its headings, and labeled from all its pieces.
- **Joined:** a list. A failed batch leaves its papers named and without a label, and it alone can be asked again.
- **New risk:** an arguable word is read one way in one batch and another way in the next. "Both" isn't asked again where the two sides come from two pieces of a paper.

### Another account
- **Whole:** the claim and the papers it rests on, which go into every part. The other papers are judged one by one, but an account may need two of them.
- **Cut:** papers that share a case number or name go together (`names.ts` finds them), then batches.
- **Joined:** one part that found something is enough, and all finds are shown. "Nothing found" needs every part.
- **New risk:** two papers that only together give another account, and share no number or name, land in different parts. The member is told that papers were read in groups.
- **Still refused:** where what it rests on fills more than half a part.

### Two editions
- **Whole:** finding the shared sentences, and what was moved. The program does both over the full texts.
- **Cut:** the AI gets only the open sentences, each with its neighbors, as "asked again" shows them today. The limit of 120 then counts what is shown, not the edition. Most amended ordinances should then fit (a guess).
- **If more is open:** groups run from one unchanged sentence to the next. Likeness of words brings in candidates from elsewhere. Section numbers come second: one new section shifts the rest.
- **Joined:** the program's labels stand. A pair that one group names goes before "gone" or "new" from a group that didn't see the other sentence. What is still gone or new in different groups is asked about once more, together.
- **A part failed:** its sentences have no label, and nothing in any part is called gone or new (item 1344 (2); so built).
- **New risk:** a sentence both moved far and wholly reworded is called gone and new.

### Working from a table
- **Whole:** the arithmetic, which the program does. An AI needs no rows, but the title, headings, kinds, ranges, sample cells, and the different values of columns that have few.
- **Changed:** in place of "keep" or "leave" for each row, the AI gives conditions: column, test, value. `found/calc` has the tests (equal, one of, less, between), and the program applies them to every row.
- **Where a condition needs reading** ("which payees are schools?"), the AI names the columns. Their different values are then asked about in batches of 60, keep or leave, beside the member's question.
- **Joined:** by the program. If one batch fails, no figure is shown. Rows whose cell can't be read are counted and named.
- **What came out** is shown to the AI as today; of a long list its count and 20 lines from each end.
- **New risks:** an oddity in a row that no value list shows; and in long tables more numbers are the sum of others by chance, so a total must also lack what its parts have.

### A rule beside the record
- **Whole:** for each point, every sentence of the rule that touches it, exceptions and definitions too, and all of the record. Points don't need each other.
- **Cut, if rule and record fit one part:** by points alone, 8 at a time, each with everything.
- **Cut, if they don't:** two steps.
  1. **Find.** Every piece of rule and record is read with the points: "which sentences bear on each point, or could except it, define its words or change its time?"
  2. **Judge.** Today's question, with the sentences found and their neighbors.
- **A far-off exception** is kept in three ways: the finder reads every sentence; the program adds each one with "except", "unless", "notwithstanding", "does not apply" or "waive", and each that names a section shown or is named by one; and the 24 nearest by words are added. Nearness alone missed the right sentence for 7 of 116 points.
- **Days:** only those in the sentences shown are counted against each other. Over 300 counts the job is refused, with the number: parts by points don't make them fewer (so built).
- **A part failed:** if it was a piece of the rule, no point gets a label, since an exception may stand there. If of the record, no point is "open", and the piece is named beside the others.
- **New risk:** the finder passes over an exception that has none of those words and matters only by a fact of the record.

## 4. What it costs

Reckoned at 3 characters a token, without the rules that each call repeats, and without what goes back. Assumed: 2,300 characters a paper, 150 a sentence.

| Job | Size | Calls | Tokens in |
|---|---|---|---|
| Evidence | 100 papers | 4, and up to 4 for "both" | 77,000 |
| | 400 papers | 15, and up to 15 | 310,000 |
| Another account | 60 papers | 3 | 50,000 |
| | 200 papers | 8 | 165,000 |
| Editions | 600 sentences, 30 open | 1 | 9,000 |
| | 400, rewritten | 4 + 1 | 55,000 |
| | 2,000, 300 open | 8 + 1 | 90,000 |
| Table | 500 rows, 10 columns | 2 | 6,000 |
| | 5,000 rows, 1,200 payees to read | 22 | 30,000 |
| Rule | 30 points, 50,000 characters | 4, and up to 4 for "open" | 67,000 |
| | 20 points, 300,000 characters | 15 + 3, and up to 3 | 345,000 |

The dearest is about 4 cents in at the cheap list price. Parts can go out side by side, where the provider's limits allow it, so a member waits for two or three calls and not for all.

## 5. What changes where

| | |
|---|---|
| The exchange | Nothing |
| The form of `found/ai-jobs` | A list of jobs, a second list made from the first's answers, and one `resultOf` over all. A small matter is a list of one |
| Words and form (new `VERSION`) | Tables: conditions, and values to read. Rule: the finding step. Editions: one line saying that only parts are shown |
| Code around it only | Evidence and another account |
| `slice/assistant` | Drives several exchanges, keeps each state, tells how many askings a job takes before it starts |
| Canon `b7szx9` | "A job is refused whole where it holds more than can be asked in one message" changes once it is built |

Nothing that serves a member uses the package yet, so its form is cheap to change now. Over 40 parts a job is refused, which is caution too.

**In this order:** evidence and another account; editions; rules by points; tables; finding. The first three, with the new form of the package, are built by Port B #22 before the Assistant takes the jobs in, since its form is cheap to change only until then. Conditions for tables and the finding step wait until a run has tried them.

**Matters within today's limits stay as tried.** So tables have two forms until a run shows whether conditions do as well on small ones.

## 6. Turned down

| | Why |
|---|---|
| Only raising the limits | Attention at that size is unknown, and some ordinance passes any limit |
| Summaries of the parts, then an answer | An AI's words would stand between source and label |
| Table rows in batches | Each batch could give another recipe; 5,000 rows are 84 calls |
| For a rule, only the nearest sentences | 7 misses in 116 |
| Each part asked twice | Twice the cost, and no gain on fresh questions |

## 7. What only asking an AI can show

1. Whether a cheap model does worse at 120,000 characters than at 64,000. If not, parts can be larger and fewer.
2. Whether it writes conditions as well as it marks rows.
3. Whether the finder names far-off exceptions.
4. Whether it invents something for a part that holds nothing.
5. Whether open sentences alone do as well for editions.

A program alone can count the open sentences of real amended ordinances.
