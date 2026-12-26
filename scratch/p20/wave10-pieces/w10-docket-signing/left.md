# w10-docket-signing, after writer 1 of 4 (part 1: the ground, and an entry prepared)

**Built** (all in packages/slice/docket-signing): bound are the declaration, PLACING_ID, DOCKET_SIGNING_READINGS, `startDocketSigning`, `prepareEntry`. `CLAUDE.md` "How it is built" says what each file holds.
- src/state.ts: head = what goes through states and which one place answers each fact; data `PLACING_MOVES`, `FILE_MOVES`, `SAID_MOVES`; `moved()`; `State`, `keep`, `runIn`, `isSession`, `owns`.
- src/tables.ts: storage for all parts, step 1. Nothing is merged: change a table in place where your part needs it, no migration.
- src/prepare.ts: `gather` (waits) -> `compose` (waits for nothing; give it the day of the signed text, `null` for now) -> `tell`. `statementOf`, `lastDay`. src/originals.ts, src/platform.ts (utf8).
- test/workers: world.ts, support.ts (`prepared`, `unprepared`, `placedAlone`, `placedBeside`, `redacted`, `zipOf`, `filesOf`), preparing (8 cases, pass), preparing-filings (5 cases).

**For the next writers**
- claude/w10-docket wasn't pushed when part 1 ended: merge it first if it is there. `startDocket`, `restingReader` are `later` until then, so NO case of this package runs on the branch alone. I ran `preparing` whole, and of preparing-filings the case of the archive and the first half of the home case, with a throwaway stub in packages/slice/docket/src/later.ts (stubs for startDocket, restingReader, weigh, mayPublish; reverted, never commit one).
- **Cases not run on the docket's own code:** all of test/preparing-filings.test.ts ("a response goes whole...", "a response that names a private person...", "a document of the owner's own waits...", "an owner is told where an entry's address...", "a document deleted from a case as unlawful to hold..."), and preparing.test.ts once more over the real docket.
- Part 2: in the turn that places, call `compose(state, ctx, signer, gathered, day)` again and compare `text`: other text, a day before `lastDay` or after today, or `gather_again` = `entry_differs`. For `docket-placing` ctx is `whole()` and signer the row's actor. `compose` refuses a listing while any row of the case is `going_on`: leave out your own placing there (add a parameter). `Composed` has what `clearEntry` (`brings`), the file (`carries`), the filing (`filing.seen`), `printed`, `withdrawn` and `answers` need. `n` = 1 + the greatest of under_way and placed. `same` = a digest under `state.secret()` of what was to be placed. `registerPlacings`, `docket-placing` and the acts aren't in start.ts yet: `registrations` there is empty. Refused after it was kept: delete the under_way row, its `carried` row goes to `to_drop`. The walk of PLACING_MOVES and FILE_MOVES is yours; so is a case for `placing_goes_on`.
- Part 3: src/owed.ts `answersOwed` is `later`: a disclosure with `answers` throws until you write it, over the one function of `docketOwes` and `undisclosedOf`. Write the cases there: answers owed, `nothing_owed`, `otherLimited`. `ANSWERED` has one row per candidate (all those its signer couldn't see, where asked with `candidate: null`). `CONFLICTS`, `TOLD_*` are laid out for the consumers.
- Part 4: `let_in`, `numbers`, `reasons`, `expunged`, `under_hold`; the readings are `SAYS_NOTHING` for each table that travels; no table is derived, so there is nothing to rebuild but reading the feeds from their start. dependsOn names every package whose ops are called.

**Contract changes:** none in words; three items bound. A dependency more: found/signatures (`docketStatement`). Users: none.
**Notices:** `canon notices` lists none for slice/docket-signing (it has no key yet). From the pieces' page `n9w9wk5np` waits for `letMaterialIn` (part 4); the others are met as that page says.

**Technical decisions, each with its tradeoff**
1. A placing that isn't placed stands in a table that never leaves; once public, in another, append-only. Tradeoff: reading `placings` takes two tables.
2. A new edition's entry concerns the edition before it (`edition: newer - 1`). Tradeoff: none seen; the format says only "the edition it concerns". The first edition is `nothing_owed`.
3. An entry that ends standing, takes back, or deletes a copy concerns the edition its earlier entry did.
4. `pointsToOriginal` is true only where the origin holds a web address, or an archive copy is stated. Tradeoff: words like "the agenda on the port's site" give no warning, though a reader may find it.
5. A receipt fits any filing from outside that names a private person, a reaction too (the contract says "a filing"). Tradeoff: a reaction's receipt says that something was received.
6. Where a document is barred and was deleted as unlawful as well, the code is `material_unlawful`, with the bars as facts.
7. A refusal of slice/public-docket that names nothing tells the edition, entry or file the entry itself names.
8. A form that slice/public-docket refuses in the owner's own words is `text_malformed` with the field; anywhere else it is a defect and throws.

**Gap reported, contract left as it is:** `EntryTold.persons` covers "the words the owner wrote", so nobody is told whom a filing's summary or an outcome's words may name. Recommended: say "the team's own words" (q7x94s). Technical, on the unit's page.
**Codes nobody meets:** `day_malformed` of `PrepareRefused`. **Questions for Bob:** none.
