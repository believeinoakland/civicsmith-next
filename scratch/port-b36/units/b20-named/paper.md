# nsm09n3t9: words of a table that rests on a limited paper gone before it. A paper, 31 December 2026; code read, nothing run
Worktree /home/user/sm-b20-named at 87064362a8. Paths are under packages/. "Gone" is expunged or deleted; "limited to A" is as the paper stood when it went.

**In short.** It can be mended in app/plane alone, about 20 lines in two files: the projects a gone paper was limited to are kept with the words as `work`, which slice/assistant already judges at every showing. It is exact for a paper limited to one project. For one limited to several it hides too much (never too little), unless two or three lines of slice/assistant change: decision 2, for Arch.

## 1. What goes wrong, by the code
1. `datasets` serves the table to whoever could see the paper as it went (`restSeen`, substrate/datasets/src/stated.ts:53) and names that paper in `countedThrough`. app/plane takes it over: `behindKey`, src/assisting.ts:333-345.
2. `named` walks the ids (src/named.ts:84-87). The paper isn't held (`isHeld`), so it is named only if it went within the hour (named.ts:72-75). Otherwise nothing of it is kept, unless the table was made in a project (`within`).
3. The assistant keeps those rows with the words (`rest`, slice/assistant/src/read.ts:37-51) and judges them anew at each showing (`seeing`, read.ts:158-189). With no row for the paper, whoever sees the table's other ids sees the words. So Ann still reads them after leaving A.
4. **"The document itself whenever it went", the notice's other proposal, is wrong.** A `documents` row of a paper not held makes the whole answer `subject_absent` to the AI (slice/assistant/src/using.ts:166, `aiMayHave` read.ts:329). It would also be seen by nobody, members of A among them, since `thingsSeen` answers `gone` and read.ts:171 takes `seen` alone. That changes what an AI is told (item 1313) and hides too much.

**Is it under the limit of 1313?** The mend below isn't: no file named there changes, and the run that read the table is told the same. One effect comes near it: *another* run that may not see A is no longer shown proposals this run made after reading the table (`hadRead`, read.ts:203, through `runReads`). That is the standing judge given a row it lacked, and is what the rule asks.

