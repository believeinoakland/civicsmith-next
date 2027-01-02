# What tells how a norm stood names a paper by which the event behind it was known

Read in /home/user/sm-b28-join-screen at 063806372, by reading alone: nothing was run, no line of the mend has compiled. Paths are under packages/. (P) is Port's package. Mends the third part of nj1rr41cy (forceBehind.md); its parts A, B and C stay open.

**The flaw in one example.** Vote E1, known by paper P1 of project A, binds the office to order N, recorded on Monday. On Tuesday E1 is joined with E2, which everybody sees by P2. Ann, of A, makes a table on Wednesday: "overridden by N". It names the event, and not when N was bound by it. `restSeen` (datasets src/stated.ts:59) asks whether Bo knew the event by Wednesday. He did, by P2, so he reads the table. His own read of the duty says "in force", since norm-binding asks by Monday (src/state.ts:142).

## 1. The question, asked of the whole code
Searched: every use of the reads of norms and norm-binding (`inForce`, `versionInForce`, `overridesAt`, `relationsAt`, `takenBack`, `binds`, `bindsWithout`, `bindingTurnsOn`, `mayEndBy`, `adoptionsOf`, `normHeld`, `ruleStands`, `standsOn`), of `lineSeenBy`, `eventOf`, `eventDocuments` and `knownBy`, in src/ of substrate, slice, ui, app and fleet.
**What is asked with the reader's own sight is right already**: norms and norm-binding ask `knownBy` by the row's time (norms src/state.ts:184, norm-binding src/state.ts:142). What is wrong is what ONE call read and ANOTHER is told, or what the whole record read.

| # | Place | Who would read what |
|---|---|---|
| notice | obligations src/force.ts:193 `forceBehind`, src/displaced.ts:85 `bindingBehind`; by src/stands-on.ts:72 `takeAnswer`. Read by datasets uses.ts:161, occurrence-acts.ts:159, 171 | Bo reads a table's "covered", "overdue", "not owed", by what bound N (adoption, reliance), an override's end or a line that only A knew |
| 1 | The same function, for what the notice doesn't name: a law's own start, end and enactment (`startOf` :247, `endOf` :254; `basis.enactment` is named nowhere), a repeal or amendment (`takeAct` :264), and a vote that took one back (`takeUndoing` :295) | The same, of a law begun, repealed or restored by E1 |
| 2 | obligations src/rule-stands.ts:115 `ruleStands`, its `on`; read by analysis src/compute.ts:581, 585, 604 | Bo reads a calculation's "met", "not met" or "not throughout" by how the limit stood for A |
| 3 | obligations src/rests.ts:448, by `forceSeen` (force.ts:504): the word on the source kept with a recorded change | Of a change recorded after the joining, Bo may be given the kept word and not his own. Which readings are told the change is right: each is derived with its own sight (transitions.ts:599) |
| 4 | analysis src/stated.ts:121 `inForce`, with `happened` :103: start, end, amendments, votes taken back | Bo reads a calculation's "binds", so "not met", by a law in force through E1 |
| 5 | analysis src/stated.ts:263 (lines), :275, :276 (adoptions), :286 (reliances) | The same, by what bound the body |
| 6 (P) | determinations src/above.ts:127 `hearsLine` | A line bounded by E1 moves how a body above binds: "the norm reads otherwise". Known already (b28-joined/rest.md, weight 4) |
| 7 (P) | determinations src/changed.ts:384 `opened`, over what src/grounds.ts:111 pinned with the whole sight: `openTo` asks of each ground its facts and norms, and a norm's own start and end are no fact | E2's day moves by an open paper: Bo reads that what the norm rests on has moved, though to him the norm's start is not stated. Weight 3 |
| 8 (P) | norm-answers src/list.ts:744 (and :107): an event counts where EVERY paper of it does, those joined in since too | Never firmer: a project's "binds" turns "undetermined" once a hidden event is joined into its open one. Weight 3 |
| 9 (P) | case-checks src/bound.ts:81, 91, 96, 98 (`ofEvent`) | The same, on a case's draft. Weight 3 |

So nine beyond the notice: five ours, four Port's.

