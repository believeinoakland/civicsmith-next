What goes wrong: `mightSee` (`packages/substrate/organisations/src/removed.ts`) judges who may be told of a line that was removed by asking `purgedBundle` of the record first, and then takes a document with no known limits as open. In a copy of the team put back, the record doesn't know what was purged: `purgedBundle` answers false and `wholeRestriction` null, so a document that was limited to a project, expunged and purged counts as open, and a member who could never see it is told that a line went, with the ground, the member and the day. `seenWhenHeld` in `packages/substrate/people/src/sight.ts` does the same, and `packages/substrate/people/src/resting.ts` asks `purgedBundle` too (not followed).

What it breaks: `3d7khy`, `8vc2p7`.

What to do: as `wasOpen` and `passageToldOf` of `intake/withholding` do on claude/sm-b3-k: keep with the row of what was removed whether what it was seen by was limited then, and where nothing says so any more, tell nobody.

How sure: read in the code, 26 December 2026; the like in intake/withholding was shown by a run.
