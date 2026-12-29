# What went with an expunged document is told (`nedtcxjvg`): design

Read on claude/sm-b5-gone at 6ed0b0c02, and on origin/claude/sm-b5-slices and sm-b5-lastnotes. Nothing was run. `P/` is `packages/`, `S/` is `packages/substrate/`.
**In one line:** the kernel's one judge answers for a gone document too; the places 935 made stay the only places; whoever could see the document is told, on every ground alike; nobody else is told anything.

## 1. Told on main already, when a document is expunged whole

| What | Where | To whom |
|---|---|---|
| The document's own history: who, when, ground, reason, tombstone | `bundleHistory`, `P/kernel/record/src/reads.ts:107`, judged by `visible(... restrictionOf ...)` | who could see it |
| Its citers get the mark for a new look, in every scope | `flagDependents` `P/kernel/record/src/cascade.ts:73`; `cascadesSetOff`, `replayCascade` `cascade-feed.ts:49, 72` | who sees the citer |
| Other homes of the same bytes: ground and day; confidential, only who could see it | `isTold` `P/kernel/provenance/src/removals.ts:92`; `madeFrom` on receipts, by the digest unit | who may act there |
| A leg reads `gone` | `P/slice/question-reading/src/legs.ts:77-90`, `now.ts:238` | who sees the leg |
| A cause in reevaluation; words taken in understanding; a conflict loses its side; a prepared case says `material_not_in_use` | by `documentsGone`: `P/slice/reevaluation/src/feeds.ts` (`documents_gone`), `understanding/src/consumer.ts:95`, `contradiction/src/consumer.ts:104`, `case-checks/src/checks.ts` (`material_not_in_use`) | their readers |
| Feeds: norms, bindings, obligations, money, entities, time's moved dates | each `marks` of `S/*/src/expunged.ts` | packages above |
| A calculation that went | `staleSince`, by `couldSee` `S/analysis/src/behind.ts:129` | who could see all behind it |
| A line or a person fact that went, with ground, member, instant | `linesRemovedOf` `S/organisations/src/removed.ts:53`; `removedOfPerson` `S/people/src/removed.ts:96`; both on `ui/subjects` (`person.ts:169, 174`) | who could see it |
| A check's parameter: `sourceGone` | `citesSeen` `S/money-sums/src/citations.ts` | who could see it |

So whoever CITED the document is told. Silent are the fields read in it, and the older statement that counts again.

## 2. What the canon asks

- `tnxf4b` and its group (`e7h6gf`: "so nothing goes on resting on what no longer holds"; `aef3q8`, `cqpe2q`, `byg757`) speak of dependents. A fact here holds a cited passage, so the thing it stands on is a dependent.
- Item 931 (2), (3), (c) reads that for a letter: a note on the emptied field, and in the answer in which an older statement counts again. Its last line gives the same for expunged documents to this unit.
- `3d7khy` and `8vc2p7`: who could not see it reads what they would read had it never been entered.
- **Not asked:** the ground, the member or the document's name in the note; how much went (`m3nb22`); a note in a search; one of an undecided proposal; one on a list of the document's own (its dates, references, facts, tables), whose page is gone; a second word where section 1 tells already.

**The reading chosen:** the same places as 931, and no new one. Narrower ("only where a member cited it") would take code to switch the calls off, and leave "in force" standing untold. Wider (a page listing all that went) is asked by nothing.

## 3. Who could see a document that is gone

All of it is in the record already; no new table.
- Its deletion entry (`DELETIONS`) and its restriction as it stood (`RESTRICTIONS`, `RELEASES`) outlive the expunging, and `wholeRestriction` answers by them. Both travel in both kinds of copy.
- A purge of the document clears both, so **no deletion entry means nobody is told**. That holds in a copy put back too, where `purgedBundle` knows nothing: the hole for which organisations and people keep `BROUGHT` can't open here.
- A project purged since is in nobody's sight, so only who sees every project is told. Material kept away (`Sight.keptAway`) is judged by the record's own `visible`.
- The ground changes nothing: on all four, whoever could see the document could see the field; whoever couldn't would learn of a limited document. So `WentReader` (the ground of ANOTHER document's act) isn't asked for the document's own going.
- Three packages have written this judgment themselves: `mightSee` (`S/organisations/src/removed.ts:23`), `seenWhenHeld` (`S/people/src/sight.ts:38`), `seenOrGoneOf` (`S/time/src/events.ts:1137`). The one in people forgets `keptAway`, so a call from which a project's material is kept is told of a removal in it: mended here by asking the record.

