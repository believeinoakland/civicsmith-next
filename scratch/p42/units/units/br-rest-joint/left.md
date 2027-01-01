# Left by br-rest-joint

**No test was run.** Type checks pass (types-1.txt, types-2.txt), also of ui/home, ui/case and app/plane. parse.mjs, biome and `package-keys --check --since origin/main` are clean.

## To run
1. Land 1421 (claude/br-walk-joint) first, then merge origin/main in. `pnpm install --frozen-lockfile` (ui/entry has a new dependency).
2. By `pnpm -w once`, each in its package's folder, in this order:
   1. slice/determinations `test/correcting.test.ts`
   2. found/jurisdictions `test/verdict-phrases.test.ts`
   3. kernel/credentials `test/devices.test.ts`
   4. ui/matter `test/not-known.test.ts`
   5. ui/projects `test/not-known.test.ts`
   6. ui/settings `test/first-walk.test.ts`
   7. ui/entry `test/first-walk.test.ts`
3. Then one `pnpm check`.

## Suites due, beside what 1421 passed
Worked out by `tools/build-cache/src/beneath.ts` between 0442feffed and this branch, and by the `inputs` in each turbo.json.
- **By their own code (9):** edge/words, found/jurisdictions, kernel/credentials, slice/determinations, ui/assets, ui/entry, ui/matter, ui/projects, ui/settings.
- **Named by no unit, by declared files (7):** found/readers-civic, found/recognisers, found/register-files, found/rule-questions, slice/case-judging, tool/case-checker (they name `languages/**` of found/jurisdictions, where the verdict phrases are); dist/installer (names the files of ui/assets, where screens.css changed).
- **Named by no unit, by the contract of kernel/credentials (9):** app/plane, intake/fetch, slice/ai-accounts, slice/ai-catalog, slice/ai-use, slice/restore, ui/case, ui/home, ui/shell (that one in `ci` alone). The type of `signIn` has a new optional argument `device`, and they use `signIn` or what refers to it. Only leaving out the kind of device would spare them.
- **Spared (10):** ui/action, ui/ai, ui/document, ui/find, ui/intake, ui/published, ui/question, ui/signing, ui/subjects, ui/wizards. They were due because three sentences had been added to `outside/screens.ts` of edge/words, whose list's type is counted for every screen's package. The three stand in `outside/entry-screens.ts` now. **Whoever adds a sentence for somebody outside the team puts it there.**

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
- `ncxmcpcwh` (G1, G4, G6), `n4shwp5br` (ui/document and ui/find), `nycm8s0br` (A9, one line to Arch), `nfcx4qwyt` (the shell's fixed line of an outward act).
- `screen.standard.began`: used by ui/subjects alone; take it out once money is in.
- `daysWritten` stands alike in ui/home and ui/projects; ui/shell's contract has no room for it.
- No screen was looked at drawn.

## Read by nobody but the writer
d258582d63 (determinations), 979a269afe (edge/words).
slice/determinations has no difference between claude/br-case and main, so the two join without conflict.
