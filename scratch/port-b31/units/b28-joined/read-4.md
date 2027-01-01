# Fourth reading, narrow: b3cf71f2d1, cd7c45a49e, 249da9dcf6 on claude/sm-b28-keepers (head now 35bd5be490, pushed)
**SOUND, with one mend (calendar) and one rest that weighs 3 (limits changed after they were last kept).**

## 1. `seenOrGoneOf` with `null`, case by case (time/src/events.ts)
- **Expunged:** the record tells its limits still, so it goes by these. Right. An open one expunged: everybody. Right.
- **Purged, limits kept:** whom it was limited to, nobody else. Right; the case in known-by proves it.
- **Purged, open to all:** kept as `null`, so everybody is told still. Right; proved there too.
- **Event never joined:** most callers don't ask `knownBy` of it (`isAlone ||`), so nothing changes while the event is seen. Where its one paper is purged, who wasn't in its projects has no id of it any more (`idsSeenBy` is `[]`), as while it was held.
- **Purged, attested before the column, neither joined nor given a paper since:** nobody but who sees every project. No leak; an open paper's readers lose what was kept by it. So too in a copy put back from before the column.
- **Copy put back that knows nothing of the paper:** `bundle_unknown`, so it goes by what was kept. Right. If the list of projects couldn't be read, `focusOf` says `focus_unknown` and it would count as open to all: app/plane registers that reader, so not met.
- **Limited LATER than last kept, then purged: WRONG, weight 3.** Kept as open, so who was shut out while it was held is told again once it is purged. Example: open paper, event joined, paper limited to one project, purged.
- **Opened (or widened) LATER, then purged: WRONG the other way, weight 2.** Everybody who saw it is told nothing by it.
- Both need the limits kept as they change. The record gives time no hook for that (`restrictBundles`, `widenRestriction`, `releaseRestriction` only write the feed), and a purge clears the feed's rows and the limits in one commit without calling anybody. The mend is a consumer of time's over the feed, or a hook of the record: not small, so not made. **No code outside tests calls `purge` today**, so nobody meets it yet; it should be mended before anything does.

## 2. Where `keepLimits` writes, and its cost
- Every attestation of an event comes through `holdAttestation`, and every joining through `keepPieces`; both write. Parting and splitting only move rows, the column with them. Imported rows and testimonies rest on no paper and are passed over. A relation's attestation isn't kept: nothing reads it so.
- Not written as limits change (above), nor for a paper that is gone.
- Cost: each added paper reads every paper of that event once more, a few small reads by key for each, and writes only rows that changed. `rebuildWhen` goes through the same attestations in the same act already, and no read by a member pays it. By reading, not measured. An import of source rows pays nothing.

## 3. Export
- `attestation` is exported, so `limits` goes along: after a purge the team's copy still says which project's id a purged paper's id was limited to. Before, both the record's limits and that fact went with the purge.
- Harmless as I judge it: ids alone, no words; the row kept the paper's id already; no op answers it; analysis keeps `limited_to` in the same way; the record's contract tells a package that must know later to keep it itself; a purge of the whole store clears it. It is a tradeoff to state in the ruling.

## 4. The two smaller commits
- **cd7c45a49e: sound.** It asks by the same rule as organisations (`isAlone ||`), so both judge alike. Where the one way is a purged paper, `on` names that, and a table made so is shown to fewer, never to more.
- **249da9dcf6: sound.** `stated` stays inside the option's JSON and is answered by no read (`optionPut` and `dateShown` pick their fields); older options without it go as before; it names an act of the same plan; `asKnown` comes after `isNamedSeen`.

## 5. Mended: 35bd5be490, substrate/calendar (weight 2)
`isOpenPlacing` (src/placed.ts) asked `limitedTo` of the papers `knownBy` gave. Of a purged paper that is none, so for a member of its project a hidden placing counted as open to the team, and the count of what was late moved and differed by who asked (m3nb22). It asks `knownBy` with the sight of who is in no project now, which goes by what time kept. The case of the measure in placed-joined has the purge.

## 6. Open, obligations, weight 2, by reading alone
`limitsOnce(.., null, ..)` (occurrences.ts, asked by transitions.ts) means to count the limits of what is gone, but `limitedTo` has none of a purged paper: changes recorded after a purge may not make its project a reading of its own. Older than these three commits. I didn't trace what each reader then hears.

## Runs
Types of substrate/calendar green; `pnpm once` of calendar's placed-joined.test.ts once, green. No needless run. biome ci 0 errors.
Not run: types of calendar's users (no exported shape changed), package-keys, merged --dry-run.
## To run
As read-3.md says; calendar's whole suite is in that list already, and its code has changed now.
## For the folds
Time keeps whom an event's papers were limited to as of the last paper or joining, NOT as of the purge.
