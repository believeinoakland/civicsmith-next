# `headingsOf` of substrate/datasets, and what letters do with it (`ng6mjddhk`)
Drawn on paper by a worker of Port #53, 2 January 2027. By reading alone, at 4aec47ac25 (claude/br-p2-joint); nothing was built or run.
**Blind reader:** parts 1 and 2 are the questions and the facts. Draw your own answers before you open part 3.

---
# Part 1. The questions
1. What does the reader take and answer, and for whom? Which fields does `ColumnDeclared` of slice/filing-facts need that the asked-for `{ key, column, heading }` lacks, and who makes them?
2. What does it give of: a table of a hidden project; a limited document; a document withdrawn, expunged, or whose file gave way; a table whose words are kept inside the team; one declared twice, or superseded; a frozen table of acts; another document of the same bytes?
3. What does it give of: a column without a heading; a merged heading, or two rows of headings; a cell that couldn't be read; an empty cell; a cell that doesn't fit its type; a heading or cell that something was left out of?
4. Who calls it, how often, and what does one call cost over a table of a million cells?
5. What still goes out that shouldn't, and who is told? What is newly stopped that should go?
6. May anything else use it, a published case above all?
7. Which texts of today turn untrue once it is filled?

# Part 2. The facts
Paths from packages/.

**The notice.** An exhibit of a letter that is a list of people by race and the like, not known to have been public, goes out whole (item 973). To be mended before any real team's papers. P2 built the rule; it finds only a photo that a member marked, since `tableColumns` is empty (app/plane src/compose.ts, at `startFilingFacts`).

**The chain.** Nobody else calls `listsPeople` or `columnRead`.

