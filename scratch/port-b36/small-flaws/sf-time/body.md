When two events are merged in `substrate/time`, the kept event now keeps what each attestation states of either: whom it concerns, its kind, and the larger event it is within. Before, only the kept event's own statements stayed, so a reader outside a limited document's projects could lose something that an open document said (`n43kgk34e`, `p80hn5`). A mend under harvest map §6 items 531 and 533.

- **What an event concerns, its kind and what it is within** are each held as one statement for each attestation, and a call reads them from the attestations it may see, as though the event held no others. The kept event's statements stand for whoever sees them; the absorbed one's stand for whoever sees only those.
- **When an event is.** An event showed no date to a reader who couldn't see its governing attestation, though they might see another that gave one. It now shows the date of the first attestation, in governing order, that the call may see. The grades of a relation's ends and of a concern follow the same rule.
- **Loops.** After a merge, neither event lies within the other. A longer loop is judged at each read, from what that call may see: of the statements that close it, the one attested last counts for nothing. `relateEvents` refuses a loop only where the caller sees it, so a refusal tells nobody of a limited document.
- **Dates that move for some readers only.** A re-import, a new governing choice, a merge, a split or a purge now sets off the cascade also where the date moves only for those who see less.

## How it was checked

- `pnpm check packages/substrate/time` passed (19 tasks) before `main` was merged in. The merge had no conflict, and `main` had changed nothing in this package, so nothing was run again.
- **No package above it was run or type-checked here.** No type changed, but what `Event.when` answers did, so `ci` is the first proof for the packages that read it.
- Three cases were added: the merge, the loop, and the date moved under a limited document.
- Some expectations changed. In `sight.cases.ts` and `search.cases.ts`, a reader who read `null` as an event's day now reads the day that an attestation they see gives. In `sight.cases.ts`, a reader after three merges now reads the `where` that the absorbed vote's testimony states.
- A separate check of the branch found five faults, all mended here. The key list is up to date.

## Contract changes, and who must act

Nobody must act; `canon merged --dry-run` raises no notice. Only comments changed.

- **`Event`:** whose attestation gives the when, the kind and the larger event, and what a loop does. `when`, and the attestation marked as governing, are now given to some calls that got `null` or none.
- **`mergeEvents`:** each statement is kept, and which of them stands for whom.

## Technical decisions, for harvest map §6

**An event is read from the attestations a call may see, and a merge drops none of their statements** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). It goes on from item 566. (1) What an event concerns and what it is within are held one row for each attestation, `within` in a table of its own, and the kind stands as a statement beside the status and the where. *Tradeoff:* one more table, and more rows for each attestation. (2) *Reading* of `m3nb22` and `8vc2p7`, as item 566 (a) has it for a day put off: where the governing attestation is hidden, the when is the first that the call may see, not `null`. *Tradeoff:* two readers may read different days of one event. (3) A loop is judged at each read, and the statement attested last gives way. *Tradeoff:* after a rare merge, whoever sees the whole loop may read the kept event within nothing, as the contract says. (4) Both `within` relations of a loop still show in exploration and search, each as a cited claim. (5) `event_when` keeps every day an event's attestations give, so that a move only some readers see sets off the cascade. *Tradeoff:* a cascade may flag what didn't change for most. (6) `event` and `concern` each have one migration, to today's shape. *Tradeoff:* a store made from an earlier `main` can't be opened; none is installed.

## Left open

- `Event` doesn't name the attestation for what it concerns, as it does for a participant. With that, `substrate/interest-checks` could say exactly when a result was found after a merge; today it gives the latest it may be, as its contract says. Owed by whoever next changes both packages, in `docs/engineering/slices/port/owed/sf-time.md`.
- What a merge on the old code already dropped can't be recovered. Nothing is installed.
- For Bob: no question.

## Known faults

None.

## Notices

**To be closed with this pull request:** `n43kgk34e` on `substrate/time` (`mergeEvents`).

**Lands past:** `nxztk9rnq` on `substrate/entities` (`vkn739`, the streets kept in the lists of what agendas name). It asks about the check for contact details in a person's name, which this branch neither changes nor touches.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
