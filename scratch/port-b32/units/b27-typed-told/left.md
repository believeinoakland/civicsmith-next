# b27-typed-told: what ran, what is to run
Types, clean on the merged head: slice/case-checks, slice/filings, substrate/analysis, app/plane. Before the merge, and unchanged by it: slice/case-words, slice/case-facts, slice/case-document, edge/words (A's own words came in after), tool/case-checker.
`pnpm once`, passed: slice/case-document test/figure-typed.test.ts (4 cases), slice/case-checks test/figure-typed.test.ts (1), slice/filings test/figure-unfound.test.ts (1).
One needless run: the first of slice/case-document's file failed in one case. I took a leg of `everyForm` for the finding "dredging"; it is "lease"'s. Mended in the test alone.

## Old cases searched for figures that now read "not found"
None. Only app/plane's tests and packages/e2e/journeys start the real reader, and neither types a figure into a calculation. All others start analysis through tools/world-analysis, where such a figure reads "can't be told", which holds nothing up. No old case holds a carried figure whole against a literal, or asserts the old label.
Left open: in that world a typed figure is never `false`, so that step through slice/case-checks is proved with `null`; `false` is proved in substrate/analysis and in slice/case-document.

## To run, once, by the last reader, after all mends
slice/case-facts, slice/case-words, slice/case-document, slice/case-checks, slice/filings, tool/case-checker, edge/words; slice/case-judging and ui/action, whose evidence or words moved; and A's list (S/p19/b27-typed/left.md). tools/world-analysis changed, so the files of every package that starts it count as changed.

## For the reader
Ruling 3 of pr.md is mine and goes past the reading. slice/case-facts' contract is at 99,996 bytes.
