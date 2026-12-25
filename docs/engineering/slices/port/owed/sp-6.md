# `sp-6`: two reads beneath `slice/question-reading`

## Met

- `substrate/analysis`, `gradeFactsOf` (flaw notice `n7gpqaq3p`): `restsOn` answers, for each input and the threshold, the documents it was taken from, down through calculations, and whether they are all of them. A table declared from several documents tells each, a draw with a question the testimony and exhibits of its visits, and a workbook its own file.
- `substrate/ties`, `connectionsOf` (flaw notice `nf6my22qp`): it admits the scheduler's class. A list also says it was cut where the bound left the document asked about out of every pair, so that it had no connection to say it by; that was the very case the notice tells of, and no caller was told of it before.

## Owed by others

- `substrate/time`, with `substrate/obligations`, `substrate/norms` and `slice/content` (flaw notice `n4ekap81t`): the documents behind an event, an obligation, a norm or a member's own account that a frozen set or a frozen table of uses holds are told by nothing that this package may ask. `restsOn` tells the other documents and says that they are not all, so a finding on such a calculation reads undetermined on capture in a published case, and its origins undetermined. *Recommendation:* each package that keeps such rows answers the documents behind one, as it answers how one stands (`eventsOutside`, `dutiesOutside`), and the composition root joins them for this package.

## Decided here

- `substrate/analysis`, `restsOn`: which documents a table was declared from, and which testimony and exhibits a draw's visits rest on, is learned from what `datasetsOutside` asks of the reader it is given: it answers how each thing stands by which a table, a set or a draw is seen, and so asks of each. `substrate/datasets` needs no read of its own for it, and `ng187tmv8` asks nothing more of `countedOf`.
- `substrate/analysis`, `restsOn`: that a table was declared from another document too is told to the scheduler's context alone, since another call may not see that one (`m3nb22`).

## For the landing of `slice/question-reading`

The lines by which it takes both up. They are not on its branch; laid over it with this unit merged in, they type-check, and its cases of conditions, of legs and of strength pass. None of them has a calculation whose documents are not all told, or in a published case: whoever lands them proves that such a leg reads undetermined on capture, and that one on a withheld source's table is marked.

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

`src/origins.ts`, `calculationFrom`; `gradeFactsOf` is imported beside `calculationForCase`. The walk down through calculations stays, for the origins it names:

```ts
/** A calculation's inputs, down through those that are calculations, and the documents they were taken from. Where
 *  those are not all told, nobody can say whose word it is, and `spoken` is `false`. */
export function calculationFrom(state: State, calculation: Id<string>): Pick<Taken, "from" | "documents" | "spoken"> {
  const origins: From[] = [];
  const documents = new Set<Id<string>>();
  let told = true;
  const seen = new Set<Id<string>>([calculation]);
  for (const id of seen) {
    origins.push(from("calculation", id));
    const graded = orNull(gradeFactsOf(state.given.analysis, state.whole, id));
    for (const one of graded?.restsOn() ?? []) {
      told &&= one.whole;
      for (const document of one.documents) documents.add(document);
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
  }
  return { from: origins, documents: [...documents], spoken: told ? null : false };
}
```

`src/legs.ts`: `documentsUnder` says whether the documents are all told, and `withheldAs` passes it on. Where they are not, and none of those told is a withheld source's, the record can't tell whether the case withholds one, so the letter on capture is undetermined there and never the stronger one (`8ghvb1`, `0ntazy`). A set may hold up to 100,000 documents, so the first that is `document` settles it:

```ts
/** What a leg is taken from where its source may not be named in public. Of several documents, the first of `document`
 *  and `shown_genuine` that any of them is. `told`: whether the record can tell that it is no worse. */
// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
type Withheld = { readonly as: WithheldAs | null; readonly told: boolean };
function withheldAs(look: Look, target: LegTarget, earns: Earns): Withheld {
  const { given, whole } = look.state;
  if (earns.relaysUnnamed) return { as: "account", told: true };
  const under = documentsUnder(look, target, earns);
  let as: WithheldAs | null = null;
  for (const document of under.documents) {
    const rests = restsOf(given.sources, whole, document, "public");
    if (rests.ok && (rests.value === "no_source" || rests.value === "named")) continue;
    if (!rests.ok || !must(isShownGenuine(given.sources, whole, document), "a document just read"))
      return { as: "document", told: true };
    as = "shown_genuine";
  }
  return { as, told: under.whole };
}
/** The documents that what a leg names is taken from: a passage's own, those a law or an occurrence stands in, and
 *  those that a calculation's inputs were taken from; and whether they are all of them. */
function documentsUnder(
  look: Look,
  target: LegTarget,
  earns: Earns,
): { readonly documents: readonly Id<string>[]; readonly whole: boolean } {
  if (target.kind === "calculation") {
    const { documents, spoken } = calculationFrom(look.state, target.calculation);
    return { documents, whole: spoken === null };
  }
  if (target.kind === "content")
    return { documents: parseId(OBSERVATION_ID, target.document).ok ? [] : [target.document], whole: true };
  const isText = target.kind === "standard" || target.kind === "occurrence";
  return { documents: isText ? earns.rows.filter((row) => row !== earns.startedBy) : [], whole: true };
}
```

In `factsOf`, whose `credit` and `sourceWithheld` take `withheld.as`:

```ts
  const withheld = asked.audience === "public" ? withheldAs(look, target, earns) : { as: null, told: true };
  const bounds = ownBounds(held, earns, counts);
  const untold: readonly Bound[] =
    withheld.told || bounds.capture.length === 0 ? [] : [{ kind: "input", letter: null }];
  // in what it answers
    own: { ...bounds, capture: [...bounds.capture, ...untold] },
```

Its page's row on `n7gpqaq3p` goes.

These documents are read by the scheduler's context, so none is told to a caller by its id: `withheldAs` and `OriginsShown` say a kind alone, as now.

## Must act

- `substrate/analysis` `gradeFactsOf`, `InputDocuments` -> none: `gradeFactsOf` answers one part more; `slice/inquiry` reads the parts it read before, and `slice/question-reading`, not on `main` yet, takes it up as said above.
- `substrate/ties` `connectionsOf` -> none: it admits one class more, and `truncated` is told in one case more, where `ui/document` already shows that the list was cut.
