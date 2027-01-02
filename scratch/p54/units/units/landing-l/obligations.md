# substrate/obligations in landing L: `n2wjpvba6`, and what is left of `n47rpg6gh`

For Arch #49 and Port #54, 2 January 2027. By reading and counting alone, on /home/user/br-b2-joint 9f6447f675: no test, no type check, no code; nothing was closed, folded or raised for this package. Paths are under packages/substrate/obligations unless they say otherwise. S (origin/claude/sm-b35-s) changes nothing of this package, so the design opens the same once B2 is joined with it; /home/user/br-limit-confirm has this contract as B2 has it.

**In short.** One new item, `matchGoverning`, and nothing old changed: it can be settled now. The cause of a change and case 2 of `n47rpg6gh` are code alone and go with it. **Cases 1 and 3 can't be built in this package:** they need two things that `substrate/money` doesn't tell, and its contract has 5 bytes left. I recommend that they wait, with the reason in section 5. So `n47rpg6gh`, `nkzcjq4c2` and `nh4n3902f` stay open, and with them the bar on a page that adopts a binding or matches a payment.

## 1. Wrong today

**`n2wjpvba6`, weight 4.** A recorded change says by `cause` why a duty's state changed. Where a member matched an exception it says `source_changed`, "What it rests on changed.": `matchRests` (src/rests.ts:196) answers `null` for an exception, so `causeOf` (522) sees no match. And nothing tells at once which match governs; `occurrenceAt` does, but has to be waited for.

Who meets it: a member who reads a duty's list of changes; and `slice/case-checks`, which says in a case that an exception excused a duty. To tell at once whether a prepared case stands, `src/cited.ts` (566 to 584) infers the excuse from what the last change does *not* say. Two things escape it until the case is judged again:
- a member matched the time to another exception (the state is the same, so no change is recorded);
- they took the match back where the law had ended anyway (both changes say `sourceEnded`).

**`n47rpg6gh`, weight 2.** Its first text is met in B2 (`lostTo` in src/transitions.ts). Left are its cases 1 to 3, where the pass that records changes tells two readers alike who read otherwise. Nobody meets them yet: no page adopts a binding, matches a payment or ties one.

## 2. The contract items

| Item | New or changed | Used by | Due |
|---|---|---|---|
| `matchGoverning(obligations, ctx, obligation, occurrence)` -> `Match \| null` | **new** | nobody yet; `slice/case-checks` will | the package, and the 8 that take the contract whole: `edge/words`, `substrate/analysis`, `ui/find`, `home`, `matter`, `projects`, `question`, `subjects` |
| `Transition`, `TransitionCause` (25 packages by the forms), `Match` (25), `stateKnownOn` (9), `occurrenceAt` (16) | **untouched** | | |
| comments of `occurrencesFor`, `startedBy`, `dutiesEnded`, `transitionsOf`, `transitionsFor`, `stateKnownOn`, `changeSeen`, `changesAt`, `obligationsChangedAfter` | shorter | | none: a comment makes nobody due |

These counts are by package. Since item 1442 a test file is due only where it reaches the item, so it will be fewer.

```ts
/** Answers at once the match that governs an occurrence now for the call, one to an exception too, whatever else decides
 *  its state: as `occurrenceAt` has it in `match`, though nothing is owed for another reason, or a revision no longer
 *  gives the occurrence. `null` where none governs, the last was taken back, or the call may not see the obligation, what
 *  sets the occurrence off or what the match names. */
// canon:nee22w …   // canon:8vc2p7 …
export const matchGoverning: (
  obligations: Obligations, ctx: CallContext, obligation: string, occurrence: string,
) => Match | null = matchGoverningImpl;
```

**Why a read and not a field on `Transition`:** the field makes 25 packages due and still misses both cases above, since neither records a change.

**Why no new cause (`excused`):** `TransitionCause` already says "a member's match came to govern", which is so of an exception. A new code makes 25 due and says nothing that the read doesn't.

**Bytes.** The contract has 35 left. The item takes 906 with its import, and the shorter comments give 898 back, each saying what it said: **27 left** (99,973), measured on a copy. The whole change stands in `obligations-contract.diff` beside this file. Whoever builds it reflows two of the comments. What is asked of this package next splits it first.

