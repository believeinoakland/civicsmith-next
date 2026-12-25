# claude/w5-analysis: what the next writer must know (after part 1 of 3)

**Built.** Commit 1: pull request 396's changes to packages/substrate/analysis and packages/found/formats, brought to main's
names (`state.bindings`, `BindingBasis.restsOn` may be `null`, `withdrawBinding`); it type-checked whole at that commit.
Commit 2: packages/substrate/datasets whole: contract by the paper, `src/`, tests, CLAUDE.md. `pnpm check` ran
its 64 tests green; then two lines of `src/ingest.ts` changed, and money's 8 cases ran green on them. found/formats:
its main suite (525) and docx (37) passed; its long bodies, pictures, stretches and many are the last writer's run. Datasets rests on nothing
of analysis, which doesn't compile until part 2; 396's tests of analysis were type-checked at commit 1, not run.

**Left in analysis for part 2.** Moved away: `src/datasets.ts`, `sets.ts`, `ingest.ts`; `tables`, `sets`, `money` cases.
Still whole, with datasets' parts to delete: `contract.ts` (take the paper by `bind.py`, beside this file:
`python3 bind.py <paper> <contract.ts> name=file ...`), `src/{declare,tables,readings,model-uses,start,state,handle,resting,
inputs,stated,shapes,acts,citations,compute}.ts`, package.json/tsconfig (add substrate-datasets; drop entities and
organisations where unused), `test/workers/support.ts` (start datasets by `startDatasets`, see datasets' own support.ts;
`registerRosterSource(..., "datasets", rosterSource(datasets))`, `registerBindingResolver(money, bindingResolver(datasets))`).
`src/stated.ts` here keeps `Stated` whole (bindingRests needs `inForce`, `happened`); datasets has its smaller copy.
Tests of analysis: `slots`, `fence`, `resting`, `citations`, `readings` keep only what isn't wholly datasets' (imports not yet
changed); `over-counted.cases.ts` is new: the assertions on calculations taken out of sets.cases, unweakened.

**What datasets offers beyond the words of its paper** (57 KB bound)
- `RefusedPart`, one type more: what a refusal calls wrong, in `facts` (`field`, `role`; numbers `size`, `bound`, `number`;
  `reason` for a passed-on code). edge/words must word it (part 3), in the vocabulary `analysis`; "number" is a column's place.
- A refusal that comes out of `takeUpTable` has its codes' owner stated, so analysis passes `facts` on as they are; it has no
  `detail`, `portCode`, `role`, `size` beside them any more.
- `TableOver`'s comment: also a row, or the columns with the header, over 2,000,000 bytes (the store threw at that).
- `takeUpTable`: the caller gives `open` (asked 4 times) and `mark(tx, key)`; join tx by `joinTransaction`.
- `supersessionSeen` throws on what is no `SupersessionId`; `countedOf` reads no table row.

**For part 2, met on the way**
- `together` in `src/resting.ts` answered "goes" for [goes, hidden], so what nobody outside sees already counted as lost.
  Mended in datasets (`if (on.includes("hidden")) return "hidden"`); analysis' own copy has the same flaw. Mend it there.
- The test world with `before` is given the start, so a second start shows `registration_refused`.
- Rows over the store's limit: `src/lists.ts` and `held_list` of datasets are the pattern to write again (a workbook's
  envelope and lint, money facts). One run is 100,000 characters.
- An op's refusal facts: `src/refusals.ts` of datasets is the pattern; analysis fills `TextMalformed`, `VocabularyUnknown`,
  `PortRefused`, `InputUnknown`, `RecipeRefused`, `ThresholdRefused`, `RecomputeDiffers`, `ExportRefused`, `WorkbookOver`.
- 396's "Left open": a cached date with a zone offset, and a recipe's `cells` bound, are analysis' (part 2) to mend or show no fault.
- Bob's question qkfafhpsp stands unanswered: as the paper has it.

**For part 3.** `DATASETS_PACKAGE` declares an id kind, `DRW`. Datasets has ten tables, not nine: `held_list` is the tenth.
Acts new to edge/words: `tables_held`, `read_draw`, `draws_from`. The consumer is `datasets-money-ingest`, the roster source
`datasets`. app/plane, edge/words, tools/world-analysis, ui/* don't compile meanwhile. The paper substrate-datasets.ts still
stands in splits/contracts (to go in this pull request). The unit's page owed/w5-analysis.md isn't written yet.

**Notices.** The 29 open on 705rzq (fold cw6hxpd69) were read: all are asked nothing of the code but `nj3kqzbch` (row numbers),
`ngcm603sk` and `nyzbget3m` (draws from a table), done here. Close with `notices-done` once the pull request has a number:
n2n9ej6c5,n44apypv8,n46wqw990,n6tjmc8wr,n78rwdxzc,n8cqkrfzw,n979vfyja,na9vnnxyt,nayx4t236,nb2cdt3b2,nb986j06m,nbcwhmfn3,
nbr4ys1fq,ncsj2p48f,nfpwtpw27,ngcm603sk,ngw53zsdm,nhbd0thkh,nj3kqzbch,nm2t2rxy9,nng103gfx,npy4f8wne,nqd81bggp,nr75k3ggb,
nsyt1bsdt,nt2bbcdet,nty1n0r68,nyzbget3m,nzdr2s013. Of flaws, `n72b7t8zg` is closed by datasets; n1wwcd62w is half done.
The 22 on g5dgnf aren't read yet (`n-analysis.txt` beside this file).

**Technical decisions, each with its tradeoff**
1. Lists of no small bound in one table of runs, read from any place. *Tradeoff:* a tenth table.
2. A table that repeats what is held asks a roster's lookups again before it is seen to be held. *Tradeoff:* a slower repeat.
3. A capture reader's code is told as `intake/file-safety`'s, whose reader it is by the contract. *Tradeoff:* a code of another
   package beneath it is shown as it is written.
4. More uses than a frozen table takes: the bound is told, not the size, which obligations doesn't say.
5. A draw's key takes its random part from an opaque id of the store (`DRW`), so the start needs no randomness.
6. A money value given for every row is held to 400 characters, else `binding_roles_refused`.
**Questions for Bob:** none new.
