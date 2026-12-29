## Left of A (start here)

Read `docs/engineering/slices/port/owed/act-named.md` on the branch first, then this.

**Point 4, the screens, isn't begun.** What was found while looking:
- `ui/matter/src/things.ts` `eventNamed`: its kind alone; the card adds the day. Its users `standing.ts` (`actNamed`, "which event") and `cures.ts` set `whenIt` beside it, so a day in the name would stand twice there; `making-from.ts` (182) and `standing.ts` (226) don't. `making-from.ts` 230, `again.ts` 67 and `making.ts` 141 write kind and day themselves: bring them to `eventNamed`.
- The names of what an event concerns aren't read there: `asksOf` asks `readEvent` alone. A way that leaves `things.read("event")` as it is: a further key, `about <event>`, an `each(look(readEvent), (event) => [look(labelsOf, { ids: event.concerns })])`, as `line` does it. Not tried.
- `ui/subjects`: `eventSaid` (`timeline-page.ts`) has kind, day and the first who took part; `standard.ts` and `calculation-draw.ts` use it, the latter with `names: null`. Add what it concerned where `names` is there, by `names.entity`, and see that the events' concerns are among the ids asked for.
- Words: a phrase such as "concerning {things}" in `edge/words` `screens.ts`.

**Then:** the pull request, with body.md; `canon package-keys --check --since origin/main` after a fresh merge.

**B** (the case's packages) waits for the branches on them: the page in the repository has it.