## 3. The code

1. **The read** (src/named.ts or a file beside it, some 25 lines). `seenHeld`, else `null`. An event's: `eventNamed`, then `governingMatch` and `asStands`. Any other: of `matchedTo` the group kept under that key, then `governingOf` with `matchSeen`. Nothing is waited for. It writes no second rule: each of these is what `occurrenceAt` or `metBy` goes by already.
2. **The cause** (src/rests.ts, src/occurrences.ts, src/transitions.ts, some 15 lines). `Rests` gets `excused?: { version, exception }` beside `match`, which stays `null` for an exception, since much asks that (`lateStands`, `metSeen`). `causeOf` says `matched` where `excused` is there and is another than the last change had, at the place where it asks the same of `match`, so after the grounds, the amounts and the day that passed. `saidBy` hands it on. (reader) It stands in `met` beside `match` as the pass puts readings together (src/transitions.ts, `as` before `alike`), or two readers whose exceptions differ would share one row, and that would name one of the two for both. A change recorded before has none of it and stays as recorded (`ar2gpe`).
3. **Case 2 of `n47rpg6gh`** (`limitsOfMatches`, some 10 lines; the same for amounts in `liesFor`, some 20). One table read from two papers, of projects A and B: `documentUnder` names one, so whoever is in B alone goes by the reading of who sees nothing. Mend: of a payment with a figure of a table's row, no paper's limit is named; the match stands among the readings by its own name and time (`namedIn`), as one without a known limit does today. A call is then asked outright whether it sees the match (`ownOf`, src/whom.ts). It takes one of the four places that the paper's project took. Nothing is lost for `changeLimits`, which already takes such a change as seen by nobody. For amounts the key is the fact alone, with no time, and `liesTo` leaves out the figures whose key a reading lacks.

## 4. What is said, and to whom

**Of a government:** nothing new. The state stays `discharged` by an exception as today, and the change now says that a member did it, which is truer than "What it rests on changed." `matchGoverning` gives a member's word, with who, when and why; it never says that the exception is good law. Case 2 takes back a "late" that one reader was told wrongly.

**Who learns what.** The read answers by the call's own sight, and `null` covers alike: no such duty, a hidden one, a hidden trigger, no match, one taken back, one that names what the call can't see. An exception is seen by whoever sees the duty, whose sight takes the passage that the exception cites. Where a later match is hidden from Bo, he is told the earlier one, as `occurrenceAt` tells him.

**An AI:** the assistant reads `matched` in `transitions_of` in place of `source_changed`. No purpose changes, so what it is told grows by nothing. It is offered no new tool.

## 5. Cases 1 and 3 of `n47rpg6gh`: why they wait

**What they are.** Ann ties a payment of a table's row to an event, or says that two figures are one, before Bo can read the table. Where no paper's limit tells the two apart (hers is gone, or is open and was declared in a hidden project), the change is recorded once, by her reading, and told to Bo. In 1 the tie dates the payment; in 3 it gives the amount that sets the duty off.

**Why not here.** To give Bo a reading of his own the pass has to know
- **when** each such thing was done. `MoneyFact` names what a fact concerns, and not since when; only the op `readFact` tells a tie's time, and nothing tells it at once;
- **whether anybody came to read that table later.** Without that every tie on any table would make a reading, and only four are told apart, so real differences between projects would be pushed out. The worse fault;
- **how the figures read to such a reader.** Which are linked and what they concern is money's rule, and no set of projects gives that sight.

All three are `substrate/money`'s and `substrate/datasets`' to tell. Money's contract has 5 bytes left (99,995).

**The form, if Arch wants it.** No old item changes:

| Package | New item |
|---|---|
| `substrate/datasets` | `bindingsSince`: of a binding, when each of its adoptions was made, whoever sees it |
| `substrate/money` | the slot for it (`registerBindingsSince`); and `readApart(money, ctx, facts)` -> `{ acts: { fact, at }[]; since(rows): Money }`: what was done with these figures before somebody else could come to read them, and the handle by which every read answers as to one who came to read those rows just after the instants given |
| `app/plane` | fills the slot |

