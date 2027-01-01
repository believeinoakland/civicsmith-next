# First reader: SOUND after three mends (head: the commit after 686ddf6097)

Suite and types: `pnpm check tools/build-cache`, once, after all mends: 2 ran, 0 failed.

## Mended
1. bears/cli/beneath: only a task's OWN `.turbo/beneath` was looked at. A suite that declares another package's whole folder (`tools/world/**`) has that one's list in its hash too. A second run in the same checkout that writes an older list there between this run's writing and its hashing could leave a pass under a hash of the older contracts. The lists that no longer stand are now judged as changed files, by the same `onTask`. (Before the unit any replaced list dropped everything, so this was a new hole, a narrow one.)
2. bears: a type check above a package that declares a file of a third package outside itself: only documents were seen, not code. No package declares so for `typecheck` today. (New hole, not reachable now.)
3. single/cli: a failed test FILE was remembered though code behind a contract was edited while it ran, against the README's own sentence and decision 3. It keeps no wrong pass, but would bar the file on mended code. (Old behavior; the unit makes such edits usual.)
Also: a check program's pass is dropped when any package.json changed (it says which file an import is), also when put back.

## Looked at and found right
- Code behind a contract, edited while a test above runs: the hash holds the used items, not that code. A run begun a minute after the same edit keeps the same pass under the same hash, on main today. So the kept pass claims no more than any other. By README "The items a package uses" and item 447 it is acceptable. What does change: before, such a pass was dropped where the edit fell within the run. A failure is not remembered then.
- Edited, put back, deleted, added, renamed: by ctime and by the file coming or going. .gitignore, lockfile, root settings, unknown folders: all dropped. package.json / turbo.json changed in between: bears on all above it, so an old or new graph does no harm. A watch that throws: nothing kept.
- A hash not planned: any change drops it.
- The other test files of a suite: own process each; those a file names, or could name, are in its list.
- Lock: fcntl lock of the runner's own process, not inherited; BEGIN EXCLUSIVE writes nothing, so a kill leaves no journal. Watch, lists, plan, lookups are all taken anew after a wait. Ctrl-C while waiting ends it (no handler set yet). ci takes none. An unwritable .turbo throws before anything runs. `--no-warnings` stands in every script of package.json, so sqlite's warning isn't seen. No simpler thing is as sure.
- Nothing beyond the two changes: no option, report or check.

## Open before this unit and after it, not mended (no wrong pass made by the unit)
- A file created and removed again within one run is not seen; nor is what Git ignores (dist, node_modules: a hand-made change there).
- A holder that hangs holds all up; the message names its pid.
- Where `ps` is missing, a nested run would wait for its own ancestor for ever.
- tools/world-drafts/tsconfig.json refers to packages its package.json doesn't name (left.md): an edit to one of those during its type check used to drop the pass, now doesn't; its hash never counted them. To be mended in that package.
