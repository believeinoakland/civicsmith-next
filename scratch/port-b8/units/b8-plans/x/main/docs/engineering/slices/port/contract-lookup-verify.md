# Contract lookup: verification

23 December 2026. Verifies `215112a6` on `claude/contract-lookup` against harvest map §6 item 420, the task, the four standards groups (`8d8r8x`, `t0er24`, `sb2bzx`, `emxdxn`) and what the tool says of itself (`tools/canon/README.md`, its usage text, the building skill). The package's tests were not run. The probes were scripts of my own, over all 102 contracts of the checkout and over made-up contracts. "Now" marks what happens with a contract of today; "latent" marks what no contract of today shows.

## Findings

**V1. defect (now). A section's rule that covers the sections after it isn't shown with their items.** `tools/canon/cli/contracts.mjs:42,169`. A section's prose is dropped at the next section line. `packages/slice/restore/contract.ts:181` says "Every op of this section and of the next two admits the operator's class alone", refused `class_refused` before any argument is read, and recorded as the operator's; `packages/slice/export/contract.ts:245` says it of its own section and the next. `canon item slice/restore beginRestoration writePage slice/export makeManifest` shows it with none of the three, and says nothing is missing. Neither an op's own comment nor its type names `class_refused`. Breaks item 420 (an item comes with the rules it depends on).

**V2. defect (latent: no contract names a rule yet; the building skill now tells builders to). A rule pointed to from a member's comment is not followed.** `contracts.mjs:58`. Only the comment above the declaration is searched. With `/** Null when unseen (rule: sight). */` on a field of a type, `item` leaves the rule out and lists `sight` under "rules of the head they don't point to", which is false. Members' comments carry much of the promise in these contracts. Breaks the README ("An item comes with the rules that it or a type shown with it points to") and the building skill ("each comment that depends on it").

**V3. defect (latent, as V2). A named rule is cut short, or lost, by its layout.** `contracts.mjs:12,84,169`.
- A rule of two paragraphs shows only its first; the second is dropped without a word.
- `// Rule: wrap.` with its text on the next line is no rule, since a space must follow the period: a pointer to it is reported as a rule the head doesn't have, and its text is dropped.
- A rule that itself says `(rule: far)` doesn't bring `far`, which is listed as not pointed to.

**V4. gap (latent, as V2). Once a head names one rule, its unnamed paragraphs vanish from `item` without a word.** `contracts.mjs:169,177`. The answer lists the named rules left out, but not that other paragraphs of the head exist. The builder's report knows this; the user of the command isn't told. The first package mended under the building skill loses its general rules from every answer.

**V5. gap (now). The prose of a referred type's section isn't shown.** `contracts.mjs:169` takes prose from the items asked for alone. `canon item intake/acquisition readAgain` shows `TextShown` in full, but not the table of states that opens its section (`packages/intake/acquisition/contract.ts:431-453`), which says what becomes of a document when it is read again. 44 references in today's contracts cross into a section with prose in this way.

**V6. defect (now). Search can't match a word after a one-letter word in a name.** `contracts.mjs:125`. `NotASession` is split into "not" and "asession". All 61 exported names of the form `…A<Word>` fail to match by name on that word: `session` finds `NotASession` by its sentence only, `participant` puts `NotAParticipant` 16th of 17, and three aren't found at all: `actionsAtAGlance` by "glance" (0 results in `slice/action`), `NotInABatch` by "batch", `NotAPageImage` by "page". An acronym joined to a word fails likewise (`readSQLRows` by "rows"). Breaks the README ("a name counts as its parts").

**V7. defect (now). Overloaded functions are listed as constants.** `contracts.mjs:74-75`. Only a function type counts as a function. `fileKey` and `openFiles` of `kernel/store` (`packages/kernel/store/contract.ts:1279,1288`), typed by call signatures, show as `const`. So does a function typed by an alias, as `cutAfterTag: PieceCut` in `found/formats-container`. No test has either form.

**V8. defect (now). `canon uses <package> <item>` accepts a name that doesn't exist, where any package uses the whole contract.** `tools/canon/cli/canon.mjs`, `case "uses"`: the name is checked only when no row is left, and `*` rows are always kept. `canon uses kernel/store Nonsense` prints 16 uses and exits 0; `kernel/ops Nonsense` prints 35. A misspelled item looks used. The test shows the refusal only for a package without a `*` use.

**V9. gap (now). A constant bound without a type names the package's own source as another contract.** `contracts.mjs:76,166`. `canon item kernel/store FILE_PART_MIN` ends "of other contracts: ./src/files.ts FILE_PART_MIN". It isn't another contract, and it points a builder at a source file, against `pg6v0z` and `rzqj80`. The declaration is printed with its binding (`= FILE_PART_MINImpl`), against the README's "without what binds it to its code". `edge/words` has the same form.

**V10. gap (latent but for one). A typed constant's literal value is dropped without a word.** `contracts.mjs:76`. `export const MAX: number = 50;` shows as `export const MAX: number;`, and `CODES: readonly B[] = ["a", "b"]` loses its list. A literal isn't what binds an item to its code, so the text differs from the file's. Today only `DUE_GRACE_MILLISECONDS: 250 = 250` (`kernel/scheduler`) has a literal, and its type repeats it.

**V11. gap (latent). A type from another contract is misnamed or not named in two forms.** `contracts.mjs:49-51,66,167`. `export { Clock as StoreClock } from "…"` is reported as `StoreClock` of the other package, which has no such item. A type reached through `import type * as Store` isn't named at all.

**V12. gap (now). A second package can't be named by its key.** `tools/canon/cli/canon.mjs`, `itemsOf`: after the first argument, only what holds a slash is a package. `canon item kernel/store Clock 3va2xz readBundle` answers "kernel/store has no item 3va2xz, readBundle". The README says a package is named by its name, its folder or its key.

**V13. standard. The tests leave out the forms above that contracts use.** `tools/canon/test/contracts.test.mjs`. None covers a rule named in a member's comment (V2), a rule of more than one paragraph (V3), section prose that reaches past its section (V1), an overloaded or alias-typed function (V7), or `uses` with a wrong name beside a `*` use (V8). Breaks `2nzkzj`: these are promises the README makes and nothing proves.

## Checked and found right

- All 102 contracts parse; all 10,698 exported items are listed, none that `contractItems` finds is missing, and each package's key resolves to its folder.
- No item's answer is longer than its contract. One item averages 529 tokens asked for alone (median 432); the largest is `FixedWordKey` of `slice/case-document`, 10,389 of 46,820.
- `outline` and `item` read the working tree and start before the canon's client is made, so they need no network, and an unmerged change shows.
- The report's figures I recounted agree: 39 providers of `slice/case-preparation`, 904,700 tokens; heads of about 231 tokens on average; 15,828 tokens a contract; 22.5 providers a slice. I did not recount the 333 items or the 42 searches, which were the builder's choice.
- Workers safety and words as codes don't arise: this is a command run in Node, and no package changed.
