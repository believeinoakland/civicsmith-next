# `sp-6`: two reads beneath `slice/question-reading`

## Met

- `substrate/analysis`, `gradeFactsOf` (flaw notice `n7gpqaq3p`): `restsOn` answers, for each input and the threshold, the documents it was taken from, down through calculations, or `null`.
- `substrate/ties`, `connectionsOf` (flaw notice `nf6my22qp`): it admits the scheduler's class. A list also says it was cut where the bound left the document asked about out of every pair, so that it had no connection to say it by; that was the very case the notice tells of, and no caller was told of it before.

## Owed by others

- `substrate/datasets`, `countedOf` (flaw notice `ng187tmv8`): no read tells the documents behind a frozen table of uses, nor those behind the visits to a draw. `restsOn` answers `null` for these, so a finding on such a calculation still reads with no mark "source withheld", and its origins undetermined. *Recommendation:* a read by the handle, at once and under the call's sight, of the documents behind a table, a set or a draw; `src/documents.ts` of `substrate/analysis` then asks it.

## For the landing of `slice/question-reading`

The lines by which it takes both up. They are not on its branch; laid over it with this unit merged in, they type-check, and its cases of conditions and of legs pass.

`src/earns.ts`, `connectionsRead`, which becomes asynchronous. From `@civicsmith/kernel-ops` it imports `call`, from `@civicsmith/substrate-ties` `connectionsOf` and `type Connection`, from `@civicsmith/substrate-entities` `type Page`; `NEIGHBOURS_PAGE_MAX`, `NeighboursCursor`, `NeighboursPage`, `neighbours`, `Relationship` and `TIES_PACKAGE` go, with the sentences that say the ops of ties refuse the call that sees the whole record:

```ts
/** The most connections one page of ties' answers. */
const CONNECTIONS = 5000;
/** Every connection of a document, and whether none was left out: a derivation that was cut may have left out any. A
 *  document that is held no longer has none. */
async function connectionsRead(
  state: State,
  node: Id<string>,
): Promise<{ readonly found: readonly Connection[]; readonly allFound: boolean }> {
  const found: Connection[] = [];
  let allFound = true;
  for (let after: string | null = null; ; ) {
    const read = await call(state.given.ops, state.whole, connectionsOf, { of: node, after, limit: CONNECTIONS });
    if (!read.ok && read.code === "end_unknown") return { found: [], allFound: true };
    const page: Page<Connection> & { readonly truncated: boolean } = must(read, "a document's connections");
    found.push(...page.items);
    allFound &&= !page.truncated;
    if (page.next === null) return { found, allFound };
    after = page.next;
  }
}
```

In `Look`: `readonly connections = new Map<string, Awaited<ReturnType<typeof connectionsRead>>>();`. In `byConnection`: `const all = look.connections.get(piece.document) ?? (await connectionsRead(look.state, piece.document));`. What follows there stands: `allFound` false gives `undetermined` where nothing better was found. Its page's row on `nf6my22qp` goes.

`src/origins.ts`, `calculationFrom`; `gradeFactsOf` is imported beside `calculationForCase`. The walk down through calculations stays, for the origins it names, and so that an input that can't be told hides no other:

```ts
/** A calculation's inputs, down through those that are calculations, and the documents they were taken from. Where one
 *  can't be told, nobody can say whose word it is. */
export function calculationFrom(state: State, calculation: Id<string>): Pick<Taken, "from" | "documents" | "spoken"> {
  const origins: From[] = [];
  const documents = new Set<Id<string>>();
  let told = true;
  const seen = new Set<Id<string>>([calculation]);
  for (const id of seen) {
    origins.push(from("calculation", id));
    const graded = orNull(gradeFactsOf(state.given.analysis, state.whole, id));
    for (const one of graded?.restsOn() ?? []) {
      if (one.documents === null) told = false;
      else for (const document of one.documents) documents.add(document);
    }
    const read = orNull(calculationForCase(state.given.analysis, state.whole, id));
    if (graded === null || read === null) {
      told = false;
      continue;
    }
    const { inputs, threshold } = read.calculation;
    for (const { ref } of inputs) {
      if ("calculation" in ref) seen.add(ref.calculation);
      else if ("table" in ref) origins.push(from("table", ref.table));
      else if ("set" in ref) origins.push(from("table", ref.set));
      else if ("draw" in ref) origins.push(from("table", ref.draw));
    }
    if (threshold !== null && "norm" in threshold) origins.push(from("standard", threshold.norm));
    if (read.workbook !== null) documents.add(read.workbook.document);
  }
  return { from: origins, documents: [...documents], spoken: told ? null : false };
}
```

`src/legs.ts`, `documentsUnder`: its line for a calculation stays as it is, `if (target.kind === "calculation") return calculationFrom(look.state, target.calculation).documents;`, and now answers every document that can be told. The end of its comment becomes "and those that a calculation's inputs were taken from." A set may hold up to 100,000 documents, so `withheldAs` stops at the first that is `document`, in place of asking of every one. Its page's row on `n7gpqaq3p` goes.

These documents are read by the scheduler's context, so none is told to a caller by its id: `withheldAs` and `OriginsShown` say a kind alone, as now.

## Must act

- `substrate/analysis` `gradeFactsOf`, `InputDocuments` -> none: it answers one part more; `slice/inquiry` reads the parts it read before, and `slice/question-reading`, not on `main` yet, takes it up as said above.
- `substrate/ties` `connectionsOf` -> none: it admits one class more, and `truncated` is told in one case more, where `ui/document` already shows that the list was cut.