**Looked at, nothing to mend.**
- success-records (P) src/rests.ts:70, counsel-packets src/stood.ts:97, filings (P) src/blanks.ts:129, 178, analysis src/limits.ts (`EVT`, `LIN`): each names or asks for all papers of the event, P1 among them, so it only errs to silence.
- obligations src/whom.ts:169 `limitsBehind`: takes the limits of every paper of the event, by `limitsOnce`; norms src/inforce.ts:277 (`normHeld.ended`): asked with each sight that sees the norm.
- datasets src/class-of.ts:257: asks `knownBy` with the line's time. determinations `hears`: goes by the feeds' own sight, which has the row's time.
- ui/ and app/plane: the searched reads are asked there with the reader's own sight, through operations; pages were searched, not read to the end.
- A determination doesn't read `standsOn` itself; it is reached only through a table or a calculation that it cites, and by 6 and 7.
**Who reaches it.** On main nobody by a page: no page joins events; the operation (`merge_events`) is there for a direct call. The rest stands in pages already: adoption, reliance, override, relation and freezing are operations of ui/subjects (src/ops.ts:321, 322, 387, 397, 399, 405). So all of these are open the day the joining screen is there.

## 2. The mend
**One more paper is named, where the event was joined, and only there:** one by which the caller knew the event as the thing behind the norm was recorded. `boundsKnown` (obligations src/lines.ts:170) does this for a due date's lines already. Any one way to know it is enough, the most open first. No event joined: nothing changes, byte for byte.

**substrate/norm-binding**: one read, in contract.ts and src/binding.ts. `bindingTurnsOn` and its type stay.
```ts
/** The events that these facts name, by the ids kept, with when each fact was recorded: for who asks `knownBy` of substrate/time. Internal: it applies no sight, and no id of it is named to anybody. */
export const factEvents: (bindings: NormBindings, facts: readonly BindingFactId[]) => readonly { readonly event: EventId; readonly at: Instant }[]
```
**substrate/obligations**, no signature of the contract changes:
- src/event-keys.ts, beside `openFirst`, out of `boundsKnown`, which then calls it: `waysKnown(state, ctx, event: string, at: Instant | null): readonly (readonly Id<string>[])[]`, `[]` for an event with no other joined into it.
- src/displaced.ts: `bindingBehind` also answers `kept: readonly { event; at: Instant | null }[]`: of each line `lineSeenBy`'s `events` with its `at`, and `factEvents` of all `facts`.
- src/force.ts: `forceBehind` gathers `kept` beside `events`: of a norm its start, end and enactment with `Norm.at`; of an act `Relation.at`; of an override `Override.at`; in `takeUndoing`, wherever the undoing counts, the norm's own events, those of each act on it and of the law that did it, and of `next` and `link`; and all of `bindingBehind`. At its end, once `documents` is whole: for each pair, if no way of `waysKnown` lies in `documents` already, its first way is added. **The answer's shape is as before**, so `standsOn` (notice, 1), `ruleStands` (2) and the recorded change (3) are mended by that one place.
- What is only passed over (`takeDay`, `takeDayOf`) needs none: whoever isn't told of the thing at all reads the same.

