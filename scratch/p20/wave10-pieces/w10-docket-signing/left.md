# w10-docket-signing, after writer 2 of 4 (part 1: an entry prepared; part 2: placed in public)

**Built** (packages/slice/docket-signing): bound are the declaration, PLACING_ID, DOCKET_SIGNING_READINGS, `startDocketSigning`, `prepareEntry`, `placeEntry`, `withdrawEditions`, `placings`. `CLAUDE.md` "How it is built" says what each file holds.
- src/state.ts: head = what goes through states, which one place answers each fact; `PLACING_MOVES`, `FILE_MOVES`, `SAID_MOVES`; `moved()`; `State` (`underHand`: placings a run is at), `armed`, `keep`, `runIn`, `isSession`, `owns`.
- src/tables.ts: storage for all parts, step 1, nothing merged: change a table in place, no migration. An append-only table takes rows by `append` alone.
- src/prepare.ts: `gather` -> `compose(state, ctx, signer, gathered, {day, own} | null)` -> `tell`; `ownCase`, `HELD_TO`, `entryRefused`.
- src/placing.ts, src/carrying.ts, src/placings.ts. Registered: `registerPlacings`, `docket-placing`.
- Tests: preparing, placing, placing-files; preparing-filings, placing-filings. support.ts: `prepared`, `placed`, `preparedAndSigned`, `unplaced`, `stoppedAt` (stops the instance at the nth asking after a key), `placedAside` (public docket's own steps), `standing`, `letterFiled`, `redacted`, `zipOf`, `filesOf`.

**slice/docket**: merged as of its part 2 of 3 (33b73ab03). Still `later` there and needed here: `weigh`, `mayPublish`, `filingFor`, `entryMoved`, `registerPlacings`, `restingReader`, `expungeFromDocket`. Merge origin/claude/w10-docket again first. Until then nothing of this package starts on the branch alone. To run what needs no filing: `run.sh <file>...` beside this note swaps in a throwaway stub of slice/docket's src/later.ts and puts the real one back (never commit the stub; refresh later.real.ts if that file changed).
- **Run over the stub, all pass:** preparing (8), placing (5), placing-files (2). Run them once over the real docket.
- **Never run:** all of preparing-filings (5) and placing-filings (3: a filing says what became of its entry; a receipt and a withdrawn response; expunging a filing stops its entry).

**For the next writers**
- Part 3: src/owed.ts `answersOwed` is `later`: a disclosure with `answers` throws until it is written, over the one function of `docketOwes` and `undisclosedOf`. What an entry answers is kept as it is signed and lands in `answered`; a run that goes on asks nothing of it again. An `answered` row whose entry is taken back counts for nothing: ask the public docket. A stopped row in `under_way` has `why` and `signed_again` (set once the same is public, by `sameAs`): the To-do "sign again" stands while `signed_again` is null; for a filing whose sender withdrew it there is none. No refused placing is ever a stopped row. `CONFLICTS`, `TOLD_*` are laid out for the consumers.
- Part 4: `deleteForCause` = `placeAtOnce(state, ctx, {asked, text, signature}, also)`; `also` is judged in the turn that keeps the placing and may return `deletion_moved` (widen `Refusal` with DeletionMoved). `armCaseFiles` after a deletion is done already, in the call and in `docket-placing`; `signedOf("deletion")` of declare.ts gives its parser's fields; `attested(name, parser, neverUndone)` declares it. `placings` shows `letIn` only from a `let_in` row in state `let_in`, with its reason from `REASONS` (`which` = `CASE-…#4`), and `destroyed`: write their cases with the deletion's; `SAID_MOVES`' walk too. A stopped deletion or withdrawal goes on by itself. In a copy put back `under_way` is gone: an entry public there without a `placed` row can only come of a copy made between two commits.
- The unit's page is docs/engineering/slices/port/owed/w10-docket-signing.md: each writer adds to it.

**Contract changes:** none in words; items bound. Dependencies more: found/signatures; for tests kernel/work, intake/sources. Users: none.
**Notices:** none of this package's own. Raised by part 2: `n1cpcbc4n`, a flaw of `dropCarried` of slice/publication: after a first try the bucket didn't answer, the file is said to be going (`file_being_destroyed`) for up to an hour though a later try accepts; so an owner whose listing was refused `files_unavailable` can't sign the same file again meanwhile. `n9w9wk5np` waits for `letMaterialIn` (part 4).

**Technical decisions, each with its tradeoff** (1 to 8 of part 1, 9 on of part 2)
1. A placing not placed stands in a table that never leaves; once public, in another, append-only. Reading `placings` takes two tables.
2. A new edition's entry concerns the edition before it. 3. One that ends standing, takes back or deletes a copy concerns the edition its earlier entry did.
4. `pointsToOriginal` is true only where the origin holds a web address or an archive copy is stated: "the agenda on the port's site" gives no warning.
5. A receipt fits any filing from outside that names a private person, a reaction too. 6. A document barred and deleted as unlawful too is `material_unlawful`, the bars as facts.
7. A refusal of slice/public-docket that names nothing tells the edition, entry or file the entry names. 8. A form refused in the owner's own words is `text_malformed` with the field; elsewhere a defect.
9. A call puts two parts of 5 MiB, so a file over 10 MiB is answered `going_on`; `docket-placing` puts as much a firing. Larger would hold a request longer.
10. Where the published files don't answer, the signer's own call is refused `files_unavailable`; one that already went on is tried each minute. The owner signs again rather than wait on an uncertain store.
11. Two runs are kept off one placing by memory of this instance, not by a lease in storage: an instance that ends takes its work with it. A run that hangs holds that placing until the instance ends.
12. A listing met by a withdrawal under way isn't refused but goes on, and stops (`entry_stale`) when that is public. Its signer may read `going_on` for a moment first.
13. A stopped placing's `why`: `entry_stale` where an act that never waits was placed, `filing_barred` where the words were expunged.
14. A placing whose number the docket already has an entry for no longer holds other listings back, though this package hasn't followed it yet.
15. A position of `placings` names the last placing shown and when it was signed, so it tells of nothing unseen.
16. "The same" for signing again is the filing in any of its three ways, or the thing on its case (holder, grant, entry, editions, what is deleted, what a disclosure answers, else its words): a disclosure reworded that answers nothing is another.

**For edge/words, app/plane:** new acts `place_entry`, `withdraw_editions` (both ask for the password), `placings`; the fact `why` of `signature_refused` (codes of slice/public-docket) and of `key_not_accepted` (kernel/credentials). Started after slice/docket, with the scheduler.
**Gap reported, contract left:** `EntryTold.persons` covers "the words the owner wrote", so nobody is told whom a filing's summary or an outcome's words may name. Recommended: "the team's own words" (q7x94s). Technical.
**Codes nobody meets:** `day_malformed` of `PrepareRefused`; `session_required` of ops comes before `not_a_session` on the acts. **Questions for Bob:** none.
**Told honestly:** part 2 opened four files of the new branch code of slice/docket (start, state, stands, later); nothing of the old docket.
