# Left of plain.md (branch claude/sm-b34-cases)

Of the paper nothing is left to build but its "Later, for `answer_from_record`" (the two ops in `DRIVEN`; cases found by search), which was not asked for now.
**Port is asked for nothing:** `slice/public-read` is not among its packages, and `slice/publication`, `slice/case-document` and `ui/published` are used as they are.

## To run (the last reader, once, after the findings are mended)
- `pnpm check packages/slice/public-read packages/app/plane packages/ui/ai packages/edge/words`
- `slice/answer-check` and `slice/run-kinds` changed in comments alone: ci is enough.

## Old cases brought up to date
- app/plane test/tools.test.ts, "what the team has published is of nothing that is judged …": `read_case` is `read_case_words`. NOT run yet. No other old case names `read_case` as a tool, or lists a part's tools.

## Where to look
1. slice/public-read src/told.ts: `endOf` and `piecesOf` (is a sentence or what turns it ever cut apart); the facts line never given (`partsOf`, the slice). It trusts `slice/case-document` that no text of a case begins a line with `# ` or `## `.
2. slice/public-read src/pages.ts `caseWords`: nothing beyond what `casePage` tells a stranger; the position by edition.
3. app/plane src/tools.ts `wordsOfCase`: no words unless `standing.withdrawn` is exactly `false`; and `LOOKS_OF`'s comment.
4. ui/ai src/beside.ts `publishedNamed`, and its use in conversation.ts `restsShown`.
5. An edition withdrawn while a run is under way, after it was read, is judged by how it stood when read, as all a run reads is.
