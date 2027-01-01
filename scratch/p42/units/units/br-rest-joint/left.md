# Left by br-rest-joint (all of it: the rest of the first walk, br-line-of-page, br-type1, br-rest-find, br-vote-told)

**No test was run.** `pnpm typecheck` passes whole (228 tasks, kept). parse.mjs, biome, avoid.py (but for "knows" in the town's help, mended on br-walk-joint) and `package-keys --check --since origin/main` are clean. origin/main isn't merged in.

## To run
1. Land 1421 (claude/br-walk-joint) first, then merge origin/main in. `pnpm install --frozen-lockfile`.
   **ui/home** is changed here (`home-areas.ts`, `item.ts`, `queue-quiet.ts`) and by Port B's claude/sm-b22-replies: a likely conflict. ui/find too by Port B (see br-rest-find/left.md, "Where it meets others").
2. By `pnpm -w once`, each in its package's folder, in this order, beneath first:
   1. found/formats-pdf `test/line-places.test.ts`, then `test/picture-places.test.ts`
   2. fleet/pdf-worker `test/line-places.test.ts`
   3. found/reading `test/line-places.test.ts`, then `test/picture-lines.test.ts`
   4. found/redaction `test/pdf-older.test.ts`, then `test/pdf.test.ts` (one case changed)
   5. found/jurisdictions `test/verdict-phrases.test.ts`
   6. kernel/members `test/workers.test.ts` (runs all its cases, the new `ended` among them)
   7. kernel/credentials `test/devices.test.ts`
   8. intake/text `test/text.test.ts` (names the new `lines.cases.ts`)
   9. slice/content `test/content.test.ts` (names the new `lines.cases.ts`)
   10. slice/determinations `test/correcting.test.ts`
   11. ui/document `test/lines.test.ts`, `test/told.test.ts`
   12. ui/find `test/told.test.ts`
   13. ui/intake `test/sweep-history.test.ts`
   14. ui/home `test/administrator-ended.test.ts`
   15. ui/matter `test/not-known.test.ts`
   16. ui/projects `test/not-known.test.ts`
   17. ui/settings `test/first-walk.test.ts`
   18. ui/entry `test/first-walk.test.ts`
3. Then one `pnpm check`.

## Suites due against main with 1421 in it: 39
Worked out without a run by the record's own rules (`due-final.mjs`, `due-final.txt`: `beneathOf` of both worktrees, and each turbo.json's `inputs`). A comment counts for nobody but its own package, so `OcrLine`'s makes none due.
- **By their own code (23):** app/plane, edge/words, fleet/pdf-worker, found/formats-pdf, found/jurisdictions, found/reading, found/redaction, intake/acquisition, intake/interpretation, intake/text, kernel/credentials, kernel/members, slice/content, slice/determinations, ui/assets, ui/document, ui/entry, ui/find, ui/home, ui/intake, ui/matter, ui/projects, ui/settings.
- **By the type of `signIn` in kernel/credentials, which has a new argument `device` (7):** intake/fetch, slice/ai-accounts, slice/ai-catalog, slice/ai-use, slice/restore, ui/case (takes the whole contract), ui/shell (in `ci` alone). Not spared: a caller's contract did change, and the one way round it is to hide the kind of device inside `computer`, which is typed `unknown`.
- **By files they declare (9):** found/readers-civic, found/recognisers, found/register-files, found/rule-questions, slice/case-judging, tool/case-checker (the verdict phrases in `languages/` of found/jurisdictions; the last also every package.json); ui/interface (the `src` of every screen's package; the earlier list lacked it); dist/installer (ui/assets' screens.css) and tools/checks (kernel contracts), both in `ci` alone.
- **Spared:** kernel/authority, slice/watches, ui/action, ui/ai, ui/question, ui/subjects. They were due because br-vote-told had changed `AccessItemKinds`, which kernel/authority passes on and the screens take whole. The new kind stands in an item of its own now (`ADMINISTRATOR_ENDED_ITEMS`), as kernel/members' CLAUDE.md has it: what is new is taken from there. Spared before by `outside/entry-screens.ts`: ui/published, ui/signing, ui/wizards and others.

## Row 9 (A11), once `end_unstated` with `begun` (HolderAt) is on main
The code compiles without this then, but says only the reason. In both ui/settings `src/offices.ts` and ui/entry `src/offices.ts`:
1. The names of those who began must be asked. In `officeAsks`, `holding`, the second argument of `each`:
   ```ts
   (held) => {
     const ids = held.holder !== null ? [held.holder] : "begun" in held ? held.begun.flatMap(({ from }) => ("entity" in from ? [from.entity] : [])) : [];
     return ids.length === 0 ? [] : [look(OPS.labelsOf, { ids: [...new Set(ids)] })];
   }
   ```
2. In `holder`, before the test on `no_line_covers`: where `given.holder === null && "begun" in given`, in this order: said("screen.subject.recorded-holder"); for each line of `begun` its name by `byName(line.from.entity, labels)`, said("screen.subject.since") and the day its line began; then undetermined(said(begun.length === 1 ? "screen.subject.holder-end-untold" : "screen.subject.holders-end-untold")). Never "screen.places.held-by". Those four words come with money; no new one is needed.
   The day is `line.valid.valid.from`. It may be an open or rough date ("2024-04~"), which `day()` of the shell can't draw: draw YYYY, YYYY-MM or YYYY-MM-DD by `day()`, and look at `since`/`dateShown` of ui/subjects `src/people-rows.ts`, `src/parts.ts` for the rest. `from` may be an event with no day: then leave "since" out.
3. A case in each first-walk.test.ts, after ui/subjects test/holders.test.ts: the name and the day are drawn, "screen.places.held-by" isn't.
4. Then the two notices to raise from br-not-known/notice-ui-settings.md and notice-ui-entry.md need not be raised, or are closed.

## Stays open
- `ncxmcpcwh` (G1, G4, G6), `nfcx4qwyt` (the shell's fixed line of an outward act).
- `n4shwp5br`: both halves are done here, but ui/question `src/relies.ts:118` offers themes by their names alone too (Port B). Close it after that.
- `n5nfnn1eh`, `n8rh445th`: see br-rest-find/left.md.
- `n8tz6fynh` closes with br-type1 but for compact (Type 1C) programs that make a letter of two others, have codes in a simple font, or use an expert list: still refused, nothing leaks. br-type1/notice-rest.md holds the words for a new notice; not raised.
- Lines of a scan: what isn't told and what that costs stands in br-line-of-page/left.md. A workbook whose own sheet is called "csv" is told without its sheet.
- `screen.standard.began`: used by ui/subjects alone; take it out once money is in.
- `daysWritten` stands alike in ui/home and ui/projects; ui/shell's contract has no room for it.
- No screen was looked at drawn.

## Read by nobody but the writer
d258582d63 (determinations), 979a269afe (edge/words), a0e9716b8a (formats-pdf, reading: scans that may be covered), dc2ccbc200 (kernel/members, app/plane: the kind of its own).
slice/determinations has no difference between claude/br-case and main, so the two join without conflict.
