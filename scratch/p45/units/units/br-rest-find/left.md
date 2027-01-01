# Left by br-rest-find. Branch claude/br-rest-find on claude/br-rest-joint 979a269afe, pushed. NO test was run
Types (`tsc -b test` of ui/find, ui/intake, ui/document, app/plane), biome, parse.mjs and the key lists are clean. origin/main isn't merged in.

## To run
1. ui/find: `pnpm -w once test/told.test.ts` (new, three cases)
2. ui/intake: `pnpm -w once test/sweep-history.test.ts` (new, one case)
3. Then by the one `pnpm check`: ui/find, ui/intake, edge/words (all three due by their own code).
No other suite becomes due: worked out by `beneathOf` against br-rest-joint (`due.mjs` here); the two sentences for cells stand in `screens.ts`, whose type nobody else's tests count. slice/sweeps isn't touched.
Older cases that contradict were searched for: none. `find.test.ts` names two packages more, in "each op is asked for by its own name". `keeping.test.ts` of ui/intake (a stopped sweep) still holds: what it doesn't give reads as being loaded.

## The notices
- `n19fj7v6z`: met whole (points 1 and 3 by br-walk-keeping). If a sweep was ratified longer ago than its last 200 entries of history, no ratifier is told.
- `n4shwp5br`: Find's half is done; the document's is on br-line-of-page. **It can't be closed with both:** seen here for the first time, ui/question `src/relies.ts:118` (Port B's package) offers themes by their names alone too, where a passage is placed in one. One line there: `called(`${name}: ${test}`)`. Close it after that.
- `n5nfnn1eh`: left is "Look for it" pressed with nothing typed, ui/question `src/citing.ts` (Port B).
- `n8rh445th`: left is point 3, the picture as far as the chosen end, ui/shell (Port B). An id of no kind that Explore knows (`/app/explore/ABC-1`) still reads "something with no name in the record yet".
- `n1w2k56g9` (D29): closed by the joint; nothing was built. What is left to gain, telling what is recorded at the match's own lines, comes from slice/find once passages are lines, so it needs br-line-of-page; in ui/find itself nothing is to do.

## Where it meets others
- **br-line-of-page** adds `screen.document.cell` and `screen.document.cells` at the same place in edge/words `screens.ts`, letter for letter the same, so that they join by themselves. If a list of both is ever left double, take one.
- **Port B** (money, ngr6pbg2n, notice-ui-find.md): touched here in ui/find are `ops.ts` (readFact, readNorm, readObligation, readQuestion), `explore-seen.ts` (`firstOf` alone), `parts.ts` (`placeOf`), `find.ts` (one line), package.json, tsconfig.json, the lockfile.

## Seen, not mended, no notice raised
"csv!A1:C3" still stands in ui/matter (`src/plan-dates.ts:53`, `things.ts:397`), ui/action (`src/choosing.ts:410`), ui/subjects and ui/case (listed in br-line-of-page's left.md). Mending it once, in the name that found/formats gives, needs a decision, since that name is part of every address cited.