## 2. Who calls it, and every way a key names a document
- `named` / `namedInPublic` are called by `toolsGiven` alone (src/tools.ts:818): for what a look answered (`reads`), what a proposal sends (`names`), and the request a run begins with (`keepGiven`, slice/assistant/src/carried.ts). All come right by one change. `namedInPublic` drops `work`, rightly: that is published.
- *Telling* goes by the rows (`seeing`, `hadRead`, `counted`, `turnsSeen`). *Forgetting* goes by rows of sort `document` alone (`answersOver`, read.ts; forgetting.ts:186). The paper went before the reading and nothing of it was read, so nothing is owed to the forgetter; a `work` row rightly sets nothing off.
- **Tables, frozen sets, draws** (a digest): all through `countedThrough`, `ids` or `stated`. `counting` keeps a gone way only where no held way tells the same; then whoever sees the held way sees the thing too, so dropping the gone one leaks nothing.
- **Calculations, obligations, events, norms** (ids): `things`, judged by their owners at every showing. Calculations follow a gone paper since b3a5aaf4f1. The table keys inside a calculation's answer go the way above.
- **Workbooks** (a file's digest): `holding` gives today's holders alone. A file that gave way in a held letter is told by the row's instant (`isOld`). Neither is touched.
- **A gone paper named outright by an answer** (a norm's portion, a question's leg): the same gap, older than this branch. Owners tell such an id only to who could see the paper (`thingsSeen`, slice/project-stances/src/seen.ts:39-47).
- **A limited norm that is gone:** the same gap (named.ts:72 looks at documents alone).

**What `goneLately` was for:** an op that was answering as a document went may have given its words; naming the document has the answer refused to the AI. It is the only thing here that goes by the hour. Words resting on a gone paper that was *open* stay shown, rightly, and the mend leaves them so.

## 3. The mend
`src/named.ts`: `Known` gains `limitAsGone(id)`: the projects a thing held no more was limited to as it went; `null` where it wasn't, or where nothing says; `[]` where a purge cleared it. In `names`, where `isHeld(id)` is false:
```ts
const limit = limitAsGone(id);
if (limit !== null && (project === null || !limit.includes(project)))
  for (const one of limit) work.set(`${one} ${id}`, { project: one, what: id });
if (isDocument) {
  gone ??= goneLately();
  if (gone.has(id) || limit?.length === 0) documents.add(id);
}
```
`project` is the project the thing already stands under. Where the paper was limited to that one too, its row is enough, however many others there were.

`src/assisting.ts`, `knownIds`: `limitAsGone: (id) => (purgedBundle(record, id) ? [] : wholeRestriction(record, id))`, both of kernel/record, which the file imports from already. `limitedTo` of substrate/time gives the same for a document (events.ts:1161, by `wholeRestriction`) but would need a handle that `Read` lacks.

**Why it holds:**
- `gate` lets in whoever has the project in sight now, as the record judges a limit.
- A project opened by a published case doesn't let the team in: `tellsOfSource` is `true` for an id the record no longer holds (slice/case-signing/src/thinking.ts:207).
- The rows are kept at the reading, so the words don't depend on the record afterwards.

## 4. Who sees the assistant's words of the table
The paper was limited to A alone. M could see it and stays; L could and left; J joined A later; N was never in it. "Sees" means as far as they may open the run or its proposal at all. Columns: when the table was made and read.

| Who | Before the paper goes, shown while it is held | The same words, once it is gone | Read within the hour after | Read a day after |
|---|---|---|---|---|
| M | sees | nobody; the forgetter removes them | no words: the AI is refused | sees |
| L | doesn't | nobody | none | **today sees; after: doesn't** |
| J | sees | nobody | none | sees |
| N | doesn't | nobody | none | **today sees; after: doesn't** |

Only the last column changes. Limited to A and B: M in A alone sees today, and after the mend doesn't (decision 2), unless the table was made in A or B and M is in that one.

## 5. The other cases asked for
- **Widened, or limited anew, before it went:** the last standing restriction counts (`STANDS`, kernel/record/src/rows.ts:277). Released before: `null`, words stay open. Only a live bundle can be released, so a limit stands for good once it is gone.
- **A copy put back:** `wholeRestriction` answers the same, and the rows travel (`RESTS`). A copy from before the expunging holds the paper again; the words go on by the kept projects.
- **A purge that forgets the limit:** the record tells the limit for good after an expunging; after a purge no more, only that there was one (`purgedBundle`), and in a copy put back not even that. `datasets` then serves the table to nobody (`expungedSeen` is `null`), so `[]` is a backstop. Words kept *before* the purge stay with A's members by their rows; strictly a purge withholds from everybody. Left, section 8.
- **Keys kept before this change:** their rows lack the project and nothing adds it. For tables there are none, *if this lands with or before* claude/br-table-gone. Words of answers that named a gone paper outright may exist and stay as they are.
- **An AI's run going on as the paper goes:** if it had read the table while the paper was held, `lostSome` takes that out and begins the step again, as today. If it reads after, it goes on; `work` rows are asked in none of `aiMayHave`, `lostFrom`, `tellable`. If A is kept from AI meanwhile, the run keeps the words, as with every `work` row today.
- **Cost for each answer told:** at the reading, for each gone id, a few lookups by key, and nothing for held ones. At a showing, one `gate` for each project, once a call. The dear part, `goneLately` reading the whole feed of removals, stands as it is.

## 6. Tests
New file `app/plane/test/named.test.ts`, plain, on made-up `Known`:
1. a table's paper gone a day, limited to A: `work` has A with the paper's id, `documents` hasn't it;
2. the same with the paper open: nothing of it;
3. limited to A and B: both; with the table made in A: A alone;
4. gone within the hour and limited: `documents` and `work`;
5. `[]`: in `documents`;
6. named outright, no key: as 1; a gone limited norm: as 1;
7. `namedInPublic`: no `work`.

**Old cases made untrue: none.** test/tools.test.ts:22-30 must gain `limitAsGone: () => null` for its type; its cases at 75, 92 and 105 then hold as written.
**Not covered:** the line in `knownIds` by a run of the whole plane. `countedThrough` naming the paper isn't asserted by itself; `datasetsOutside` is (withdrawn-paper.cases.ts). To run: `pnpm once` on the new file and tools.test.ts, then app/plane once, by the reader.

**Lines, guessed:** named.ts 15, assisting.ts 6, tests 75. **Packages:** app/plane alone; no table, migration or contract.

## 7. Decisions, each with its tradeoff
1. **The projects are kept, not the paper.** The AI is told the same and A's members keep their answers. Tradeoff: a `work` row can't say "any one of these".
2. **For Arch: a paper limited to several projects.** Rows of `work` must all be seen, so with app/plane alone whoever is in one of them only loses the words, though they may see the table. *Recommended now:* take that. It is rare (limited to two, gone, named afterwards) and errs toward hiding. *Exact instead,* in place of the `work` rows: name the paper among `things`, and in slice/assistant change
   - src/read.ts:171, `stands === "seen"` to also take `"gone"` for an id of a document that stands as a `thing` row. `gone` there already means "could see it as it went", any one project being enough. `seeing` gets documents and things in one list, so the two must be told apart: 2 or 3 lines;
   - src/finds.ts:82, which would let an AI name the gone paper as something it found: 1 line.

   These touch files that item 1313 keeps still, and the second bears on what an AI's find may be. They could follow once the design is settled.
3. **It holds for every gone limited thing an answer names, not table keys alone.** One place, and the rule says "words that rest on a limited paper". Tradeoff: decision 2's loss reaches answers that merely name such a paper; for tables alone, move the lines into the key's loop.
4. **The hour stays as it is.** A table read within an hour of the paper's going is refused to the AI, though it may be told. Too much for an hour, but mending it changes what an AI is told.
5. **What a purge cleared is held back whole,** by the way that refuses the answer to the AI. No case of it is known.

## 8. What is left
- Words kept before a later purge of the paper stay with A's members (a purge isn't in the feed of removals). It would be the forgetter's, in slice/assistant. I found no op by which one document is purged, but didn't look everywhere.
- Rows from before this change (section 5), if any.
- The notice's text: its second proposal and its last line should be corrected as it is closed.
- Read and not run: that `gate`'s "in sight" and the record's agree for every kind of caller; I compared the two by reading alone.
