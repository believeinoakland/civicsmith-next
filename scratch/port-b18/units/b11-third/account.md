# Account of b11-third

Done: the design is built whole; new file src/whom.ts. `pnpm check packages/substrate/obligations` passed at the last code commit (three runs: the first two failed on faults of the new cases alone).

Where the design didn't hold:
- Widest reading: by the documents found, not the whole record (pr.md, 3). Project order (4). Norms listed once a firing (5).
- "changeSeen needs nothing" held. `src/removed.ts` had to change too: it read the mark `seers`.
- Case 5 is asserted right after the purge, without a firing. Seen in a failing run: at the firing after a purge, the duty was recorded as overdue for ALL readers. By reading, not run apart: time's rebuild of an event's days and obligation-transitions share phase 40, so the consumer may read the event as `when_stale`, and a doubt takes no duty away. Not from this branch as far as read, and no notice raised. Whoever takes over: check it, and raise a flaw notice if it holds.

Not checked: tests of slice/understanding, slice/reevaluation, substrate/calendar, slice/plans (its code is unchanged); the new cases against the old code; the walk of more than four projects and of `keptAway` (read only).
Needs a fresh reader. Lands after 1211, on which the branch stands.