| Step | Where |
|---|---|
| `tableColumns(ctx, document)`, at once: `{ key, table, heading, values() }` for every column | slot of `FilingFactsStart` |
| `listsPeople`: `false` where `wasPublic`; else the columns whose heading is `fact` or `both` by `personHeading`, or a photo's mark | filing-facts src/small-counts.ts:63 |
| `columnRead`: the first five values, `named` over all, `figures` over all columns of the table | :76, src/figures.ts |
| `columnsRead` (waits), `listsIn` and `nobodySaid` (in the transaction), `listsStill` (owners' To-do), `nobodyShown` (who reads an approval) | filings src/lists.ts, approving.ts, owners-told.ts, outgoing.ts |

A key that wasn't read before the transaction makes `listsIn` answer `null`, and the act judges again. `approving` is `null` for an AI. `slice/counsel-packets` asks none of it: a packet goes whole, by Arch's word.

**A table (datasets)**
- `key` is the SHA-256 of its columns, its header and every row with its number (`canonicalBytes`). So a table that reads otherwise in any cell or heading has another key. Once it is expunged a stand-in takes the key's place, and no call sees the table by then.
- One key can have several declarations. Each has its document, its capture (the file's SHA-256), its project and its time. `tableSeen` judges one: the fence on its project, sight of its document, and that the file it was read in still stands (`standsIn`), from the very commit in which it gave way.
- `isTableKept`: whether the words are kept from a call. A member signed in or away, and the scheduler, are kept from nothing (intake/text asking.ts:36).
- `header()` refuses a blank heading and two alike. The member types the headings (ui/subjects calculation-forms.ts:259). Where the file's first row isn't the same, that row stays as a row of cells (`build`).
- A cell under a merge keeps its text at its own place (found/formats contract.ts:240), so the second of two merged columns has no heading in the file, and the member names it.
- **A cell that couldn't be read is held as `null`, exactly like an empty one.** What tells them apart is `undetermined`: `why: "unreadable"`, the first 200 alone, and the whole count beside it. A cell of the wrong type keeps its text, and is in that list too.
- `tableWhole` gives the rows at once. `readTable` is an op, 500 rows a page, each page with the whole `Table` worked out again.
- Bounds: 20 MiB and 1,000,000 cells. `data_table` has no index by document or by capture.
- A frozen table of acts has `document = NULL`, and its own key in the place of a capture.

**Same bytes.** Two documents can have one file (`tiesOf`, `way: "same_bytes"`, intake/capture). `wasPublic` goes by one document's arrivals, and never by its twin's.

**The canon**
- `wg6dga`: outside the team such facts go only anonymized, as figures, or both. P2's fold adds the exhibit's rule, with "(Not built yet: the headings of tables aren't read ...)", and names datasets as owing.
- `6mfsp9`: a list that was public goes, one released on a records request among these. For a **case**: "Nothing is preselected, **no program guesses**"; a member may say where anybody can get it.
- `8vc2p7`, `yw3b6b`: hidden and absent answer alike. `5cajqx`: kept text goes to members alone.
- `personHeading` says of itself: to propose by and never to decide by.

**Room in the contracts** (of 100,000 bytes)

| Contract | Bytes | Free |
|---|---|---|
| substrate/datasets | 86,342 (the same on main, S and br-b2-judge; 86,208 on br-b2-figure, which stands on an older base) | 13,658. `list.md` said 14,552 |
| slice/filing-facts | 65,037 | 34,963 |
| slice/filings | 99,273 | 727 |
| slice/counsel-packets | 51,718 | not touched |

**What says today that no heading is read:** edge/words approving-screens.ts:33 to 37 (`screen.send.exhibits-unread`, whose comment says that its second sentence goes); the comment at compose.ts; docs/engineering/slices/port/owed/p2-letters-holds.md:5 and :32; owed/notices-order.md, P2; the fold of `wg6dga`.

---
---
# Part 3. What I decided

## 3.1 The reader
In the contract of datasets, after `tableSources`. Some 1,700 bytes; nothing has to be shortened.
```ts
/** A column of a table that was declared from a document: which table; a key of its own, another once any cell or heading of
 *  the table reads otherwise; its heading, as it is held (rule: what is left out of a table's cells); and, read only when
 *  asked, every cell beneath it in the rows' order, "" for an empty one, or `null` where one of them couldn't be read, or
 *  can't be told from an empty one, or the rows are held no more. */
export type ColumnHeaded = {
  readonly table: TableKey;
  readonly key: string;
  readonly heading: string;
  readonly values: () => Promise<readonly string[] | null>;
};
/** Takes the handle, the call's context and a document, and returns every column of each table that the call sees declared
 *  from the document's file, by this document or by another of the same bytes: each table once, in the order declared, one
 *  superseded too, its columns in their order. Nothing tells that there are others (rule: what the call may not see). A table
 *  whose words are kept from the call is left out (rule: what is kept inside the team). At once.
 *  For whoever judges what an exhibit of a letter tells of people. A case goes by what a member says of a document. */
// canon:8vc2p7, 5cajqx, p80hn5, wg6dga, 6mfsp9 (each with its title)
export const headingsOf: (datasets: Datasets, ctx: CallContext, document: Id<string>) => readonly ColumnHeaded[] =
  headingsOfImpl;
```
- **It has the very form of `ColumnDeclared`,** not the asked-for `{ key, column, heading }`. So app/plane writes one line, `tableColumns: (ctx, document) => headingsOf(datasets, ctx, document)`, and the types prove it. With a mapping there, a slip in a column's place would let lists out in silence, and only a case of its own would find it. The place stands in `key` (`<table> <place>`, with a blank, since `<table>:<n>` names a row in a draw).
- **The question to Port B is settled by the code:** the table's key is enough for "another once anything reads otherwise".
- **The cells come from datasets,** not from `readTable`: only datasets knows which `null` is an empty cell and which an unread one.

**src/headings.ts,** new, some 50 lines:
1. `state.sees(ctx, document)`, else `[]`.
2. The rows where `document IS NOT NULL AND (document = ? OR capture = ?)`, by `seq`; the second is `originalsOf(record, document).now`. `NULL` matches nothing.
3. Of each key the first row that passes `tableSeen`, where not `isTableKept`.
4. `values`: one column by `json_extract(cells, '$[n]')`, in the order of `seq`. `null` where there are fewer or more rows than the declaration says; or where a cell of it is `null` and either the list names this column as `unreadable`, or the list is shorter than its count.

**src/tables.ts:** a migration step 5 on `data_table`, with an index by `document` and one by `capture`. The owners' To-do asks this for every exhibit of every approved letter; without them each asking goes through all declarations (`rw0sg1`).

**filing-facts src/small-counts.ts, one line:** where a column has over 500 rows, the others aren't read. `areFigures` answers `false` there anyway (`ROWS_MOST`). So a large roster costs one column for each heading about people.

## 3.2 What each thing gives

| | Answer | Why |
|---|---|---|
| table of a project hidden from the call; document it can't see | nothing, and nothing says so | `8vc2p7` |
| table of an open project that the caller hasn't joined | given | item 1425 |
| document expunged, deleted or purged | nothing | it is no exhibit any more |
| the file gave way to a copy without a passage | nothing from that commit on, until a member declares the copy | the copy is another reading; its table would be a guess. **A list can pass here:** 3.4 |
| words kept inside the team | left out for an AI or a reader outside; whole for a member | whoever approves is a member, and so is an owner with a To-do; so nothing passes by it |
| declared twice, or in two projects | once, by what the call sees | |
| superseded, or declared again with other headings | both given | else whoever declares it again under "R" ends the stop. Where the first heading was wrong and no value names a race, "It lists nobody" is offered |
| another document of the same bytes | given, where the call sees **that** document and the table's project | the same file goes out. One clause in the query |
| a redacted copy of the document | not by the original's tables | names may be covered there, and anonymized facts may go (`wg6dga`) |
| a frozen table of acts | never | it is no document |
| a column without a heading | can't be: the member had to name it, and that name is given | |
| a merged heading, two rows of headings | the names that the member typed; the file's own stand among the cells | whoever typed "Group" over a file's "Race" isn't found: as the contract says, "a column whose heading doesn't say so" |
| an unread cell | `null` for that column alone; the others are given | `columnRead` answers `null` or no figures, so neither word is offered |
| over 200 undetermined cells, and an empty one in this column | `null` | it can't be told which it is (`8ghvb1`) |
| a cell of the wrong type | its text | |
| something left out of a heading or a cell | with the mark | in a cell under a heading that counts it makes the table a list, rightly |
| a table with no rows | its headings, and no values | the exhibit is refused and no word is offered. Weight 4 |

## 3.3 How each decision changes

| Who | Before | After |
|---|---|---|
| whoever reads a letter before approving (`approving`) | a marked photo alone | each exhibit with such a heading in a table that **they** see, with the first values; and "nobody", "figures" or no word |
| `approveText` | the same | `exhibit_lists_people`, until the word is given or the exhibit is out. A table declared since the page was read: judged again |
| another approver who doesn't see the table | nothing | nothing, and no "withheld" either: that would tell of the table |
| an owner who sees the table, the letter approved | nothing | the To-do `approved_lists_people`, also for a letter approved before this landing and not sent. The approval stands |
| who reads an approval | | what its giver said, only to them and to whoever sees such a column |
| `recordTextSent`, a packet, a plan, an AI | nothing | nothing |

## 3.4 What still goes out unseen

| | Weight | Who is told | What then |
|---|---|---|---|
| a list that nobody declared; a scan; a PDF | 2, known | the page's sentence (3.6) tells every approver | stays. Nobody is to be asked of every paper |
| **another sheet, or columns outside the declared range.** The document goes whole; "figures" is then offered for the table that was declared | 2 | nobody today | the sentence says it, and one line of the filing-facts contract. Not refused: most honest spreadsheets have a title above the table, and so a range |
| a table that only others see | 2, wanted | each owner who sees it, once approved | `8vc2p7` |
| a file that came out of the exhibit and was declared by itself, as an e-mail's attachment or a file in an archive | 3 | nobody | not here: it is filing-facts' to walk (`madeFrom`), and what the member really sends is theirs. **A notice** |
| a copy whose file gave way, not declared again | 3 | nobody | stays; in the contract's "Not found" |
| a heading not known ("R"), or in another language; codes under "It lists nobody" | 3, known | the approver sees the values | stays |
| rows of a register's file that somebody gave, which are no declared table | 3 | nobody | goes into the same notice |

## 3.5 What is newly stopped and should go

| | Way on | |
|---|---|---|
| **a list released on a records request, or public elsewhere, that came by e-mail.** By `6mfsp9` it was public. In a case a member says where anybody can get it; in a letter nobody can | fetch it from its address; else none | **weight 2.** P2's rule and not this reader's fault, but it bites from here on. **A notice on slice/filings:** a third word, "anybody can get it", with where (`WhereToGet` of slice/renditions), kept with the approver's name, also for a marked photo. Some 90 lines. filings has 727 bytes free, so it needs a cut first |
| the twin by e-mail of a file that was fetched openly | cite the public one | weight 3; the same notice |
| figures the program can't be sure of: pay by race, scores, single ages, over 500 rows, a missing group, an unread cell | the figures in the letter's own words | Arch's word: what can't be told is a list |
| rows with a race and nobody's name | the same | `wg6dga` lets anonymized facts go, but no program can tell that a row is anonymous. On the safe side |
| "Race" over an election's contests | "It lists nobody", with why | works |

## 3.6 Texts
- `screen.send.exhibits-unread` (edge/words; no test has its words): "Civicsmith doesn't look through the documents themselves for addresses, phone numbers or email addresses. A list of people by race, sex, age or the like is noticed only where a member made a table of it, or said so of a photo. Look yourself for any other, on other sheets of a file too, and don't send one unless it was public. Read each before you send it along." The comment above it goes. It tells of no table that a reader can't see.
- filing-facts contract, "Not found": add "a sheet or a part of a file that no table was declared from, though another was; a copy put in a file's place since; a document that came out of the exhibit". Some 200 bytes.
- compose.ts: the comment of nine lines becomes two.
- datasets CLAUDE.md: `headingsOf` in the list of the contract; under "Sight", that it goes by `tableSeen` and `isTableKept`.
- owed/p2-letters-holds.md:5 and :32, owed/notices-order.md (P2), SUMMARY.md (the sentence on letters that P2's folds.md asks for, without "not built yet").

## 3.7 Cases
**One file, datasets `headings.cases.ts`, one world.** What only it proves:
1. Each column in its order, an empty cell as "", the key of the table in each.
2. Declared with a hidden project as its focus: Ann gets it, Bo `[]`. Declared openly as well: Bo gets it, once.
3. A document of the same bytes gets the first one's table; whoever doesn't see the first gets `[]`.
4. A text kept inside the team: the assistant `[]`, Ann all.
5. An unread cell: `null` for that column, the next one whole.
6. The file gives way: `[]` before the consumer has run.

*Held against the world (support.ts), for the writer:*
- `captured` gives the record a made-up digest, not that of the bytes. Point 3 needs an optional `digest` there.
- For point 5 take a CSV with a UTF-8 byte-order mark and one broken byte: without the mark another encoding may be read. Look in the tests of found/formats first.
- For point 6, `givesWay(w, document, follows, bytes)`, with no `fireOnce` after it; `follows` is a document expunged before.
- `table` gives `focus: null` unless told.

**None elsewhere.** What a letter does with columns is proven by P2's `exhibit-list`, `lists-nobody`, `table-of-figures` and `lists-people`, given by hand in the same type. The wiring is one line that the types hold. The one line in `columnRead` changes no answer.

## 3.8 Size, suites, order

| Package | Lines | Suite |
|---|---|---|
| substrate/datasets | 50 headings.ts, 30 contract, 8 tables.ts, 3 CLAUDE.md; cases 95 | due; once with the judge's part 3, which changes the package too |
| slice/filing-facts | 2 in src, 4 in the contract | due |
| app/plane | 1, and 7 fewer of comment | due |
| edge/words | 1 text, a comment less | due |
| docs | 6 | |

**Some 105 lines and 95 of cases; four packages.** What rests on datasets' contract (analysis, analysis-proposals, like-cases, patterns, contradiction, contradiction-acts, plans, question-reading, success-records, restore, four of the case packages, three ui packages) is due only as the record says, and the judge's part 3 changes that contract anyway. filings and counsel-packets aren't changed.

**Order:** it needs P2's slot, so it is built over claude/br-b2-judge (P2 and one commit). One builder, one reader; the reader looks first at who is told of a table.

## 3.9 Overlap

| Branch | Shared | Trouble |
|---|---|---|
| claude/br-b2-figure | datasets CLAUDE.md (another paragraph); its code is ingest.ts alone | none |
| claude/br-b2-judge | part 3, still to be built: datasets' resting.ts, stated.ts, occurrence-acts.ts, and a sentence at `SeenThrough` in the contract | other places in the contract; one landing, one run |
| claude/sm-b35-s | compose.ts at three other places. Against main it changes nothing in datasets, filing-facts or approving-screens.ts; in filings and counsel-packets src/declare.ts alone | a merge by lines. Either may land first |

## 3.10 Folds, and who owes

| Entry | Text | Owes |
|---|---|---|
| `wg6dga` | P2's paragraph, without "(Not built yet: the headings of tables aren't read, so only a photo is known.)"; at its end: "Not found are a list of which no member made a table, as on another sheet of the file, and one in a file that came with the document." | nobody; datasets and app/plane, which P2's fold names, are done |
| `6mfsp9` | P2's sentence stands | nobody |
| `705rzq` | At the end: "It tells which headings stand over a document's tables, to whom a table may be shown." | nobody |
| `xqks2a` | Under "It must show": "That a list of people is noticed only where a member made a table of it, or said so of a photo." | nobody |
| `rh116q`, `k53axc`, `480316`, `w57fr8`, `8vc2p7`, `5cajqx` | read or looked at; nothing | |

If P2 isn't folded by then, its row is folded in this form at once. None of it is Bob's words.

## 3.11 Notices
**Closes:** `ng6mjddhk`, alone.

**Looked at, and not closed by it** (the open notices of datasets, of which there are none, filings, filing-facts, counsel-packets, ui/action, app/plane, the case packages, analysis, obligations, contradiction, ui/document, ui/subjects and others; 2 January):
- slice/case-checks `n56bnm5wb` (`wg6dga`), `nf8zpwcbh` (`rh116q`), and the report on a count by race over a list (under `nbn2tmtjf`): about **calculations**, which `whatItTells` of substrate/like-cases tells. And no program guesses of a case's documents (`6mfsp9`), so `headingsOf` must not be used there.
- slice/filings `n375y2e31`, `nv5agv80e`, `nvmz6sak3`; filing-facts `nre2ge7at`, `n39etd8ha`: other causes.
- substrate/analysis `nhfsbtkzf`: since when somebody could read a table; that is br-b2-figure's kind.

**To raise, after looking once more that none stands:** the two of 3.4 and 3.5: (a) slice/filings `approveText`, weight 2, a list that was public elsewhere has no way on in a letter; (b) slice/filing-facts `listsPeople`, weight 3, a file that came out of the exhibit, and a register's rows. Neither was raised by me.

## 3.12 For Bob
**Nothing.** That a list that was public may go is settled by `6mfsp9`, and how a letter's approver says so is technical. What can't be told counting as a list is Arch's word of 2 January.

## 3.13 Not held
- That SQLite uses both indexes for the `OR`; if it doesn't, two queries.
- How long a look at a letter's page takes over a very large roster: the page asks again every 45 seconds while it is open, and reads that one column each time. Bounded, not measured, and no measurement is proposed.
- Whether two documents of one file are common in practice; that they occur is what `same_bytes` says.
- `canon cites` of the entries in 3.10 wasn't gone through.