## 4. Package by package

"Row stays": the emptied row keeps its document and its time, so it tells by itself, for past expungings too. "Mark": `keepRemovedNote` must leave one.

| Package | Silent today | By what it is told | Change |
|---|---|---|---|
| judgments | caption, number, description empty; older version's number | mark | `expunged.ts:55`: drop `if (went.went === "file")` |
| calendar | a definition's basis; a body's recurrences | mark | `expunged.ts:76, 117`: the same twice |
| contracts | passages, clauses, bounds, joins | row stays | `removed.ts:91, 97`: `sees` or could see. `:124`: `went` is 1 for a gone document also while a hold keeps the row |
| norms | bounds, declaration, relations; **"in force" again** | row stays | `removed.ts:88`: the guard `wentBefore` asks `wentAt` |
| time | an event's attestation, participants; an older day governs | row stays | `removed.ts:59` (`anyWent`): count by `wentAt`. `keepDatesNote` stays for files alone |
| money | facts of an entity, a set, a standing; an older standing governs; sums | row stays; mark for the parties, left already | `removed.ts:44` (`readsOf`): `originalsGone` becomes `wentAt`; on lastnotes `togetherRemoved` (`:136`): `sees` or could see |
| entities | identifiers, documents, naming, a relation's citation | mark, left already | `removed.ts:97` (`namedThen`): the same |
| organisations | lines, links, holder, sector; **an older holder or sector again** | mark, left already; sector's row stays | `notes.ts:140`: `wentAt`. `removed.ts:41` (`sawEvent`): by `mightSee`, which asks the record |
| people | facts; an identity claim | mark, left already; claim's row stays | `notes.ts:96`: `wentAt`. `sight.ts:30, 38`: could see, by the record |
| obligations | lists of an entity, why, occurrences, passages | marks, left already; versions stay | `removed.ts:235`: `wentAt`. `:51` (`sawEvent`): `sees` or could see |
| datasets | a table's standing falls back; an edition | row stays; edition's mark (sm-b5-lastnotes) | `keepEditionMarks` of `editions.ts` leaves its mark for a document too, and no longer drops those left; else nothing |
| money-sums | nothing: `sourceGone` says it | | `parameterRemoved` answers none once the document is gone, or it is told twice while a hold keeps the row |
| ties | connections, a chosen mention, a theme's members | marks, left already; rest stays | none |
| norm-binding | adoptions, impositions; **"binds" again** | row stays | none |
| analysis | nothing: `staleSince` tells it | | none; `figuresRemoved`, `targetRemoved` hand on by themselves |

`law`, `standards`, `interest-checks` and every slice hand on what they are given behind the same guard: no change. `slice/watches` neither (see trap 5).

## 5. The mend

**One holder of the fact: `DELETIONS` of `kernel/record`.** Set, instant and sight are read from it.

`kernel/record`:
- `bundlesGaveWay` (same name and type) answers also each bundle deleted of which no version is left: one more SELECT in `bundlesGaveWayIn` (`src/tombstones.ts:25`; `NOT EXISTS` on `VERSIONS`, which has its key on `bundle`). Every caller of it on main and on sm-b5-slices uses it for notes alone (searched), so every guard and every `IN (letters)` works at once. `deleteBundle` and `expungeHistory` reset the cache as `replace.ts:109` does.
- New `expungedAt(hold, bundle): Instant | null`: the deletion entry's instant where no version is left. No sight; internal.
- New `expungedSeen(hold, ctx, bundle): Instant | null`: the same where the call could see it as it went (`visible(ctx.sight, project, restrictionOf)`), else `null`.
- `originalsOf` and `originalsGone` stay as they are: `readBefore`, `readAt`, `holdsBytes` rest on them.

`kernel/passages`:
- `RemovedNote.went` is `"passage" | "document"`; the contract foresaw it. `document` stays the id, `on` the day the document went.
- New `wentAt(hold, document): readonly Instant[]`: each instant at which what was read there went, the files' and last the document's own. It takes the place of `originalsGone` in the note code of the packages, nowhere else.
- `goneFirst`: the document's own going counts for a thing read in it whatever its time, since `readAt` may date a row a millisecond ahead.
- `keepRemovedNote`: as now, with that; it leaves nothing where `place.of` is itself the gone document.
- `removedNotes`: `readIn` needs, of each, held and visible or `expungedSeen`; `seenBy` the package's `sees` or `expungedSeen`. A gone document's note is `{ went: "document", document, on: day of its going }`, one for each, whatever of its files went before.
- Two sentences of the contract turn (`:543`, `:559`), and `:396` on `files`.

