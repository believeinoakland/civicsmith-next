# claude/w5-analysis: what the next writer must know (after part 2 of 3)

**Built.** Commits 1 and 2 (part 1): 396's changes to analysis and found/formats; packages/substrate/datasets whole. Commit 3
(affa355b4, part 2): packages/substrate/analysis whole by its paper, on datasets' handle alone; 106 cases, readings and shapes
green; datasets' 61 cases ran green after its one change. Contracts: analysis 72,378 bytes, datasets 57,240. found/formats: main suite
(525) and docx (37) passed in part 1; its long bodies, pictures, stretches and many are the last writer's run.

**Moved to packages/substrate/patterns as they stand:** `src/patterns.ts`, `test/workers/patterns.cases.ts` (imports unchanged, so
patterns doesn't compile). What they need and analysis no longer has is in `git show b05c4ecb4:packages/substrate/analysis/<file>`:
in `src/tables.ts` PATTERN_GATE, PATTERN_SWITCH, PATTERN_RESULT (administrators_only), PATTERNS_RUN (never); in `src/declare.ts` the four ops
with their parsers (field types "boolean", "text?"), REVERSIBLE and OBSERVATION; in `src/model-uses.ts` patterns and pattern_results;
in `src/stated.ts` `restSeen`; in `src/shapes.ts` NAME_MAX; in `src/state.ts` `joined`, `contribute`, `seesProject`; in
`test/workers/support.ts` the fake `contributors`. The consumer was `analysis-patterns`. Start the paper by `bind.py` (beside this
file): `python3 bind.py <paper> <contract.ts> name=file ...`. `one.sh <cases>...` runs single case files (its folder is analysis').

**Contract changes beyond the papers' words**
- datasets `RefusedPart` (part 1) and analysis `RefusedPart` (part 2), new types: what a refusal calls wrong, in `facts`. Users:
  edge/words alone. For edge/words, vocabulary `analysis`: words for each code of both types, and for four new names of facts:
  `input` (an input's name), `step`, `step_part` (a recipe's step and which field of it) and `operand` (given twice). `result`, `reason`,
  `field`, `size`, `bound`, `number`, `role` have words already. Owners told: found-calc, found-formats, intake-file-safety, substrate-norms.
- datasets `CountedOutside` answers how EACH thing a counted one is seen by stands (a list), not one word: with one word a calculation over
  a draw or a set of two documents, one of them limited, was taken to rest on nothing that stays, against `analysesResting`'s promise
  and an assertion of main's tests. Its only user is analysis. None else must act.
- In datasets: `TableOver`'s comment (a row over 2,000,000 bytes); `supersessionSeen` throws on what is no `SupersessionId`.

**For part 3.** `DATASETS_PACKAGE` declares an id kind, `DRW`. Datasets has ten tables (`held_list`), analysis twelve (`held_json`), each with one
migration. New acts for edge/words: `tables_held`, `read_draw`, `draws_from`; new codes: `file_unread`, `no_capture`. Consumers:
`datasets-money-ingest`, `analysis-staleness`. The roster source is `datasets`; analysis fills `registerOccurrenceEvidence` alone. `AnalysisStart`
has `datasets`, and no `entities`, `organisations`, `contribute`. How a world starts both: `test/workers/support.ts` of analysis.
app/plane, edge/words, tools/world-analysis, tools/world and ui/* don't compile meanwhile. The papers substrate-datasets.ts, substrate-analysis.ts
and substrate-patterns.ts still stand in splits/contracts (to go in this pull request). owed/w5-analysis.md isn't written yet.
`origin/main` is some 90 commits ahead of the branch's base and isn't merged in yet; merge it before the last run.

**Notices,** to close with `notices-done` once the pull request has a number. On 705rzq (29, asked nothing but what is done):
n2n9ej6c5,n44apypv8,n46wqw990,n6tjmc8wr,n78rwdxzc,n8cqkrfzw,n979vfyja,na9vnnxyt,nayx4t236,nb2cdt3b2,nb986j06m,nbcwhmfn3,
nbr4ys1fq,ncsj2p48f,nfpwtpw27,ngcm603sk,ngw53zsdm,nhbd0thkh,nj3kqzbch,nm2t2rxy9,nng103gfx,npy4f8wne,nqd81bggp,nr75k3ggb,
nsyt1bsdt,nt2bbcdet,nty1n0r68,nyzbget3m,nzdr2s013. On g5dgnf (22, all read; the flaws among them are mended: n72b7t8zg by datasets;
nsj5sx3s1, ndr821k2t, n6a7ev269, n89fb96g0, ncn421v2n by analysis; n1wwcd62w by both once edge/words has the words; nr6mpg5ft is patterns'):
nsj5sx3s1,ndr821k2t,n6a7ev269,ncn421v2n,n72b7t8zg,n89fb96g0,n2hf46z8a,n4c8442yx,n4thhqkw1,n878x9cmc,na2d546sp,nae0sbdz2,nbw03h7vp,nc2h3gek9,ngw1nyckt,nhtdx5v3p,nj5eecwcy,nknvvhfdr,nqrjeq8pt,nr6mpg5ft,nzw153r66,n1wwcd62w.

**396's "Left open", closed.** A cached date with a zone offset can't be read as a day, so its cell counts as one with no value to compare
(`uncached`, so `partial`) and never as differing. A recipe is held to found/calc's `cells` at 2^28, as tool/case-checker holds it. What an act's
reason and outcome were stays `not_looked_for`, no fault of these packages.
**Mended besides:** `together` of resting (what is hidden already loses nothing); a recompute that ends when the caller sees the workbook no
longer is refused; a proposal decided, or suggestions switched off, while a recipe was judged is refused; recomputes, results, inputs,
grades, a proposal and its uptake no longer pass the store's row bound; a workbook's many bindings to one table read its rows once.

**Technical decisions, each with its tradeoff**
1. Datasets: lists of no small bound in one table of runs. *Tradeoff:* a tenth table. Analysis: the same as JSON text in runs (`held_json`), for
   every value with no small bound. *Tradeoff:* one read more for each value, and none of them can be asked of in SQL.
2. A table that repeats what is held asks a roster's lookups again before it is seen to be held. *Tradeoff:* a slower repeat.
3. A capture reader's code is told as `intake/file-safety`'s. *Tradeoff:* a code of another package beneath it is shown as it is written.
4. More uses than a frozen table takes: the bound is told, not the size, which obligations doesn't say.
5. A draw's key takes its random part from an opaque id of the store (`DRW`), so the start needs no randomness.
6. A money value given for every row is held to 400 characters, else `binding_roles_refused`.
7. The bound of a recipe stands in analysis and in tool/case-checker, 2^28 each. *Tradeoff:* two places; they must be changed together.
8. `differing` shows the cached value as the file shows it, a date as a date, beside the engine's number.
**Questions for Bob:** none new; `qkfafhpsp` stands unanswered, so accepting a spreadsheet is as the paper has it.


**Landing (25 December):** pull request 648 is open, not merged. Requirement notices closed by it; flaw notices met are listed in its description.
