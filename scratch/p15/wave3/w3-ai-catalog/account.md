# w3-ai-catalog: account

Branch claude/w3-ai-catalog, from origin/claude/w2-authority with origin/main merged (49509582). Read this unit's change against 49509582. Not pushed.

**Done**
- `slice/ai-catalog` has its code: the list and its reader, the AIs allowed, checks, keep-away, a team's own AI and its tests, 13 tables, the consumers `ai-list` and `ai-catalog-upkeep`. New in it: `src/held.ts` (`catalogHeld`, the slot). `slice/ai-accounts` rests on it (`src/catalog.ts` fills the slot), dropped the 95 items, 18 ops and what went with them, and merges `aiChanges` from both. `app/plane`, `edge/words` (new `codes/slice-ai-catalog.ts`, wording unchanged) and the test of `slice/restore` are in step. No other user still had an old import.
- The merge with main: the words of `kernel/members` stand in `outside/`, as they did while `kernel/authority` had them.
- Compacted lines of pull request 279: found by its diff, since blame can't see past the shallow clone. In the code and tests two lines were left: one statement in `calls.ts` (gone here) and one canon citation in `list.test.ts` (fixed text).

**Contract changes beside the paper**
- `CatalogNow.plans` added, on the paper too: `chooseAssistant` gives the built-in account at once from the list held, and `CatalogNow` had no way to find that plan. User: `slice/ai-accounts`.
- `slice/ai-accounts`: `AiAccountsReach` keeps `send`, and a consumer `ai-counts` sends the counts, until `slice/ai-use` has its code.
- Today's words stand for all that the task leaves to the next unit; also `Recipient` ("or address").
- "Must act": `dist/ai-list` and `fleet/ai-tester`, comments that name the old package.

**Faults found in the moved code, and mended**
- A test stopped while the upkeep was reading it was written down as stopped though the tester was never asked: it could go on spending (`followTest`; tested).
- Two sendings at once sent a test's results twice (`sendTestResults`, now under a claim; tested).
- The catalog was read before a later wait in `allowAis`, `switchAccount`, `acceptWarning`, `setAccountAis`, `setLimits`, `lendable`; `credential` didn't wait for the shipped list.
- `connectAccount` could put an account on the plan of an AI removed while the rest was waited for (tested).
- The name by which a model that is gone was looked up could be read two ways (now JSON).

**Technical decisions, each with its tradeoff**
- Tables of the new package begin in their final shape, with no steps from older ones, and `slice/ai-accounts` drops the step for checks: nothing is installed (item 529). A development copy with rows would lose those settings.
- The slot's `planGone` keeps in memory the accounts it removed until `settled`, called in the same turn, which checks each against its row. Where the program stops between, the upkeep finds what is left, after its usual grace.
- Before the accounts are registered no list is taken at all, a first one too, and the shipped one isn't marked judged. A catalog started alone has no list.
- `offered` answers `needs_newer_release` for an AI there is none of, the type having no other word.
- The built-in account is given in the transaction of the choice, or of the list, so both land or neither.
- `lists.ts`, `gate.ts` and `signing.ts` of the tests stand in both packages: a test reads no other package's code. The cost is two copies to keep.
- Changes of one instant now read accounts first, then the catalog's, as the paper says.

**Tests** moved with what they prove; those that crossed are split. New: the slot, `changes`, `aiChanges` over both packages, and the three mends marked tested. One dropped: the step that brought checks and own AIs from an older shape of tables that are now new. `pnpm check` over the five changed packages: 141 tasks, none failed.

**Notices**
- Closed by this unit once it has a pull request number: njgnczs93 (`41ck40`), ncv8x44bz (`kafe1f`), nk2d1jxeq (`j69h1r`); none asks anything of the code.
- Taken by the next unit: nn00y8wa1 and nnd1cd54m (`x25wvn`), ne2r2j8zp (`jg6v82`), whose sites now stand in `slice/ai-catalog`.
- n686j81az (`yq0xme`) is `slice/ai-use`'s.

**Still so:** the contract of `slice/ai-accounts` is 113,655 bytes until `slice/ai-use` takes its items; that of `slice/ai-catalog` is 69,435.

**For Bob:** nothing.
