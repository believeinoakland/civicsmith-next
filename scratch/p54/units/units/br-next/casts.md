# Values cast past their type that reach the changed code of 1394 (e829451b89..d3f02b3039)
**No sure failure found, so nothing was changed or committed.** All by reading and by searches of text; no test, type check or biome ran (none was due).

## How
The added lines of every changed `src` and `contract.ts` were read (edge/words by its list only; long lines cut at 240 letters). Then a search of all tests, tools/world* and tools/template* for `as never`, `as unknown as`, `as any` (5,109 lines), `{} as X`, `} as X`, and SQL or JSON put straight into storage. The object casts of the packages changed and of the worlds over them were gone through as listed; the casts of plain ids and of op arguments were passed over by kind, not each followed.

## What the code newly reads, and what gives it in the tests
| Newly read or asked | Where it could be made up | Found |
|---|---|---|
| analysis `start.figures` | the two worlds that start analysis | both give it, typed; they answer `null`, so nothing counts as not found |
| `inText.amount === false` (obligations, filings points, case-checks) | every `amount: false` and every reader of figures | only the new cases and older ones on their own ground |
| kinds `numbered_words`, `paged_words`, `day_lead_words` | language words made by hand | none; all come from `languageWords` |
| `whyOut`, `over`, `out`, `whyUncarried`, `whyNot` (the determinations' slot) | worlds of case-checks, case-preparation, case-signing, success-records given.ts | typed, all have them |
| `went` of the composer | review-copies composer.ts, the only stand-in | typed, has it |
| `whatWent(given.checking)` now also in case-preparation `clearText`, `clearReleased` | `checking: {} as never` in 7 worlds (action-dates, counsel-packets, escalation, filings, litigation-holds, plans, plan-replies) | no case there prepares a case; and it is asked within a try |
| `renditions` in docket-documents `kindOf`, docket-signing, filings, case-checks | `{} as Renditions` in tools/world-stances and project-stances reevaluating.ts | nothing is filed or prepared there; the others give it for real; filings may lack it |
| the file's bytes as an entry is weighed (`kind_not_read`) | stand-ins for the file store | `publishedDown` breaks the published files alone; `stoppedAt` counts askings of a key, not reads of files |
| `null` among late disclosures | `registerLateDisclosures` with `late as never` (owed.cases, family.cases) | whole objects with a key |
| `follows` to a forgetter | assistant carried.cases and others | takes `ground` and `by` apart |
| `position` of a stance's change | the feeds of case-checks | real feed everywhere |
| `by.dated`, `laid`, `keeper`, `looks` of a rule in case-document | rules made by hand there, in case-judging, tool/case-checker, case-checks ruled.ts | `passagesOf` read all of them before already |
| `of.words` and `check` of a fault in case-signing | beside.cases `as never` | `words_accuse` with its words |
| `title` of `cases` in litigation-holds | the worlds | optional; the one world with cases gives it |
| removal op in ui/document, ui/question | the cast lists of ops held to `misnamed` | both spread intake/withholding |
| `readings.wentForGood`, `readings.outcomes` | the drawn views, `value as never` | document views answer "waiting" for what isn't given; ui/case reads through `valueIn` |
| `custody` of a material (ui/case, ui/published) | materials made by hand | every one with an address has `custody`; the others stop before it is read |
| `conditions` of a leg, `cannotBe` of `handed`, `out` of an outcome that waits, `leftOut` outside | given.ts of ui/question and ui/matter, stand-ins of ui/action | there, or read as none |
| `summary.values.on` (ui/home) | items of kind litigation_hold | only the new test |
| tables written to directly (case-checks, norm-answers, docket-signing, analysis, obligations, filings) | each INSERT and UPDATE found | none leaves out what is newly read; analysis reads `judged` and `in_text` as absent |

## Not settled by reading
- The arguments cast for ops (`w.done(..., x as never)`) were not each held against the op's parser: no changed parser requires a new argument, so none is newly refused by shape.
- What needs running and was named before: old-cases-1.md to -3.md, "Less sure".
- Words of edge/words were not read for this.
Seen beside it, older than 1394: the world of slice/project-stances (test/workers/reevaluating.ts) gives docket-signing a jurisdiction that is the bare view (cast), so preparing an entry there would fail. No case there does; tools/world-stances gives it rightly.