### The cases

| Ground | Who asks | The thing's page or answer says | What stays |
|---|---|---|---|
| confidential; court order; lawful demand; unlawful to hold | could see it as it went | a document read here was removed, and the day; on a single value until it is read again, on a list for good | the row's or mark's ids and instant |
| any | could not | nothing | as if never entered |
| any, purged since, also in a copy put back | anybody | nothing | the mark, mute |
| any, and a hold on the store keeps the row | as above | the same words as once it is gone | the row |
| a letter of which a file had gone first on a confidence, a thing on a person or an organisation | could see the letter, not the document behind it | nothing | the mark |

**That last row is the one leak to guard:** what was read in the old file is still judged by its FILE's going first (`isToldOfParty`), although the letter itself is gone by now; a note on the later day would tell what was kept from them on the first. `passageToldOf` answers `false` once the letter's rows are gone (`forgetOwn`), so the order of the two tests is all it takes.

## 6. Units, in order: one branch, one pull request

Base: main once sm-b5-slices and sm-b5-lastnotes are in (the last changes `removed.ts` of money, datasets and obligations). Nothing merges before all four are done: with U1 alone, a held row tells and a removed one doesn't.

- **U1** `kernel/record`, `kernel/passages`. First; the rest build on its contracts.
- **U2** `judgments`, `calendar`, `contracts`, `norms`, `money-sums`. Beside U3.
- **U3** `time`, `money`, `entities`, `organisations`, `people`.
- **U4** `obligations`, `datasets`, `ui/subjects`, `edge/words`. After U2 and U3 (obligations asks time, norms and money). Then the join.
  - `removedSaid` (`P/ui/subjects/src/parts.ts:110`, or where the page units have moved it): of `went: "document"` one line without a link, however many, with the last day: "Something read in a document that was removed on {day} is gone from here." A new key beside `screen.subject.removed-from-letter`. On a person's or an office's page not beside the lists of `linesRemovedOf` and `removedOfPerson`, which say more. `test/unmet-types.ts:859` stays.
  - The assistant: in every `src/model-uses.ts` "names a letter from which" becomes "names a document from which", by one script, true of both. Typecheck, and the tests that compare such a text; no package's suite for that word.

14 packages change by their code (U1 to U3 twelve, U4 two), and the two of the page.

## 7. What mustn't be told

The ground, the member, the document's name or type, a count, that it was limited, or to which projects. Nor in a case, a seal, a stamp or a digest: the slices leave notes out by themselves (sm-b5-slices, "No note is kept"), and that must hold of the new value too. `tellsOfSource` (`P/slice/project-stances/src/gate.ts:140`) answers `true` of what it can't judge, so whoever a published case alone let in hears of no such document (`judgeable`, `P/slice/case-signing/src/thinking.ts:70`, finds none that is gone): right as it is.

## 8. Traps

1. **`isNewCopy`** counts rows of tables: none is added, and nothing is written at a start. Don't fill in marks for the past in a migration.
2. **`bundlesGaveWay` is no longer almost always empty.** After a team's first expunging, every guarded read does its work: `withRemoved` of norms (each in-force answer), `goneAt` of organisations, `claimsGone` of people. Use the set in SQL where the row names its document, as calendar and money do; in norms `isOf` narrows before anything is judged. `expungedSeen` is asked once for each document in a call (`once`). No new measurement; if a budget test on main goes red, that is the place.
3. **Contracts near 100,000 bytes:** organisations 99,994, money 99,988 (99,853 on lastnotes), norms 99,929, time 99,725, analysis 99,584. The meaning stands once, in `RemovedNote`; these five contracts aren't touched. To correct: `S/judgments/contract.ts:276`, `S/contracts/contract.ts:139`, and the heads of `expunged.ts` and `CLAUDE.md` that say "nobody is told".
4. **A mark must name the same instant as its row.** Both come from `expungedAt`; never take the tombstone's or the consumer's clock.
5. `slice/watches` (`meetings.ts:302`) works out coming meetings at each read once the set isn't empty, in place of those kept for the day. Right, and dearer.
6. `under` rows go after `remove`: a mark is left in `remove`, before `stays`, as calendar and entities do.
7. `heldOf` of people keeps its `file` test at `expunged.ts:104, 149`: of a document, organisations keeps what the line was seen by, and the claim's row tells.
8. A document deleted without its history expunged isn't in the set. No code does so to a document (`P/intake/capture/src/forgetting.ts:53-55` does both in one transaction).
9. An observation or another bundle expunged whole is in the set too. No package reads a fact in one, so it matches nothing.
10. This is live at once: expunging works on main, unlike `removePassage`. The page's line must land with it, or its link leads nowhere.

