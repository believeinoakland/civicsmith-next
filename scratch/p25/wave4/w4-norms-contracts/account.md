# w4-norms-contracts: account

Done: both papers and the unit's page, committed on claude/w4-norms-contracts (on main with 533 and 534). Not pushed, no pull request. Documents alone; no package test was run.

- /home/user/w4-norms-contracts/docs/engineering/slices/splits/contracts/substrate-norms.ts: 87,134 bytes formatted, 89,708 bound (two checkers; 292 bytes under the 90,000).
- /home/user/w4-norms-contracts/docs/engineering/slices/splits/contracts/substrate-norm-binding.ts: 33,621 formatted, 34,970 bound (one checker).
- /home/user/w4-norms-contracts/docs/engineering/slices/port/owed/w4-norms-contracts.md: the page.

How checked: `node build.mjs` in /tmp/claude-0/s/952222146101/scratchpad/wave4/w4-norms-contracts makes both papers from source.ts, by the drawing's list. It shows that each of the 162 items stands in exactly one paper (RegistrationRefused in both, one a start), 120 word for word, 42 edited, each with its reason in changed.txt. Bound sizes are measured on a generated bound copy (bound-*.ts), its import files guessed for new items. tsc passes on both papers in tc/, with a small file that calls takeUpInNorms and actCiting. Every read of the code below is by eye; nothing was run.

## New items, users, reasons
norms, for norm-binding: BesideNorms, BesideHold, registerBesideNorms (the slot), NormTaking, takeUpInNorms, CitingAct, actCiting, kindHeld, relationToPropose, judgeAdoptionDetail, withNewerCaptures, knownThroughOf (readNorm's days), BODY_KINDS (one holder of who can be bound). For slice/following too: portionsOf.
norms, asked by OWED and designs: DeclarationGiven; NormName, namesOfNorms (ui/find); NormsPosition, NormChanged, normsChangedAfter (contradiction, understanding, following).
norm-binding: BINDING_FACT_ID (`NBF`), BindingFactId, NORM_BINDING_PACKAGE, NORM_BINDING_READINGS, NormBindings, NormBindingStart, RegistrationRefused, startNormBinding, AdoptionGiven, ImpositionGiven, bindingResting, withdrawBinding (`withdraw_norm_binding`), BindingPosition, BindingChanged, bindingsChangedAfter.
Changed in shape: NormsStart (work goes), the ids of Adoption, Imposition, BenchmarkDeclaration and BindingBasis, and the handle of binds, adoptionsOf and registerCommitmentsReader. The other edits are words: a package named, kernel/passages named for what may be cited, or a thing said twice left out to save size.

## Notices
Mended on paper, stays open until the code: nq7rqpe67. Closed on main by 533, its words kept: nfnfy1061, nr1596svw. Raised by this unit: nh928y9xq (binds: a norm met by one way of incorporation is passed over on another; undetermined where the norm wasn't in force), nz7s7ft7h (acceptNormsProposal: a relation's refusal loses its document and figure; `proposal_adopted` is an unstated exception to NormUnknown).

## Where the drawing or the task proved wrong
1. No test world may wait. The drawing lets nine wait, with NormsStart.work unread. kernel/work refuses a kind whose receiving op is another package's, and 11 of the 14 worlds start obligations, standards or analysis. All 14 and tools/world change on the day; the page has a way in two jobs that keeps the landing small.
2. Norms can't land first with its new promises: main's contract is 99,662 bytes. Both pieces go in one pull request.
3. A screen does withdraw adoptions: Standard, since 533. ui/subjects changes one line.
4. judgePassages became actCiting: an answer waited for, then a write by the caller, leaves a moment in which a document can be revised or withdrawn.

## Decisions, with tradeoffs
- The slot answers a hold, needed to take a proposal up; else any holder of Norms could write a relation that only a layer may write. Tradeoff: one more thing to carry.
- `mark` refuses, where today's takeUp throws. Tradeoff: a defect there would show as a refusal.
- Two feeds, one a package, of ids alone, a restricted norm's included, internal. Tradeoff: every reader must ask the reads under a sight.
- A stated end that comes is told by no feed: following asks inForce by the day. This answers following-build.md.
- DeclarationGiven reuses the types that reads answer. Tradeoff: ids are branded, so a screen casts.
- restsOn leaves out benchmarks and kind defaults of an incorporating norm, as 396's code does; so it may be empty.
- An incorporation whose event the caller may not see is no longer applied or named by binds. Stricter than today, by p80hn5.
- Standards moves to level 5 in q74d9r, since it asks binding (4). No substrate package depends on standards.

## For the units that move the code
Second handle in the start: obligations, standards, analysis; determinations (contract alone). Not following: portionsOf spares it. Worlds that must start norm-binding: obligations, standards, analysis, judgments, law, policies; case-drafts, contradiction, docket, following, import, inquiry, registers, steps; tools/world. slice/restore adds a line to its list. The rest, by piece, is under "Owes" in the page.

## For the coordinator
Changes to ORDER.md, README.md and norms.md are listed in the page and not made. Whatever is added to norms next cuts out what a layer registers.

Questions for Bob: none. No question of the canon was left open; the words to fold are in the page.
