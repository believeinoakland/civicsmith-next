# Left on claude/sm-b19-versions

**Not merged before item 1304 is on main** (section 5 of paper-read.md lists what 1304 must hold; check it first). Until slice/case-checks is done, a case can say "binds" where only a hidden later version stood against it, with nothing beside.

## Done, a commit each, pushed
substrate/norms (2.1), substrate/norm-binding (2.2), slice/norm-answers (2.3); and the first reader's mend, 1610588452 (norms, norm-binding); the second reader's, 1dddd7d6d0 (all three: a relation and an override go by their own letters). The third reader's: a day that a counted paper gives of a law left out counts (all three). The three new test files passed by `pnpm once` on that mend; after it only a comment of norm-binding's contract changed, so the cache may run them again with their packages.

## Not done
1. **slice/case-checks/src/bound.ts** (Port's), over 1304:
   - `restingElse` gets one more argument, `may: readonly MayEnd[]`. `boundOver` makes it ONCE, before its two calls: `mayEndBy(bindings, whole(), [...new Set(leads.flatMap(({ norm, laws, provisions }) => [norm, ...laws, ...provisions.map((one) => one.norm)]))])`.
   - Add to the set: `may.filter(({ id, documents }) => isLost(documents ?? ofEvent(id))).map(({ id }) => id)`.
   - **Not only a leak while undone: on this branch it makes a leg firm falsely.** `isUntold ? [next]` still puts into the set a version whose text counts and whose first day alone doesn't, and norms now passes over whatever is in the set (W1).
   - In the `takenBack` part `isUntold` goes, and with it `ofStart` and the `normOf` import if nothing else uses it. The `link` part stays; so does `reversals ... next`, by its text alone.
   - That part names of `takenBack` only `link`: compare `uncountedOf` in slice/norm-answers/src/list.ts, which names relation, event, `next` and `link`. `reversals` of the leads gives the first three.
   - Nothing there goes to `silent`: every norm it leaves out is left out by its documents.
   - New cases, in a small file of their own: (a) a law repealed and replaced by papers that don't count: "binds", with 1304's conflict beside it, which moves once a paper is opened to the project; (b) a visible override whose end only a hidden paper dates: undetermined where it said "binds"; (c) the same of the overriding norm's own first day; (d) a paper that counts but may not go: undetermined; (e) a repeal whose own letter counts, by a law of which another document doesn't: no "binds". `mayEndBy` gives the letter alone, so the filter as written is enough.
     A project-limited statute can't be declared (`restriction_refused`): limit its paper later, or use `mayGo`. `recordOverride` takes policies alone; over a law use `writeOverride` with the law layer's hold.
   - Search its old cases for `not_known`/"undetermined" whys before the first run. None names a hidden repeal, by paper-read.md.
2. notice-7.md (a law's own first day, a known-through record): not raised, not built.
3. Join with Port's `nxy87nzpv` in substrate/norms: contract.ts stands at 99,906 bytes (94 left).

## Types run
norms, norm-binding, norm-answers, case-checks, determinations, success-records: pass. Not run: the other packages that rest on norms or norm-binding; the contracts change by additions alone (`versionsBeside`, `mayEndBy`, `MayEnd`, an optional last argument of `bindsWithout`).

## To run (the reader, once, after the reader's mends)
`pnpm check packages/substrate/norms packages/substrate/norm-binding packages/slice/norm-answers`; after 1 also `packages/slice/case-checks`; and `packages/edge/words` (new type `MayEnd`, which has no codes). Behavior changed behind unchanged items (`inForce`, `versionInForce`, `overridesAt` with `uncounted`; `stoodFor`): `packages/slice/determinations packages/slice/success-records packages/slice/counsel-packets`.
