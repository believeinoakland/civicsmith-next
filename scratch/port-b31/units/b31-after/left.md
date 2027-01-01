# Left of item 1415
(a) to (e) and (g) are built and pushed: claude/sm-b31-after at a7e9e65d3e. Left to build: **(f)**, by paper-read.md f1 to f8 and arch-answers.md 4 and 5.

## For whoever builds (f)
- **`VERSION` of `found/ai-jobs` src/from-record.ts is still "1", on purpose.** (d) changed what an AI is told: a title line may now read "(meeting of 14 March 2051; page 1)". The pin in test/from-record.test.ts has those words already. Change `VERSION` once, with the words of (f), and set the pin again. Until then the branch isn't fit to land: the pin is new and the version isn't. `other-words.ts` has a `VERSION` and a pin of its own, which (d) left alone.
- `jobFor` (slice/assistant src/jobs.ts) asks `isRequest` (src/requests.ts) of the question. f1 point 3 asks the same of the former question.
- `Exchange` has `days` now. A paper that comes from a former quote gets its day by `daysWith` in `prepares`, as every paper of the first search does.
- `questionOf` goes into `daysTold` and `alsoBeside`: by f6 both stay with the new question alone.

## To run, once, when (f) is in and read
pnpm check packages/substrate/time packages/found/ai-jobs packages/slice/answer-check packages/slice/assistant packages/edge/words packages/ui/ai
(f) may add slice/run-kinds, and a package that it changes.
Types have passed on a7e9e65d3e in these six, and in app/plane, slice/restore, slice/run-kinds, slice/run-web, ui/case, ui/projects, ui/question, ui/shell, ui/interface and all that these rest on.
New files passed already by `pnpm once`: found/ai-jobs asks-how-long, paper-day, also-beside; slice/answer-check notes-left; slice/assistant held-back, paper-days, also-beside, requests; ui/ai next-line, page-and-day, also-beside, ask-to-write; substrate/time own-day. (notes-left and the two cases of slice/assistant below got a field since, so notes-left runs again with its suite.)

## Not ours
`canon package-keys --check --since origin/main` names packages/slice/filings, which item 1415 doesn't touch. Look again once origin/main is taken in.

## For Arch, and for Bob
pr-a.md, pr-b.md, and paper-a.md "For Bob, not built".
