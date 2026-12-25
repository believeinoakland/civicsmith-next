# Blind findings, kernel/authority at fd2ed1b7

V1 (standard) packages/kernel/authority/src/values.ts:34-46 (`plain`, `byName`); packages/kernel/authority/CLAUDE.md:25.
The doc comment of `byName` promises "a letter with an accent among the plain ones", and CLAUDE.md repeats it. The
folding is NFD less \p{Mn}, so letters with no decomposition are not folded: run on names, "Øster" and "Łódź" sort after
"Zoning", not beside "ostrich" and "lodge" (check/order.mjs). `ownProjects` then lists such projects last. The contract's
"in order of name" is loosely kept; the stated rule is not.
Source: the function's own promise and ownProjects' "in order of name"; 253mer (a comment says how the code works).

Nothing else found: contract equals the paper but for its binding; projectOrigin, ownProjects and lifecycleReader hold
for a hidden, discoverable, purged or invited-to original, custody, invited, bare and away callers, by reading.
