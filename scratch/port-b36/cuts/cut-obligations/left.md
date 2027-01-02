# cut-obligations: what part 1 leaves for part 2 (25 December 2026)

**Built (commit on claude/cut-obligations, base in `base`, the contract as it was in `before.ts`).** (a) and (b):
- `packages/substrate/obligation-forms`: contract.ts (31,062 bytes; about 31,700 bound), CLAUDE.md with its keys (2c0b51 and the 8 it implements), package.json, tsconfig.json. No src/, no test/.
- `packages/substrate/obligations`: contract.ts (76,873), the 32 passed on by name under a section line; manifest, references, lockfile; `bindingReader` told as `substrate/people`'s in the contract, src/handle.ts and CLAUDE.md; CLAUDE.md says what goes to the forms.
- `node check.mjs` here: all 150 items in exactly one contract, word for word; only `bindingReader` differs, as asked. Run it again after you bind (it ignores the binding). `split.mjs` made both files: don't run it again, it would overwrite them.
- Both packages type-check (`tsc -b`, obligations with its tests). NO test was run: `export declare` has no value, so nothing that starts obligations runs until you bind the forms.

**What you must know**
1. In the forms 11 items stand `export declare const`: the four lists, `TEXT_MAX`, and six functions. Bind as elsewhere (`export const x: T = xImpl`). names.test.ts reads `export declare const` as "not built".
2. Frame: package.json's `typecheck` is `tsc -b` as there is no test folder. With your test for `namedIn` add test/tsconfig.json (as kernel/record-declared's), make it `tsc -b test`, and put `packages/substrate/obligation-forms/test` in the root's tsconfig.json. `@types/node` is there already. turbo.json isn't needed.
3. Signatures that differ from the code that moves:
   - `readFields` answers an `Outcome` (codes `arguments_malformed`, `text_malformed`, `vocabulary_unknown`, `date_malformed`, detail `OffendingItems`), not `Misshapen`.
   - `amountNamed` takes the fields' value and leaves the due date's lead aside itself: `leadAside` moves with it. Its answer's type lists the eight keys; told.ts's `Field` can take `NonNullable<ReturnType<typeof amountNamed>>`.
   - `namedIn` gives `passages`, `normsBeside`, `entities` (`EntityId`, was string).
   - `statedDayStands(fields, byLaw)` is `!misstated(fields, law)`; `LAW_KINDS` stays in obligations.
   - `occurrenceKeyOf(obligation: ObligationId, kind: TriggerKind, ref)`: obligations passes plain strings in named.ts, transitions.ts, overdue-now.ts and occurrences.ts (`deriveOccurrence`), so each needs the type or `as ObligationId`.
4. `FIELD_KEYS` moves with `readFields` and is no contract item, but `reviseRun` (src/acts.ts) asks it which keys `changes` may have. Two ways: judge against the stored fields after they are read (`Object.hasOwn(stored, key)`; a malformed key of an unknown obligation is then told `obligation_unknown`), or, with no difference at all to a caller, a `Record<keyof ObligationFields, true>` in acts.ts, which the compiler holds to the type (as `EVENT_KINDS` is). I recommend the second.
5. `PROSE_MAX` becomes `TEXT_MAX` of the forms, for obligations' `memberText` and `textTold` too. `LIST_MAX` in obligations is mostly the page's limit; the forms' 500 is promised in `readFields`.
6. `passage`, `keysAre`, `idText`, `isObject`, `memberText`, `isWords`, `dateTime` are read on both sides (proposals.ts, money.ts, acts.ts, handle.ts): small plumbing, in both (item 595). `oneOf` and `PLACES` stay in declare.ts; find.ts, reads.ts and declare.ts's `modelUses` take the lists from the forms.
7. obligations' CLAUDE.md still names `misstated` in src/fields.ts ("What sets a due date"): change it with the code. Its contract's comment of `bindingReader` changed, which is a changed item with no act to take: the `*` -> none line covers it.
8. edge/words' codes file names a local type `Told` of the facts; the texts' and lists' field codes are told by the forms now.
9. `REASON_TEXT_MALFORMED` was not on main nor on any pushed claude/rw-* when I looked (no such branch, and no claude/fg-money-sums, on origin). Look again; else write it.

**Contract changes, with users:** no item changed but `bindingReader`'s comment (used by app/plane). The nine new items are used by obligations alone. "Must act": `substrate/obligations` `*` -> none.

**Notices of substrate/obligations (k7jj2s), to close by the pull request's number:** `n6mw5wwy0` (the entry says of the forms what this builds) and `n6x31f2qa` (a reworded entry cited nowhere here; asks nothing). `nrh3zb8ea` is met by your (g).

**The canon is folded already:** 2c0b51 (`substrate/obligation-forms`) and k7jj2s are there, so "For the canon" on the page is empty, and the landing waits for nothing.

**Decisions, each with its tradeoff**
- The new items stand in one last section, "what is said of both by their text alone", which obligations doesn't pass on: by the place an item stands in, one knows whether to pass it on.
- `readFields` tells its limits (500 in a list, `TEXT_MAX`) in its comment: a changed list limit then changes the contract.
- `Named` keeps doubles, as the code did: whoever needs each once makes a set, as find.ts and neighbours.ts do.
- The forms came to 31 thousand where the drawing expected 29: the comments of the nine are fuller, as each names who calls it. Far under every limit.

**Questions for Bob:** none.
