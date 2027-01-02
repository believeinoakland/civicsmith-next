# Blind reading of paper.md (what tells how a norm stood): this page governs over it

Read at /home/user/sm-b28-join-screen, 063806372, by reading alone; nothing was run. **Ready to build with M1 to M8.** My own three lines before the paper's mend: keep with each event the time its row was recorded; where the event is joined, name one way by which the caller knew it then; ask nothing new of the readers. The paper comes to the same.

## What holds, held against the code
- **The flaw.** `forceBehind` names ids without a time (force.ts `events`); `restSeen` (datasets stated.ts:59, analysis the same) asks by the table's time; norms (state.ts:184) and norm-binding (state.ts:142) ask by the row's.
- **One named way is sound.** In `idsSeenBy` a way's `since` comes of the attestation and the joinings, never of who asks. So whoever sees all papers of a way that counted for Ann knew the event by then too, and norms tells them the fact. Nobody reads the table and another answer on their own page.
- **Both directions, and a fact recorded before or after.** Kept by E1 or E2, E1 or E2 standing: `knownBy` walks both. Recorded since the joining, P2 is a way and comes first (`openFirst`), so Bo reads the table. Both events hidden: who sees neither is stopped at `eventOf`; who sees E2 alone, at P1.
- **Made before the joining:** P1 was the governing paper then, so it is named already (`attestedIn`, end of `forceBehind`), and the event is asked by the table's time. **After a parting:** P1 stays named.
- **Of a government** nothing is said by a hidden event: no table, or the reader's own word (`restsSeen`, rests.ts:448, falls to `own`). Nothing says why. The papers named reach only who sees all of them.
- **The times.** `madeAt` of norms is `declared_at ?? at`, the same as `Norm.at`, `Relation.at`, `Override.at`. The id answered (`knownAs`) differs from the one kept only for who didn't know that one, and they are told only by what they saw by then: asking by either gives a way of theirs.
- **A relation or an override whose event is hidden is hidden whole** (relations.ts `relationSeen`, facts.ts `factSeen`), so "what is passed over needs none" is true of them. A norm's own bound is not (norms.ts `boundSeen`: "not stated"); see M2.
- **"Nothing smaller serves": agreed.** `adoptionsOf` has no reliance and no other edition's adoption; `BindingTurnsOn` is kept whole in Port's pins; `eventDocuments` over-hides. I tried one the paper doesn't name, `knownBy(.., null)` with no time at all, which would spare norm-binding: where the hidden event is the one that stands, a fact recorded since would be kept from Bo, who may read it. So `factEvents` stays.
- **Places 1 to 9** are reachable and rightly described; 8 and 9 never become firmer (norms inforce.ts:64: an event left out is undated, not unstated). I found none missing in the list of callers of these reads; of those the paper cleared (success-records, counsel-packets, filings, ui) I read only parts.
- **Sizes** of all seven contracts are right to the byte. **No old case of obligations, datasets or analysis** joins an event behind a norm, and `lineSeenBy:` is made up in one place only (analysis support.ts:770). The withdrawn cases: see M1.

## Findings, and the mend as changed
**M1. Weight 6. The test for "joined" would change readings of events that were never joined.** `boundsKnown` (lines.ts:178) leaves an event out only where `event.ok`. Of one that the call sees only as withdrawn, or whose days are stale, `eventOf` isn't ok, so its papers are named though nothing was ever joined to it. Taken over into `waysKnown` as the paper says ("out of `boundsKnown`, which then calls it"), that adds papers for every withdrawn event behind a norm: to `ruleStands`, to `standsOn`, to `force.by` and to the `documents` of a recorded change, by which that change goes when the paper does. So "byte for byte" would be false. Instead, in src/event-keys.ts:
```ts
/** By which papers the call knew an event as something was kept by that id of it, the most open first; none where no other was joined into it. */
export function waysKnown(state, ctx, event: string, at: Instant | null): readonly (readonly Id<string>[])[] {
  const read = eventOf(state.time, ctx, event);
  if (read.ok && !read.value.aliases.some((one) => one.startsWith("EVT-"))) return [];
  const isJoined = eventIdsSeen(state.time, ctx, event as Id<string>).some(({ joined }) => Object.keys(joined).length > 0);
  return isJoined ? openFirst(state, ctx, knownBy(state.time, ctx, event as Id<string>, at)) : [];
}
```
**`boundsKnown` is not touched**: its own answer for a withdrawn event stays as it is. The two lines with `isJoined` are what answers "nobody loses a reading they have today". Old cases that hold it: event-withdrawn.cases.ts of obligations and of analysis, by the suites that run anyway.

