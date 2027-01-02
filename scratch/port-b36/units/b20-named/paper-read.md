# nsm09n3t9: the paper read blind, 31 December 2026. This governs over paper.md
Read by code at 87064362a8, nothing run. Paths under packages/.

**READY TO BUILD, with three changes: C1 and C2 make the code smaller, C3 fixes the order.** My own mend, written down before the paper was opened, was the same: keep the limited projects as `work`, in app/plane alone.

## What must change
**C1. Leave out the `[]` for a purged paper (decision 5, overruled).** The paper puts a purged id among `documents`. slice/assistant/src/using.ts:166 then answers `subject_absent` for the whole look, for good, for ANY answer that merely names a purged paper, limited or not. Those answers reach the AI today, so this changes what an AI is told (item 1313). Nor is it needed for tables: datasets serves such a table to nobody (`saw`, substrate/datasets/src/state.ts:133; `restSeen`, stated.ts:47-57; `expungedIn`, kernel/record/src/tombstones.ts:37, finds no deletion any more).
So `limitAsGone: (id) => wholeRestriction(record, id)`, without `purgedBundle`. A limit always names a project (`listedProjects`, kernel/record/src/write.ts:1167), so `[]` never comes.

**C2. Leave out the shortcut `project === null || !limit.includes(project)`.** One row for each project of the limit, always. The shortcut is right for a member and wrong for an AI. A sight that sees A but has B in `keptAway` is not let in to a paper limited to A and B (kernel/record/src/rows.ts:405-413). Case: a table made in A; a run over A proposes from it; B is then kept from AI; another run over A looks. With A's row alone it is told the proposals (`hadRead`, read.ts:203); with B's row it isn't. Cost: a member of A alone loses the words of a table made in A too. That falls under decision 2 and goes with it.

The whole of it in `names`, src/named.ts:71-75:
```ts
if (isHeld(id)) (isDocument ? documents : things).add(id);
else {
  for (const one of limitAsGone(id) ?? []) work.set(`${one} ${id}`, { project: one, what: id });
  if (isDocument) { gone ??= goneLately(); if (gone.has(id)) documents.add(id); }
}
```
Mend the comment at named.ts:72 ("no word of the answer is of it"), and those of `Known` and `IdStands`, to say why.

**C3. Order: with claude/br-table-gone or before it, never after.** Rows are kept once, at the reading (`rest`, read.ts:39), and nothing adds to them later. Words told between the two merges would stay open for good. Simplest: this branch stands on that branch's tip (87064362a8 is both), so the commit goes into the same pull request. The mend itself needs nothing of that branch (`wholeRestriction` is in the record already), so it could also go to main alone first.

## The limit of items 1306 to 1313, plainly
- No file of slice/assistant, answer-check, run-kinds, found/ai-gate or fleet/agent changes.
- **The AI that read the table is told the same.** Its reads, its restart, its citing and the turns given back to it go by rows of sort `document` alone: using.ts:166, read.ts:223 (`lostFrom`), composed.ts:98, carried.ts (`mayHaveTold`), asking.ts:115 (`tellable`). A `work` row is asked in none. An AI's find can't name the paper by it either (finds.ts:82 takes documents and things).
- **Another run is told less:** one that may not see A no longer hears of proposals made after such a reading. For tables this takes nothing away from what main does: before br-table-gone nobody read such a table. For papers named outright (decision 3) it does change what main tells another run: it stops showing it a hidden project's words. Taken strictly that is "what an AI is told"; the judge is the standing one and only withholds. I hold it within the rule; **the coordinator tells Arch in one line, with decision 2.**

## Can hidden words still be learned? Path by path
- **The notice's own proposal is indeed wrong,** as the paper says. The document "whenever it went" refuses the AI (using.ts:166), and `thingsSeen` answers `gone` even to who could see it (slice/project-stances/src/seen.ts:38-48), which read.ts:171 takes as unseen: A's members would lose it too. The notice's first proposal, the projects, is right.
- **Showings, lists, counts, the login address, earlier turns, finds:** all by `seeing` over the rows. Closed.
- **A case's public text:** better than before. `proposalsRead` and `findsAgainst` now give the gone paper's id (finds.ts:246), so `mayTellOf` (slice/case-checks/src/left-out.ts:261) refuses to tell what rests on it.
- **A project opened to the team:** closed. The row's `what` is the gone paper's id, which can't be judged, so `tellsOfSource` is `true` (slice/case-signing/src/thinking.ts:70-77, 207). So `what` must stay the PAPER's id, not the table's key.
- **A table over a table, a draw, a set:** a set takes ids only (sets.ts:142), a draw goes through its frame (resting.ts, `whole`). A calculation is a thing, judged at each showing, following gone papers since b3a5aaf4f1. Closed.
- **Several ways to one table:** a gone way is dropped only where a held one stays, and every held way must then be seen (named.ts:33-37). Too strict at worst.
- **Limited, then gone:** the last limit stands for good; only a live bundle is released or widened. **Open, then gone:** no row, rightly. **Released, then gone:** `null`, open, rightly.
- **Joins A later:** sees the words, as they would the paper's tombstone and the table (`expungedSeen`). Right.
- **A purge between keeping and telling:** the row holds the project itself, so it holds on. A's members keep the words; nobody else gains any.
- **Read within the hour:** the AI is refused, as today; the rows of `work` stand beside.

## The decisions
1. **Projects kept, not the paper: agreed.**
2. **Several projects: agreed for now, but not as a remark in the description.** Whoever is in only some of them loses words that they may have: a run's own member too, who may open the table and is told `no_longer_seen`. It errs toward hiding, as the rule bids where it can't be told. The exact way lies in slice/assistant or run-kinds ("any one of these"), closed by 1313. **Raise a flaw notice on slice/assistant's item, waiting for that design,** naming C2's case. Don't build read.ts:171 or finds.ts:82 now.
3. **Gone papers named outright: agreed, the same fault.** An answer that names one may carry a leg's note or a reason that quotes it, and is open today to who left. It is the same line; narrowing to keys would take more code. A gone limited norm comes with it.
4. **The hour stays: agreed.**
5. **Purged: overruled,** C1. Answers naming a purged paper stand as on main: an older matter of `arfayn`, not of this notice.
Section 8's "rows from before": for papers named outright they may exist and can't be told apart now. Say so in the description, with the notice of decision 2.

## The cases to test
app/plane/test/named.test.ts, plain, made-up `Known`; `pnpm once` on it and on tools.test.ts:
1. a table by its key, its paper gone long ago and limited to A: `work` has A with the PAPER's id; `documents` and `things` don't have it;
2. the same, not limited: nothing of it anywhere;
3. limited to A and B, the table made in A: rows of A and of B for the paper (C2);
4. gone within the hour and limited: `documents` and `work`;
5. named outright, and a gone limited norm: as 1;
6. a paper still held and limited: `documents` alone, `limitAsGone` not asked;
7. `namedInPublic`: `work` empty.
The paper's case 5 (`[]`) and its "A alone" in case 3 go. test/tools.test.ts:22-30 gains `limitAsGone: () => null`; its old cases hold as they stand. app/plane's suite once, by the reader.
