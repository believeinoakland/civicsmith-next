On slice/docket-signing `docketOwes`, kind flaw. **Weight 2, untrue, in public, of an office. To be done before a first case is published (Arch #45, 1 January 2027).** Found by reading claude/br-1399-a (item 1399), not by a run.

An owner's entry on the public docket says that the team's record leaves an outcome of a published edition undetermined. Then the record bears that outcome out again: the paper is read, the agreement is given again, another paper is laid. The docket's last word on it is now untrue, and nobody is told. The same holds of an entry that says the outcome is shown otherwise.

Cause: `Owed` knows what an edition would have to disclose and the docket doesn't say. It doesn't know what the docket says and the record no longer has. `over` of slice/success-records gives nothing of an outcome that is borne out, so `othersOf` (src/owed.ts) has nothing to ask `answeredOn` about.

To do: each owner who may see the outcome gets a To-do that names the entry and the outcome in the words published, and says that the record bears it out again: take the entry back with a reason, or add an entry that says so. It ends once the entry is taken back, a later entry on that outcome stands, a newer edition is the newest, or the outcome is open again. Nothing on the docket changes by itself.

Mind: an outcome that an owner can't be told of (`null`) isn't borne out to them, so they read nothing of it, and never that it was (`8vc2p7`). slice/case-checks and slice/success-records have to tell "borne out" apart from "can't be told".