`obligations` then names a reading for each act by `[null, [fact], at]`, which `matchSeen` understands already. Some 120 lines in three packages and 150 of cases; money's comments have to give some 900 bytes, or it is split. Due: about a dozen packages. That `since` can be a handle is read from money's state (`slots.bindings`, `sourceSight`) and not tried.

**Arch: wait,** for the job that splits `substrate/money`, a job of its own right after L, with the split of `substrate/analysis` and before any job on a slice that would use either. The three notices stay open till then. (reader: the two texts of this section are on `n47rpg6gh`, and the reason on `nkzcjq4c2` and `nh4n3902f` too.) Weight 2; nobody can reach it until a page adopts a binding and matches or ties a payment, and the bar stands until then. Under item 1442 the reason has to be written at the notice. I wasn't asked to raise it; the text, for `canon notice substrate/obligations Transition <file> --kind flaw`:

> Case 2 is met in landing L. Cases 1 and 3 wait, and don't hold up a job above (harvest map §6 item 1442, reading 1): to tell such a reader apart the pass has to ask substrate/money when a tie, or that two figures are one, was said, and how the figures read to whoever came to read the table later. That takes new items there, whose contract has 5 bytes left, so they go with the job that splits it. Before a page adopts a binding, or matches or ties a payment. `nkzcjq4c2` and `nh4n3902f` stay open with them.

**One more, found by B2's reader and raised by nobody** (b2/left-judge.md, "Not mended", 1): a calculation that only project A sees, by an event withdrawn for A's people and still read by a paper of B. Who is in A alone is recorded "met" and reads "undetermined". `lostTo` goes by `outsiders`, who don't see the calculation. To mend it `substrate/analysis` has to tell the whole record's own read which events were withdrawn for somebody. That would be a field of `MeasuredEvidence` (25 packages), or a question of its own. It belongs at `n47rpg6gh`; it waits likewise.

## 6. Owed by the packages above, as notices once this is on `main`

| Package | What |
|---|---|
| `slice/case-checks` | asks `matchGoverning` in the project's own sight in place of what it infers (src/cited.ts 566 to 584), and marks the version and the exception. Only where it is so, so that no other mark changes |
| `edge/words` | `matched` reads "A member matched it to what met it.", which isn't so of an exception. In its place: "A member matched it to what met it, or to an exception that excuses it." |

Nobody else owes anything. `substrate/analysis` and the six screens are due only for taking the contract whole.

## 7. Cases (a small file of its own, `excused.cases.ts`)

1. A member matches an exception: the change says `discharged`, `matched`; `matchGoverning` answers it at once. Then another exception: no change is recorded, and the read names the other. Then it is taken back: `null`, and the change says `source_changed`.
2. The same where the law had ended before the duty was due: no change is recorded at any step, and the read follows each.
3. Ann matches an exception, then an event that Bo can't see: he is answered the exception, she the event. A duty that he can't see, and a key that never was: `null` both.
4. Two events joined: the read by either key that the call knew answers as `occurrenceAt` does.
5. Case 2 of `n47rpg6gh`: one table from a paper of A and one of B, a payment of it matched. Whoever is in A alone, and in B alone, is told "met"; who is in neither, "overdue".

One old case changes: test/workers/matched.cases.ts:189 expects `["discharged", "source_changed"]`, which becomes `matched`.

## 8. Readings for Bob to overturn

1. That an exception excuses a duty is told in its changes as a member's match, and not as something that changed by itself.
2. One who swaps one exception for another changes no state, so the list of changes has no new line; the duty itself shows the newer.

## 9. Questions for Arch

1. Cases 1 and 3 wait for money's split, or are built in landing L with money's comments cut? **Arch: they wait.**
2. The reader's finding in section 5: added to `n47rpg6gh`, or a notice of its own on `substrate/analysis`? **Arch: added to `n47rpg6gh`.**
3. **Arch:** `nqsh977ry` stays out of L, and the frozen table is weighed when `substrate/analysis` is split.

None for Bob.
