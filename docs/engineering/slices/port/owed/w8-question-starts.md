# `w8-question-starts`: `slice/question-reading` and `slice/citing` are started, and tests start inquiry's family by one starter

The code of the family has landed since ([`w8-question-family.md`](w8-question-family.md)), and the starter starts `slice/question-keeping` first. A world starts all three by `startQuestionFamily` of `tools/world-questions`.

## Met

From [`w8-inquiry-contracts.md`](w8-inquiry-contracts.md), "Owed by others" and the first job under "In what order":

- `app/plane`: starts `slice/question-reading` and `slice/citing` after `slice/inquiry`, has them in its lists of packages and of readings, and takes the four readers from `reading` and contradiction's opener from `citing`. What the packages above take stays `inquiries` until their own unit.
- `tools/world`: `questionReadingOf`, `citingOf` and `openerOf` beside `inquiriesOf`, all made of the starter; `slice-contradiction` takes its opener by the last.
- `tools/template`: its README names the home of the three.

## Owes

**How a world takes the starter,** for the next unit, the users: the worlds of `slice/case-drafts`, `contradiction`, `docket`, `import` and `steps`; `tools/world/src/slice-inquiry.ts` shows it. In `package.json`, `"@civicsmith/world-questions": "workspace:*"` among the `devDependencies`, then `pnpm install`; in `turbo.json`, `"$TURBO_ROOT$/tools/world-questions/src/**"` among the `inputs` of `test` and of every `test:<part>`; in the `tsconfig.json` of the tests' folder that holds the world, a reference to `../../../../../tools/world-questions`. Then `const { inquiries, reading, citing } = startQuestionFamily({...})` in place of the object `InquiryStart` and `startInquiry`, without `value(...)`, since a refusal throws. It asks for five makers, each at most once a package (`holds`, `recordOf`, `dimensionOf`, `workOf`, `itemsOf`), and for everything else that the world gave `startInquiry`, by the same names; a hold that the world binds itself first is handed over for its package. What was made of inquiry's handle comes from what it gives back: `cited` for `registerCited`, `resting` for `registerRestingReader`, `purposeWords` for `registerPurposeWords`, `questionCheck` for `registerQuestionCheck`, and `openerOf(CONTRADICTION_PACKAGE.name)`, asked once a package, for `bindQuestionOpener`. The world registers them itself, those it registered before and no others. In its lists, `...QUESTION_FAMILY` stands for `INQUIRY_PACKAGE` among declarations, mapped to names where the list is of names; `...QUESTION_FAMILY_RESTING`, which are names, where it stands among the `resting` given to capture, and never `QUESTION_FAMILY` there, since a package named that registers no reader lets no document be limited; `QUESTION_FAMILY_HOLDS` has the bundles and the kinds of work and of items beside each declaration, for holds made from lists; `...QUESTION_FAMILY_READINGS` for an export. `INQUIRY_TYPES`, `INQUIRY_ITEMS` and `VERSION_WORK` are then no longer named. A test's own call of an item gives it the handle of the package it takes the item from. `slice/contradiction` and `slice/import` take `reading` and `citing` in their starts by the contracts' page, and that unit gives them there, in `app/plane` (`src/compose.ts` has both names) and, for contradiction, in `tools/world`.

## Must act

- `slice/question-reading` * -> none: its declaration, its readings and its start are new, and `app/plane` starts it here; `QuestionReading` is the type it was.
- `slice/citing` * -> none: its declaration, its readings and its start are new, and `app/plane` starts it here; `Citing` is the type it was.
