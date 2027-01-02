# S, part 4: what ran, what is due, what is open

Branch claude/sm-b34-screens (tree /home/user/sm-b34-screens). origin/main was merged in (276 files, no conflict), because `pnpm once` stopped four files until it was.

## Ran
- Types before the merge: the nine packages and all that stands above ui/feed, 231 tasks, green. After the merge: the nine and what they need, 212 tasks, green. **Not run after the merge: what stands above ui/feed.**
- New files `test/reads-only.test.ts` in find, network, project-stances, understanding, ui/feed, ui/document, ui/intake, ui/projects, and ui/document's keeping.test.ts: each once, green the first time. No needless run. Five ran before the merge (find, network, understanding, ui/feed, ui/intake), four after it.
- After find's file passed, biome set two lines of its test support anew (format alone); types and that file were not run again.
- biome ci --changed green. `canon merged --dry-run`: ui/feed `RoutedBy` is covered by docs/engineering/slices/port/owed/b34-sight-screens.md; "not stated" are only substrate/datasets and substrate/obligation-forms (1418's).

## To run, once, at the joint
The suites of slice/find, slice/network, slice/project-stances, slice/understanding, ui/feed, edge/words, ui/document, ui/intake, ui/projects.

## Walked by hand, for an administrator who only reads
- find: every statement goes by `gated`; what isn't indexed yet by `holdsLimited` (three places in fresh.ts) before it counts against the bound or sets `unread`; `within` counts by `facts.seen` and `call.sees`; `bundleSeen`. Nothing in find judges a limit elsewhere. A project's focus gets its ids from slice/projects, whose eyes go by `thingsSeen`; I read that reader, not each of its callees.
- network: a change in the team's feeds, a record with its focus not said, a line gathered. The project's own feed stays by who sees the project.
- project-stances: `gate` stays by what is read, as the table in its contract says.

## Open
- The older sentence that says "the whole team can see it, unless you keep it to that project below" (`screen.add.account-apart-project`) stands above the note for who hasn't joined; the note beneath corrects it.
- ui/document: while the member's own projects are read, a waiting line stands where the act was at once.

After the first reading: slice/project-stances test/question-gone.test.ts ran once, green; types of it and of edge/words green. Its contract changed in comments alone. `account-apart-project` under Open is mended.