## 9. Tests worth writing

- `kernel/record`, `expunge.cases.ts`: one case for `bundlesGaveWay`, `expungedAt`, `expungedSeen`: open, limited, kept away, released, purged, one version expunged only; and purged and then put back from a copy.
- `kernel/passages`, `notes.cases.ts`: one case over the table of section 5: row and mark tell alike; who couldn't see is told nothing; a single value falls silent once read again; the leak of its last row.
- One row each, in the case that holds the like for a letter: judgments, calendar, contracts (a bound), norms ("in force" after the repeal went), money-sums (told once), time (an older day), money (an older standing), entities, organisations (an older holder), people (facts; one kept away), obligations (a list), datasets (an edition). Each asks before the consumer has run and after.
- `ui/subjects`: the line, once, with no link.
- None for ties, norm-binding, analysis, law, standards or the slices: no code of theirs changes. The join runs `resting` or its like of ties and norm-binding once, since the item they use behaves anew.

## 10. Decided, with tradeoffs

1. **The same places as for a letter.** *Tradeoff:* a long-lived page may carry such a line for good.
2. **One rule for the four grounds: who could see it.** *Tradeoff:* on the open grounds, someone who never could see it isn't told that a page lost something; they had never seen it there.
3. **No ground in the note, though the document's history gives it to the same people.** *Tradeoff:* one look more; one shape for all.
4. **The existing guard is widened, not a second one added.** *Tradeoff:* its name says less than it does; its comment says it. *Turned down:* a new item, which would touch 20 packages.
5. **Could see means: could as it went, judged by today's projects.** *Tradeoff:* who joined the project since is told too, as its history and `linesRemovedOf` do now; who saw it before it was limited isn't.
6. **Nothing is made up for the past.** Where rows stay it is told of earlier expungings too; where a mark is needed (judgments, calendar, entities, people, lines, lists) it isn't. *Tradeoff:* those stay silent; nothing left says what they were.
7. **`sourceGone`, `staleSince` and the two lists of removed lines and facts stay as they are.** *Tradeoff:* four shapes for one thing; none is told twice.
8. **`mightSee`, `seenWhenHeld` ask the record; the `BROUGHT` tables and `seenOrGone` stay.** *Tradeoff:* two tables that could go later.

## 11. For Bob

Nothing. Item 931 gave this unit its reading, and `3d7khy` and `8vc2p7` settle who is told.

## 12. Changed while U1 was built (these govern over the text above)

1. **Only `expungeHistory` resets the guard's cache, not `deleteBundle`.** A deletion keeps every version, so by itself it puts nothing in the set.
2. **`expungedSeen` is asked only of ids in the set** (`bundlesGaveWay`), and each document's instants are read once in a call. `DELETIONS` has an index on `(project, bundle)` (a second migration step; no table, no row, so `isNewCopy` is untouched).
3. **What stands fills a single value only where the call sees all it takes now.** A thing read in a letter that stands, but seen by a document that is gone, is shown to nobody; counted as filling the field it would have silenced the note of another that did go. The design was silent. Reason: `tnxf4b`.
4. **A document in `seenBy` that goes takes nothing and is never named**, as for a file. A package whose thing goes with such a document must hand it over in `readIn`.
5. **The order for a person or an organisation:** the going that took the thing is judged first; if that was a file's, `WentReader` is asked, though the letter is gone since (`3d7khy`). Only a thing that went with the document itself is told by `expungedSeen` alone.
6. **`goneOutside` isn't touched**: it asks who stands outside a limit, not who is told.
7. **`wentAt`: the last instant of a gone document takes whatever none before it took**, a row dated a moment (obligations: a second) ahead too. A comparison by time alone would miss such a row, though the kernel tells it.
8. **`removed_note` may be declared without `files: true`**, since a mark is left for a document as well. No package on main states `files: false`.
