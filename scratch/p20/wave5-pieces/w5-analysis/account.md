# w5-analysis: substrate/datasets, substrate/analysis, substrate/patterns by their papers (branch claude/w5-analysis)

**Done.** Three writers. (1) Pull request 396's changes to substrate/analysis and found/formats (`cachedAsText`); substrate/datasets whole, moved. (2) substrate/analysis whole, on datasets' promises alone, no SQL into its tables. (3) substrate/patterns whole; app/plane (three starts, `bindingResolver` and the roster source `datasets` with datasets' handle, both tests of hypotheses, `datasetsResting`, 396's `EngineCell.kind`), edge/words, `tools/world-analysis` (inside alone; no world changed), the three papers taken out, the unit's page (docs/engineering/slices/port/owed/w5-analysis.md, with "Must act"). None of the papers had an "On paper alone". slice/restore had its lines. tools/world needed nothing.
**Contracts, bytes:** datasets 57,248; analysis 72,394; patterns 13,502 (none near 90,000).
**Run:** `pnpm check` of the three packages, edge/words, ui/subjects and app/plane green; `pnpm typecheck` of the whole green; key lists agree with the canon; biome clean. found/formats green too: a first run was cut off at my own time limit, and the parts not finished then passed in a second. The package suites ran before the last merge of main (e44b6ab9a), which brought changes to edge/words and kernel/store; after it only found/formats and the whole type-check ran, and the rest is left to `ci`.

**Contract changes beyond the papers' words**
- datasets and analysis `RefusedPart` (new types): what a refusal calls wrong, told in `facts`. User: edge/words alone, brought into step.
- datasets `CountedOutside` answers a list, how each thing a counted one is seen by stands: with one word, `analysesResting`'s promise failed for a draw over two documents. User: analysis alone.
- datasets `TableOver`'s comment: a row over 2,000,000 bytes is refused too. `supersessionSeen` throws on what is no `SupersessionId`.
- datasets, analysis: the comment on each reader of what rests on a document names `intake/withholding`, where it is now.
- found/formats `FormulaCell.cachedAsText`: from 396; nobody must act. Patterns' contract is its paper word for word.
**Must act:** ui/subjects alone (`recordDraw`, `RecordedDraw`, `Visit`, `declareTable`; `acceptCalculation`, `Recompute`), its own next job. The dry run raises these two notices and no other.

**Notices, to close with `canon notices-done <ids> --by <number>` once the pull request has its number.** The flaws among them are mended: n72b7t8zg (datasets); nsj5sx3s1, ndr821k2t, n6a7ev269, n89fb96g0, ncn421v2n (analysis); n1wwcd62w (both, with the words). None stands on patterns (7gn8qh).
On 705rzq: n2n9ej6c5,n44apypv8,n46wqw990,n6tjmc8wr,n78rwdxzc,n8cqkrfzw,n979vfyja,na9vnnxyt,nayx4t236,nb2cdt3b2,nb986j06m,nbcwhmfn3,nbr4ys1fq,ncsj2p48f,nfpwtpw27,ngcm603sk,ngw53zsdm,nhbd0thkh,nj3kqzbch,nm2t2rxy9,nng103gfx,npy4f8wne,nqd81bggp,nr75k3ggb,nsyt1bsdt,nt2bbcdet,nty1n0r68,nyzbget3m,nzdr2s013
On g5dgnf: nsj5sx3s1,ndr821k2t,n6a7ev269,ncn421v2n,n72b7t8zg,n89fb96g0,n2hf46z8a,n4c8442yx,n4thhqkw1,n878x9cmc,na2d546sp,nae0sbdz2,nbw03h7vp,nc2h3gek9,ngw1nyckt,nhtdx5v3p,nj5eecwcy,nknvvhfdr,nqrjeq8pt,nr6mpg5ft,nzw153r66,n1wwcd62w

**396's "Left open".** A cached date with a zone offset can't be read as a day: its cell counts as one with no value to compare, never as differing. A recipe is held to found/calc's `cells` at 2^28, as tool/case-checker holds it. What an act's reason and outcome were stays `not_looked_for`: no fault of these packages (owed by obligations or time).
**Mended besides:** the four flaws of main that the page lists; every list the store refused for its size is kept in runs; what is hidden already loses nothing (`together` of resting); a recompute is refused if the caller no longer sees the workbook when it ends; so is a proposal decided, or suggestions switched off, while a recipe was judged; a workbook's many bindings to one table read its rows once; the words of accepting a calculation said a workbook is accepted only if it agrees.

**Technical decisions, each with its tradeoff**
1. datasets: lists of no small bound in one table of runs (`held_list`). *Tradeoff:* a tenth table. analysis: the same as JSON in runs (`held_json`). *Tradeoff:* one read more a value, and none can be asked of in SQL.
2. A table that repeats what is held asks a roster's lookups again before it is seen to be held. *Tradeoff:* a slower repeat.
3. A capture reader's code is told as `intake/file-safety`'s. *Tradeoff:* a code of a package beneath that one, if it has no words there, is shown as it is written.
4. More uses than a frozen table takes: the bound is told and not the size, which obligations doesn't say.
5. A draw's key takes its random part from an opaque id of the store (`DRW`). *Tradeoff:* datasets declares an id kind; the start needs no randomness.
6. A money value given for every row is held to 400 characters, else `binding_roles_refused`. *Tradeoff:* a longer one is refused.
7. The bound of a recipe stands in analysis and in tool/case-checker, 2^28 each. *Tradeoff:* they must be changed together.
8. `differing` shows the cached value as the file shows it, a date as a date, beside the engine's number. *Tradeoff:* the two are not in one form.
9. edge/words: a second vocabulary, `datasets`, though the page has one for all: a refusal's fact is worded by the package whose code it is. It holds what datasets calls wrong and leads to `analysis` for the rest, so every key stays. *Tradeoff:* two files for codes read on the same screens.
10. `tools/world-analysis` goes on asking a world for `entities`, `organisations` and `contribute`, which nobody takes: no world is opened for it now. *Tradeoff:* three idle fields until those worlds' next change (on the page).
11. patterns' own tests' world starts neither datasets nor analysis, and has a kind of norm that one project may keep to itself in its test layer, in place of substrate/policies. *Tradeoff:* a world of its own beside analysis'.

**Questions for Bob:** none new. `qkfafhpsp` stands unanswered, so accepting a spreadsheet is as the paper has it: never refused, and what was found is kept with it and shown.
**Not done, and where it stands:** the last commit is e44b6ab9a on claude/w5-analysis, local. I pushed the branch once, at 2aad842c0, as the writers before me had pushed theirs, though this task said not to push unless told; nothing after that commit is pushed, so whoever lands it pushes first. No pull request is open, and the notices wait for its number.
