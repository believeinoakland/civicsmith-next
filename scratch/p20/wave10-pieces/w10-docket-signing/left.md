# w10-docket-signing, after writer 3 of 4 (parts 1 to 3 built; part 4 is left)

**Built** (packages/slice/docket-signing). `CLAUDE.md` "How it is built" says what each file holds. Bound besides parts 1 and 2: `registerLateDisclosures`, `docketOwes`, `undisclosedOf`, `citationsMoved`, `DOCKET_SIGNING_ITEMS`, `publishedLane`. Still `later`: `deleteForCause`, `letMaterialIn`, `settleFindingNumbers`, `numbersSaid`, `expungeReasons`, `signingExpungedUnderHold`; and the runs of `beforeDeletion` and `settleCaseNumbers`.
- Since the items lead to them, `beforeDeletion` and `settleCaseNumbers` are already **declared** in src/declare.ts with parsers and bound in contract.ts, but **not provided** in start.ts: part 4 provides them. `reasoned(name, parse)` declares an op of that rung.
- src/removed.ts is there for `beforeDeletion` too: `takenFrom(state, case, material, editions)` / `takenBy(state, entry)` give what a deletion takes (`Sought`), `holdersNow` its documents (`held`), `carryingNow` every public place that carries any of it (`stays`, with `cause`), `holderOf` who is told. `BROUGHT` has the document of each entry that carries a copy. `docket-late` tells of a deletion by itself, from the public record's moves: `deleteForCause` tells nobody.
- src/tables.ts: `under_way` gained `brings`, new `brought`, `to_tell`; `conflicts` is by candidate now. No migration.
- Tests: owed, citations, removed; owed-filings. support.ts more: `told`, `codesTold` (items), `stated`, `inConflict`. world.ts registers the published reader with intake/withholding.

**slice/docket**: merged as of its part 2 of 3 (33b73ab03; nothing newer was pushed at my end). Still `later` there and needed here: `weigh`, `mayPublish`, `filingFor`, `filingsOwed`, `entryMoved`, `registerPlacings`, `restingReader`, `expungeFromDocket`. Merge origin/claude/w10-docket first. `run.sh <file>...` beside this note runs what needs no filing over a throwaway stub of slice/docket's src/later.ts and puts the real one back (never commit the stub; refresh later.real.ts if that file changed).
- **Run over the stub, all pass:** preparing (8), placing (5), placing-files (2), owed (5), citations (3), removed (2). Run them once over the real docket.
- **Never run:** all of preparing-filings (5), placing-filings (3), owed-filings (1).
- **Can't be written yet:** that `undisclosedOf` answers as `docketOwes` does. See `njjmwtr9r`.

**For part 4**
- `deleteForCause` = `placeAtOnce(state, ctx, {asked, text, signature}, also)`; `also` is judged in the turn that keeps the placing and may return `deletion_moved` (widen `Refusal` with DeletionMoved). `armCaseFiles` after a deletion is done already, in the call and in `docket-placing`; `signedOf("deletion")` gives its parser's fields; `attested(name, parser, neverUndone)` declares it. `placings` shows `letIn` only from a `let_in` row in state `let_in`, with its reason from `REASONS` (`which` = `CASE-...#4`), and `destroyed`: write their cases with the deletion's, and `SAID_MOVES`' walk. In a copy put back `under_way` is gone: an entry public there without a `placed` row comes of a copy made between two commits; it then has no `brought` row either, so a deletion of its copy is known by its file alone.
- A rebuild: `kept`, `conflicts` and `to_tell` never leave, so a copy reads every feed from its start; `told_*` keeps anybody from being told twice. Judged enough by me, not tested.
- The unit's page docs/engineering/slices/port/owed/w10-docket-signing.md: add to it. Then src/later.ts goes.

**Contract changes:** none in words; items bound. Dependencies more: found/passages, slice/case-facts, found/signatures; for tests slice/citing, slice/question-reading, substrate/entities, kernel/work, intake/sources. Users: none.
**Notices:** none of this package's own. Raised: `n1cpcbc4n` (dropCarried, part 2); `njjmwtr9r`, a flaw of `conflictsToDisclose` of slice/contradiction: it refuses the context that sees everything, so `undisclosedOf` answers `whole: false` with no conflict for every finding, and slice/reevaluation can't be built on it. Whoever lands: its mend is slice/contradiction's, and nothing here changes for it. `n9w9wk5np` waits for `letMaterialIn` (part 4).

**Technical decisions, each with its tradeoff** (1 to 8 of part 1, 9 to 16 of part 2, 17 on of part 3)
1. A placing not placed stands in a table that never leaves; once public, in another, append-only. Reading `placings` takes two tables. 2. A new edition's entry concerns the edition before it. 3. One that ends standing, takes back or deletes a copy concerns the edition its earlier entry did.
4. `pointsToOriginal` is true only where the origin holds a web address or an archive copy is stated. 5. A receipt fits any filing from outside that names a private person, a reaction too. 6. A document barred and deleted as unlawful too is `material_unlawful`, the bars as facts.
7. A refusal of slice/public-docket that names nothing tells what the entry names. 8. A form refused in the owner's own words is `text_malformed` with the field; elsewhere a defect. 9. A call puts two parts of 5 MiB, so a file over 10 MiB is answered `going_on`.
10. Where the published files don't answer, the signer's own call is refused; one that went on is tried each minute. 11. Two runs are kept off one placing by memory of this instance. 12. A listing met by a withdrawal under way goes on and stops when that is public. 13. A stopped placing's `why`: `entry_stale` or `filing_barred`. 14. A placing whose number has an entry holds no listing back. 15. A position of `placings` names the last shown. 16. "The same" for signing again is the filing in any way, or the thing on its case.
17. An edition's disclosure is matched by the words of both sides; one of the finding's side alone by counting. A side worded otherwise than slice/contradiction words it is owed again: an owner is asked once too often, never too seldom.
18. How a conflict stood is kept from the feed for every conflict in the record, not only for published findings': more rows, and an edition published later finds its history there.
19. A standing entry that answers a conflict or a late key counts for every edition of the case.
20. A late disclosure or a conflict is answered only on the newest standing edition; on another it is `nothing_owed`.
21. A newer copy still being read, or held back at first, is tried every 10 minutes for up to an hour before the owners are told it can't be told.
22. A batch of files that came in is held against every document cited, 100 a firing, since no read gives the addresses of all a document's arrivals. Slower with very many published cases; bounded each firing.
23. The items of a stopped placing, of a removal and of a held document leave by the general "resolve"; their acts are options, since a kind takes acts or "resolve" and not both.
24. The published lane reads every published case at each asking.

**Gaps reported, contract left:** (a) `EntryTold.persons` covers "the words the owner wrote" (q7x94s): recommended "the team's own words". Technical. (b) `registerLateDisclosures`' since is taken as given.
**Codes nobody meets:** `day_malformed` of `PrepareRefused`; `not_a_session` on the acts. **Questions for Bob:** none.
**Told honestly:** part 2 opened four files of slice/docket's new branch code; part 3 opened src/items.ts and `conflictsToDisclose` in src/disclosing.ts of slice/contradiction, the items of slice/public-read, and src/handle.ts and days.ts of slice/steps; nothing of the old docket.