**M2. Weight 4. Which events get a time: the whole list, by place in force.ts.** The paper's "of a norm its start, end and enactment" names too much in one place and is loose in others. One helper, `take(event, at)`: `events.add(event)` and `kept` gets `{ event, at }`. Used at:
- `startOf` and `endOf`, with the norm's `at` (so `takeShutOut` has it too, where whoever doesn't see the event reads "not stated"); `takeAct`, with the relation's; in `takeUndoing` the `start.event` of `later`, with `later`'s;
- the last line of the loop over overrides (`override.until.event`), with the override's; in the loop over `binding.provisions`, for `end`, with that override's;
- all of `binding.kept`, which goes to `kept` alone, since `binding.events` are in `events` already.
**Not** at: `takeDay`, `takeDayOf`; `one.event` in `takeUndoing` (the later vote: no time of ours, its papers are in `one.documents`); and `events.add(one.by)` for an override that was over. Of this last, whoever doesn't know the event isn't told of the override either and reads the same, so a way there would hide the table from who may read it. Where the override still counts, the last line of that loop names it.

**M3. Weight 3. The enactment (`basis.enactment.event`) counts only for a vote taken back.** It is used by norms in taken-back.ts alone: whoever doesn't see it reads the norm as everybody does, unless a later vote undid it. Named for every norm it would hide tables for nothing. So in `takeUndoing`, inside the loop over `takenBack` (none, nothing named), to `kept` alone and never to `events`:
- where `isTurning`: of norm `id` its start, end and enactment, and of each `actsAt(id)` its event and the start and enactment of `from.norm`, each by its own row's time;
- of `next` and of `link`, where given, start and enactment always: whoever doesn't know that the later vote enacted them reads the doubt.
Nothing where the vote is only passed over, or canceled and not turning: who doesn't know the first vote reads no undoing at all, as Ann does.

**M4. Weight 4. analysis, `happened(id, at?: Instant | null)`.** Three guards:
- a call without `at` (`one.event` of `takenBack`, twice) asks nothing: `null` would mean "before any joining" and name a wrong way;
- joined is told as in M1 (`eventIdsSeen`), also where `eventOf` isn't ok, outside of `if (event.ok)`;
- **ways that are none are not held:** `#hold([])` keeps a value that no statement tells, so the calculation would be hidden from everybody, its maker too.
The enactment is named as in M3, in the loop over `takenBack` after its `continue`, not for every norm.

**M5. Weight 2. `factEvents`** is as the paper has it: it reads the rows of `adoption` and `reliance` alone, by `fact.is`, so it takes `readonly Pick<BindingFact, "fact" | "is">[]` and needs no search through four tables; the ids as kept (`adoptionEvents`, `decision`), `at` the row's. Comment of `bindingBehind`'s `kept`: for a line expunged `at` is `null`.

**M6. Weight 2. Said in the description, not built.**
- The way's papers go into `documents`, so a change "nothing is owed" recorded since a joining goes with P1 when P1 is expunged, and the next pass records it anew where it still holds. So it did by the governing paper before any joining. Right.
- Where every way went by a purge, the one named is seen by nobody, and a table made then is hidden from all, its maker too. `openFirst` takes one still held where there is one. Silence, by arfayn; `boundsKnown` does the same today.
- Tradeoff as the paper says: who knew E1 by another limited paper than the one named isn't shown the table.

**M7. Weight 2. Fewer cases.** Keep in obligations `force-joined.cases.ts`: (a) with (f)'s second half in it, (b), (c), (d), (e), (g), (h), (i); drop (f)'s own town. Add to (c) one line: an override that was over names no P1 (M2). norm-binding as listed. analysis as listed, and in the case of the law begun by E1 a later vote that took it back, so that M4's guards are walked. **Drop the datasets case:** `uses-joined.cases.ts` proves that a named paper keeps a table from Bo, (a) that the paper is named. The datasets suite still runs, as `standsOn` changes behind its item.

**M8. Weight 1. Words.** `standsOn`'s comment (contract.ts:922): "the documents and events of the lines that its due date was counted by, and a paper by which the call knew each such event, **or one behind how its source stood**, where it was joined to another". Some 45 bytes. `AnalysisStart.lineSeenBy` gets `readonly at: Instant | null` (`Instant` is imported); app/plane needs no line.

## The paper's own decisions
| Decision | |
|---|---|
| One way, the most open, added at the end where none lies in `documents` already | agreed |
| The answer's shape stays; `standsOn`, `ruleStands` and the recorded change are mended by one place | agreed |
| `waysKnown` taken out of `boundsKnown` | overruled, M1 |
| Enactment beside start and end | narrowed, M3 |
| norms, time, organisations, datasets' code untouched; no column, no migration | agreed |
| Suites: norm-binding, obligations, analysis, datasets, once, by the last reader | agreed |
| Port's 6: in item 1396, `eventOf(..).ok` **and** `knownBy(event, by.at).length > 0` where it is joined; 7 to 9 one notice each, 7 before the joining screen | agreed: it tells, the others only fall silent |
| The sentence of canon under 8vc2p7 | agreed; asked of Arch through the coordinator |
**Lines:** norm-binding 25, obligations 65, analysis 30; cases some 260. Nothing in it is a question for Bob.
