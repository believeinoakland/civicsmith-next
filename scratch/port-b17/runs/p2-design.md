# The second half of unit P: `substrate/norms` and `substrate/time` follow a letter whose file gave way

Prepared for Port B #4, 26 December 2026. Read, not run: no code was written and no test made. Code read at claude/sm-b3-y2 (941) for both packages, at claude/sm-b3-k 7ed30e8f4 for the kernel, at claude/sm-b3-p1 634d02141 for the first half. L is the letter; "old" is what was made up to the last instant its file gave way.

## 1. In short

- **Two workers, one after the other on one branch:** norms first, then time (section 6).
- **`n2mvhpshq` asks no code of time.** It is met by saying where the rule is counted (section 5).
- **Nine places for Arch** (section 3): one shape for all, that of `kernel/passages`. Four of them aren't covered by what Arch has decided.
- **norms' contract:** the shortening is enough (p2-norms-shorter.md).

**It starts only when all of this is so:**
1. 941 is on `main`.
2. The shared note and `ndy655zg6` both stand on claude/sm-b3-k. At 21:00 UTC neither did.
3. claude/sm-b3-p1 has both merged in.
4. Arch has answered section 3.

## 2. What is left of unit P, by item

"Must act" of flb2-k.md, for each package:

| Item | norms | time |
|---|---|---|
| `files: true`, `gaveWay` bound | to do. 941 has no `files` line at all, since it stands on `main`: the merge must put it in | the same |
| `held`, `marks`, `remove`, `elsewhere` by what went | `held` and `takeRows` over the eight tables; `tellGone` (941's) for a file too | `heldOf`, `settleGone`, `takeWords` |
| `stays` | `[]`: `under` is empty | `DATED_FACT`, `EARNED`, `STALE`, `DRAWN_FOR`: by whether the **fact** was read in the copy, not by the row's own time. `PASSAGE_ON`: by its attestation's time |
| reads ask `passageStands` | about 25 places in 11 files, nearly all by `state.sees(ctx, one.document)` | about 45 places in 14 files, most by `attestationSeen` |
| version judged against the live one at the write | **done already** (`settled` and `ask`, src/cited.ts) | to do: `mayCite` (src/citing.ts) asks only whether the document is in use |
| `gaveWay` told by `despiteHold` | name it in `normsExpungedUnderHold` | **no such feed yet:** `timeExpungedUnderHold` and its position, registered in app/plane/src/holds.ts. `gaveWay` alone, since the rest goes by the document's hold |
| the bundle | `takeFromBundle`, by `ndy655zg6` in both calls | none |
| comments, `CLAUDE.md`, the page | yes | yes |

### When a row was made
- norms: a norm's passages by `declared_at`; a fact's by `at`; `DETAIL_NAMES` and `PLACE_UNDETERMINED` by the fact or norm that `subject` names; a portion whose `at` is `null` counts as old.
- time: a dated fact by its own `made_at`, a passage beside it by the attestation's. An attestation stands only if both do.
- One helper in each `state.ts`, as calendar's `stands(passage, at)`. Everything else asks it (rule 12).

### Traps, norms
1. **An emptied passage of L would be seen.** Today `{ document }` hides because the document is gone. L stays, so `sees` says yes. Every read must ask `passageStands`, and none may reach for `extent` unasked (`find.ts` 374 to 379, `file-references.ts`, `named.ts`).
2. **A dead end for the member.** The index on portions is unique by norm and path, and `holdPortion` and `recordForce` count rows that nobody sees any more: `portion_held`, `force_held`, with nothing to withdraw. Count only what stands, and make the index not unique.
3. **`REWRITING` has no `until`:** the first file's removal takes the row, and a second mark then finds no bundle. p1's left.md, section 2, has the way out.
4. **`keptTexts`:** an old passage counts as the whole document kept, before and after it is emptied. What opens it is a new declaration read in the copy that `corrects` the old one; `passagesKept` does that already. An old correction opens nothing any more.
5. **`norm.json`** names old passages until it is rewritten. The file must be given to nobody meanwhile: checking the document alone would give it.
6. **`normHeld`, `endedBy`, `normsResting`** apply no sight and still must ask whether a passage stands.
7. **`normChangesSeen`** must go on telling whoever sees L that a fact went, though `factSeen` now says that it no longer stands. Its `Sees` keeps two questions apart: "stands" and "could be seen".
8. `text_versions` holds a digest of the version read. `without` sets it to `null` already; under a hold it waits with its row. Item 925 is kept.

### Traps, time
1. **`GONE` can't be used for L** (design, section 3): `datedInOrder`, `takenByPurge` and `takenAmong` ask `gave_way` with the time of the fact or the passage.
2. **Hide by the reader's sight at once, and derive the when anew only with the mark.** If `datedInOrder` left an old day out from the commit on, every `readEvent` would be `when_stale` until the next firing. `settleFirst` marks and tells before an act on the event, as it does for a document; the act for the mark is in `originalsOf`, and K inserts with `ON CONFLICT DO NOTHING`.
3. **The same fact read again from the copy has the old fact's id,** a digest of document, place, kind and value. Under a hold `holdFacts` would then answer the hidden row. The digest takes in the instant from which the present file stands, where one gave way; no other id changes.
4. **`sameAttestation` and `sameRelation`** would find the old, hidden row for what is read in the copy at the same place, and hold nothing new. They count only what stands.
5. **`markStaleRun`** marks a letter's old facts once its copy is read. It must pass them over, or the mark is taken for the copy's.
6. **A copy of the team put back:** `gave_way` never travels, so old rows that wait under a hold look alive, and marking them again would tell a second time. `gone_told = 1` counts as gone by itself. `timeRebuild` must not make a `PASSAGE_ON` row for an emptied passage: `sees` says yes to L.
7. **`eventMovesGone`** names only documents the record holds no more, so L would be left out and the move would read as an act's. Name L there, and say it in the comment, so that 941's count of "one document, one change" holds.
8. **`documentAttestation`** (src/proposals.ts) counts a document's dated facts, and takes the only one. Old ones don't count.
9. Undecided proposals are deleted and decided ones emptied by their own `made_at`.

### What calendar needs of time (p1's left.md, section 3)
- `eventListed`, `eventOf`, `eventOffs`, `datedFactOf`, `teamTime`, `attestationSeen` give nothing old, from the commit on: by the helper above.
- `seenOrGone` answers of an old attestation whether the sight could have seen it. **By reading, it does so already:** `documentsOnce` keeps the document, and `sees` says yes to L. One case in time's walk proves it; no change of contract.
- Then calendar's own walk can use the same event day again. p1 says that calendar itself needs no change.

## 3. For Arch: places where a fact goes with nothing told

*Ready to send. Arch has decided already: one shape, in `kernel/passages`: that something read from this letter was removed, and the day; on the empty field; only to whoever sees the letter; gone once a reading of the copy fills it; no ground, no other document. "As decided" below means that this covers it. Questions are the four marked ASK.*

> The second half of P, `substrate/norms` and `substrate/time`: where a member who sees the letter would find a fact gone. For an expunged document neither package tells any of it today.
>
> **`substrate/norms`**
>
> | | What goes | Read today as | Recommended |
> |---|---|---|---|
> | N1 | the norm's own text, the passage that cites it, a page searched; what the copy says of itself, the date it is current through; the version's basis; a part of its detail | left out, or `null` | **As decided,** by one note on the norm and not one on each field: they were all read at one time, and the contract has no room. |
> | N2 | a bound of its period | "not stated in the record", which is then untrue; the in-force answer gives that as its reason | **As decided:** the note on the bound itself, and on the reason that names it. Both optional, so no user must act. |
> | N3 | a portion, a force, a known-through day, an override, a relation, each a row of its own | the row is missing | **ASK 1.** There is no field left to carry the note. The same note on the norm it was about; for a relation and an override, on both norms, to whoever sees both. |
> | N4 | the effect of a relation: with a repeal gone, the repealed version reads "in force" | the answer turns, with no word | **ASK 2.** Leave the answer as it is for an expunged document: the note of N3 stands on the norm, and the feed tells it as withdrawn, so judgments that rest on it are marked. The other way: "undetermined" while the note stands, which would hold back answers the rest of the record bears out. |
> | N5 | the norm's place in a search | not found, for good | **ASK 3.** Found by what is left, without the passage. The same for a contract and a progression of the first half, which have this open. |
> | N6 | whether it is a measure | "its text is held and you may not read it" | Say "its text isn't held". No new code. |
>
> *The note on a norm doesn't go by itself:* a declaration is never edited, so what is read in the copy is a new norm that supersedes the old. The old one keeps its note, the new one has none.
>
> **`substrate/time`**
>
> | | What goes | Read today as | Recommended |
> |---|---|---|---|
> | T1 | what the letter said of an event that something else attests too: its day, kind, status, place, participants, a vote, what it concerns, the larger event, a day it was put off from, a relation | missing; or another source's day stands in its place | **As decided:** one note on the event, gone once something read in the copy attests it. That the day moved is told to what rests on it, as for an expunged document. |
> | T2 | an event that the letter alone attests | unknown everywhere: lists, timelines, search | **ASK 4, with T3.** It has no page left to carry a note, and an empty event would tell only that there was one. Tell it by T3's note; what rested on its day is told as ever. |
> | T3 | the dates read in the letter | missing from the letter's own list | One small read of time: the note for the letter's dates, gone once a date is read in the copy. The list is an array and has no field for it. |
>
> *Not told, recommended so:* a proposal nobody had decided goes, as it does for an expunged document, since it was never a fact; orders and sequences read "undetermined" or without the event, whose own note says why. *Told already:* the norm's own file reads withheld until it is rewritten.
>
> Whoever may not see the letter is told nothing, and nothing they read changes.

If Arch says no to one, the worker leaves that point and builds the rest; none of the four changes the storage.

## 4. How the note is known, without a second shape

- **No new table.** A row of norms and an attestation of time stay with the document's id. The day is that of the first giving way at or after the row was made (`originalsOf(...).gone`). It holds before the removal, under a hold, and after.
- **T3** alone has no row left, since dated facts are expunged. Before that, the hidden rows tell it; after, the tombstones of the table (`tombstonesFor`, `kernel/store`, by the document) with the letter still held. If the shared note comes with a helper for this, use that one.
- The type and what makes it come from `kernel/passages`. Its name and shape aren't known yet: read them on claude/sm-b3-k before the first line. If it can't carry a case here, change it there with Port B #3's word, and make none beside it.

### Where `nedtcxjvg` would take it up (a later unit, not this one)
The same helper, in its branch for a document the record holds no more:
- norms: `boundSeen`, `copySeen`, `basisSeen`, `heldSeen`, the detail's parts (`named.ts`), `portionSeen`, `forceSeen`, `knownSeen`, `factSeen`. Who could see the document as it went is answered by `seenOnce` (src/seen-once.ts, 941).
- time: `attestationSeen` and the dates of a document. Who could see it: `seenOrGoneOf` and `documentSeen` (src/moves-seen.ts).
- `3d7khy` comes in there alone: on the confidential ground only those who could see the document are told. A purged document tells nobody, in either.
- So the helper is best written with "why it doesn't stand" as its answer, and not only yes or no.

## 5. How `n2mvhpshq` is met (item 920, `9nx9n3`)

- **time counts no due date:** its contract says "What is due, expected or late is `substrate/calendar`'s". It holds the day something was received as a source states it, whether or not the office was closed, and no profile rule is read there. A proposed deadline names a rule, an event and an office, and no day.
- The rule is counted in `found/civil-time` (925, 934), and given on by calendar: `dueDateRun` (src/due.ts:237 on p1), which cites the entry. That an office is overdue only after the later day is calendar's too (`nyqcncy6a`).
- **So:** the worker checks that nothing in time moves a day of receipt (`dateGiven`, `eventDateHeld`, `teamTime`, the import of rows), says so on the page with these places, and adds no cite: no line of time would change if the entry did. The notice closes with 935.
- It is time's only open notice. norms' only one, `nxh1d8dm8`, closes with 941.
- `canon notices --below` for both names besides: `nnnrew9xp`, `nyvvgkc2t`, `nxxtarr6c`, `nedtcxjvg`, `nzqt6b68z`, `nnkv475yw`, `np0cg8nfd`, `ndy655zg6`. Whoever lands 935 needs Arch's word for those that stay open.

## 6. One worker or two: two

| | src | contract | tests | together |
|---|---|---|---|---|
| norms | 277 KB | 99 KB | 303 KB | 679 KB |
| time | 408 KB | 94 KB | 318 KB | 820 KB |

- About 1.5 MB: near 400,000 tokens only to read once, at four bytes a token, where a worker ends at 500,000 (BUILDERS.md, rule 5). A worker won't need every test, but time alone has about 45 places and its own table of states.
- Rule 2 says the same: a builder holds its own package alone. So did the design of K and P.
- **In one run:** `parts` of units.js, two writers on one branch and one page. Norms goes first, since it needs the shortening and `ndy655zg6`; time rests on nothing of norms.
- One blind checker reads both, as asked. If it comes back compacted, set `check` to `halves`, one package each.
- After its mends, a second blind reading, as for K and 941.

## 7. Tests

- In each package one walk of the states: hidden, held, removed, read again from the copy, a second giving way, expunged. In norms with a bundle and a feed; in time with an event that keeps another source, one that has none, and `seenOrGone`.
- Cases that hold what goes are changed. Nothing else is added.

## 8. Not checked

- The counts of places are from a search for the documents' sight, and not a list to work from.
- `substrate/norm-binding` and the others of 940 keep passages of their own, and are not in this unit.
- What the pages show of the note (`ui/subjects`, `edge/words`) isn't in P. Whoever builds the shared note should say whose it is.
- Whether a copy put back still has `originalsOf` for a letter was not followed.