**substrate/analysis**: `happened(id, at)` in src/stated.ts also holds `knownBy(time, ctx, id, at)` as a statement that any one way tells (`#hold` takes that), for a joined event. `at` comes from `Norm.at`, `Relation.at`, `Adoption.at`, `Reliance.at` and the line; the enactment of a norm taken back is named too. `AnalysisStart.lineSeenBy` answers `at: Instant | null` beside `documents` and `events`; app/plane src/compose.ts:1815 passes organisations' whole answer, so no line changes there.
**Why nothing smaller serves, held against the code.**
- *By the public reads of norm-binding alone:* `adoptionsOf` has `at`, but is asked by norm, and a `BindingFact` of another edition (binding.ts, `others`) doesn't say its norm; reliances are answered only by `whomItBinds`, an operation, while `standsOn` answers in the same turn.
- *`at` inside `BindingTurnsOn`:* determinations (P) keeps that type in each pin (src/norms.ts:86, standing.ts:70), and the literal at norms.ts:88 would need the field. It would put events and times into kept pins, and touch Port.
- *Every paper of the event, by `eventDocuments`:* fewer lines, but it keeps a table from whoever knew E1 by one paper of two, and from Bo also where the fact was recorded since the joining, which he is told.
- norms needs nothing: `Norm`, `Relation` and `Override` have `at`. (It couldn't take a line: 9 bytes are left.)
**Columns and migrations: none.** `Rests` of a table, `rests` of a calculation and `force.by` of a change are lists of ids and take one more.

| Contract | Bytes now | After, about |
|---|---|---|
| norms | 99,991 (over 98,000) | same |
| obligations | 99,635 (over 98,000) | 99,720: `standsOn`'s comment says it of the events behind the source too |
| analysis | 99,610 (over 98,000) | 99,650 |
| norm-binding | 87,900 | 88,650 |
| time / organisations / datasets | 94,586 / 74,053 / 85,448 | same |
| (P) determinations (over 98,000) / norm-answers / case-checks | 99,899 / 94,045 / 80,403 | not touched |

## 3. What is then said
- **Of a government, to who knew only E2:** the table or calculation is not shown, as one that rests on any paper they can't see; nothing says why. The duty's own page gives their own reading, as today. A recorded change gives them their own word on the source. Never "in force" or "not in force" by E1.
- **To who knew E1:** as today. **Of a fact recorded after the joining:** told to both, as norms tells it, since either paper is a way.
- **A table, calculation or determination made before the joining:** reads as before to the same people: `restSeen` asks by its own time, at which Bo knew E1 by nothing.
- **After a parting:** one made while joined still names P1, so Bo still isn't told. Ann reads it while she sees the event it names and P1. Who sees only the event that was parted off loses the table, as today; it is never said otherwise.
- *Tradeoffs:* whoever knew E1 by another paper than the one named isn't shown the table (the same as ruling 13 of pr-j2.md). Where the maker saw only E2 and the fact was recorded since, who sees only P1 isn't shown it either.

## 4. Cases, sizes, suites
**Old cases made untrue: none found.** No old case of obligations, datasets or analysis joins an event that a norm, a relation, an override, an adoption or a reliance goes by (looked through each file with `mergeEvents`). One support changes for its type: analysis test/workers/support.ts:770, `at: null`.

New, each in a small file of its own:
- obligations `force-joined.cases.ts`: (a) what adopted the displacing order before the joining: P1 is in `standsOn`, and Bo's own read says "in force"; adopted after, P1 is not needed; (b) the same of a reliance, and of a line by which it binds; (c) of an override's end; (d) of a repeal, and of a law's own start; (e) of a vote that took the repeal back; (f) by two papers, the most open is named, and none where one is named already; (g) `ruleStands` names it; (h) a change recorded after the joining gives Bo his own word; (i) after the parting P1 is named still, and no event unjoined adds a paper.
- norm-binding `fact-events.cases.ts`: an adoption's start and act, a reliance's decision, each by the id kept and its time; an imposition and a record as outside give none.
- analysis `binds-joined.cases.ts`: a calculation by a law begun by E1, by an adoption, and by a line: Ann reads it, Bo doesn't; one made before the joining is as it was.
- datasets: one case in `uses-joined.cases.ts`'s manner, a frozen table whole, from `standsOn` to Bo's refusal.
**Lines, estimated:** code 110 (norm-binding 30, obligations 55, analysis 25); cases 330.
**Suites due:** norm-binding, obligations, analysis (changed); datasets (reads `standsOn`, with its new case). Types of whatever imports these, app/plane among them. edge/words: no new code, no operation, so nothing. obligations' CLAUDE.md lines 39 and 61: one clause each.

## 5. The landing
**May go in the same landing as item 1396:** norm-binding, obligations, analysis, datasets (a test alone). claude/br-rest-after changes no file of packages/substrate. It must be there no later than the joining screen; before it is as good.
**Must not touch:** every package of Port's (determinations, norm-answers, case-checks, success-records, filings); counsel-packets, which 1396 changes; norms (9 bytes left); time; edge/words; app/plane.

## 6. Questions to Arch
1. **Places 6 to 9 are Port's.** Recommended: 6 in 1396 itself, one line (`knownBy(event, by.at)`, `LineSeenBy` has `at` now), since it tells. 7, one notice on determinations, to be mended before the joining screen, as it tells too. 8 and 9, one notice each: they never say more than is known, and the same happens today to an event that gets a second, limited paper.
2. **A sentence of canon.** Where J1's fold says under 8vc2p7 that what was kept by an id of a joined event is told to whoever knew it by then, recommended to add: "What was worked out from it since, as a table or a calculation, is told only to whoever could be told that." No other entry needs a word; p80hn5 stands.
