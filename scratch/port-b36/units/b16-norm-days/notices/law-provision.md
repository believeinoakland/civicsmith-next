An exception, a definition or a reference recorded on "5" isn't read with "5(a)": paths are compared letter for letter (`at` in src/provision.ts). The provision is then answered without its exception, and nothing says so. Found by reading the code on main and on claude/ui-action, not by a run.

To mend, by `portionRelation` of `found/passages` (branch claude/sm-b16-norm-days, until it merges): one on a portion that the provision asked lies within counts as one on the provision itself; an exception where the paths don't settle it is read with the limit `related_undetermined`.
