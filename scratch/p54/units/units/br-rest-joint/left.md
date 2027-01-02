# Left by br-rest-joint (all of it: the rest of the first walk, br-line-of-page, br-type1, br-rest-find, br-vote-told)

**No test was run.** The branch holds origin/main (37ee030cd6, with 1421) and origin/claude/sm-b22-money (d0d2e10cce). `pnpm typecheck` passed whole before money's last commit (types-5.txt) and again after it (types-6.txt). parse.mjs, biome, words-all.mjs, `package-keys --check --since origin/main` are clean; `canon merged --dry-run` would raise no contract notice (owed/br-rest-joint.md says who must act).

## To run
1. Once 1418 and Port B's money with claude/sm-b23-reads are on main: `git merge origin/main`, `pnpm install --frozen-lockfile`. Likely conflict: the imports of edge/words `src/words/screens.ts` (both lines stay).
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
   Each is `cd /home/user/br-rest-joint/packages/<package> && pnpm -w once test/<file>`, in the background, its output in a file, no `timeout`.
3. Then, from the root, one call:
   `pnpm check packages/app/plane packages/edge/words packages/fleet/pdf-worker packages/found/formats-pdf packages/found/jurisdictions packages/found/readers-civic packages/found/reading packages/found/recognisers packages/found/redaction packages/found/register-files packages/found/rule-questions packages/intake/acquisition packages/intake/fetch packages/intake/interpretation packages/intake/text packages/kernel/credentials packages/kernel/members packages/slice/ai-accounts packages/slice/ai-catalog packages/slice/ai-use packages/slice/case-judging packages/slice/content packages/slice/determinations packages/slice/restore packages/tool/case-checker packages/ui/assets packages/ui/case packages/ui/document packages/ui/entry packages/ui/find packages/ui/home packages/ui/intake packages/ui/interface packages/ui/matter packages/ui/projects packages/ui/settings`
   Left to `ci` by worker.md: ui/shell, dist/installer, tools/checks.

## Suites due against money with main in it: 39, the same as before
Worked out anew without a run (`due-now.mjs`, `due-now.txt`; base: sm-b22-money d0d2e10cce merged with main 37ee030cd6). A comment counts for nobody but its own package.
- **By their own code (23):** app/plane, edge/words, fleet/pdf-worker, found/formats-pdf, found/jurisdictions, found/reading, found/redaction, intake/acquisition, intake/interpretation, intake/text, kernel/credentials, kernel/members, slice/content, slice/determinations, ui/assets, ui/document, ui/entry, ui/find, ui/home, ui/intake, ui/matter, ui/projects, ui/settings.
- **By the type of `signIn` in kernel/credentials, which has a new argument `device` (7):** intake/fetch, slice/ai-accounts, slice/ai-catalog, slice/ai-use, slice/restore, ui/case (takes the whole contract), ui/shell (in `ci` alone). Not spared: a caller's contract did change, and the one way round it is to hide the kind of device inside `computer`, which is typed `unknown`.
- **By files they declare (9):** found/readers-civic, found/recognisers, found/register-files, found/rule-questions, slice/case-judging, tool/case-checker (the verdict phrases in `languages/` of found/jurisdictions; the last also every package.json); ui/interface (the `src` of every screen's package; the earlier list lacked it); dist/installer (ui/assets' screens.css) and tools/checks (kernel contracts), both in `ci` alone.
- **Spared:** kernel/authority, slice/watches, ui/action, ui/ai, ui/question, ui/subjects. They were due because br-vote-told had changed `AccessItemKinds`, which kernel/authority passes on and the screens take whole. The new kind stands in an item of its own now (`ADMINISTRATOR_ENDED_ITEMS`), as kernel/members' CLAUDE.md has it: what is new is taken from there. Spared before by `outside/entry-screens.ts`: ui/published, ui/signing, ui/wizards and others.

## Row 9 (A11): done
ui/settings and ui/entry `src/offices.ts` name whoever began, with the day; a case in each first-walk.test.ts. The notices of br-not-known/notice-ui-{settings,entry}.md need not be raised, nor notice-ui-matter.md: ui/matter says a rule's days by the same four words as ui/subjects (`fromUntil`). `screen.standard.began` is out. A day given as a span ("2024/2025") is shown there as it is written. ui/action names nobody yet (Port B's owed page says so).

## Stays open
- `ncxmcpcwh` (G1, G4, G6), `nfcx4qwyt` (the shell's fixed line of an outward act).
- `n4shwp5br`: both halves are done here, but ui/question `src/relies.ts:118` offers themes by their names alone too (Port B). Close it after that.
- `n5nfnn1eh`, `n8rh445th`: see br-rest-find/left.md.
- `n8tz6fynh` closes; its rest is raised as `nf0p5q7fz`, which stays open.
- Lines of a scan: what isn't told and what that costs stands in br-line-of-page/left.md. A workbook whose own sheet is called "csv" is told without its sheet.
- `daysWritten` stands alike in ui/home and ui/projects; ui/shell's contract has no room for it.
- No screen was looked at drawn.

## Read by nobody but the writer
d258582d63 (determinations), 979a269afe (edge/words); and of this turn: the commit "a typed note without a look of its own ..." (found/formats-pdf), "ui/settings, ui/entry: whoever began ..." (code and two cases), owed/br-rest-joint.md.
a0e9716b8a and dc2ccbc200 were read by somebody new: the first had one flaw (an annotation that states no look of its own was taken to cover nothing), mended; the second none.
