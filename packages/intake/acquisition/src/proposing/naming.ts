// Finding documents by what they name: what their readings name, and what members stated of them, each a row of its own.
import type { InformationId } from "@civicsmith/intake-capture";
import { canonicalJson, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type * as C from "../../contract.ts";
import { type Found, type FoundOrder, foundAfter, type NameRow, namesAfter, referencesOf } from "../names.ts";
import type { ArgsOf } from "../ops.ts";
import { pageOf } from "../pages.ts";
import { isResolved } from "../parts/index.ts";
import { stillThere } from "../places.ts";
import { documentInUse, firstEnded, type HeldText, textInUse } from "../standing.ts";
import type { State } from "../state.ts";
import { digestOf, foldedWords, plain } from "../values.ts";
import { nameStatedAt, statedRow } from "./stated.ts";

/** A document the call may read now, with its text, `null` where it has none: what members stated of it stands all the
 *  same. */
type InUse = { readonly document: InformationId; readonly held: HeldText | null };
function readHere(state: State, held: HeldText, { at, rowOf }: Found): C.DocumentNaming | null {
  const run = Number(rowOf.split(":")[1]);
  const [name] = namesAfter(state, held, run, at - 1, 1) as readonly (NameRow | undefined)[];
  if (name === undefined || name.at !== at) return null;
  const { kind, key, label, machineRead, places } = name;
  return {
    document: held.document,
    complete: firstEnded(state, held.document) ? held.row.complete : null,
    named: { kind, key, label, machineRead },
    place: places[0] ?? null,
    resolved: isResolved(state, held.document, referencesOf(held.document, name)),
    stated: null,
  };
}
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function statedOf(state: State, { document, held }: InUse, { at, rowOf }: Found): C.DocumentNaming | null {
  const row = statedRow(state, rowOf);
  const name = nameStatedAt(state, rowOf, at);
  if (row === null || name === null) return null;
  const { kind, key, label, machineRead, quote } = name;
  const place = plain(name.place) as unknown as NonNullable<C.DocumentNaming["place"]>;
  const references = referencesOf(document, { key, label, places: [place] });
  return {
    document,
    complete: held !== null && firstEnded(state, document) ? held.row.complete : null,
    named: { kind, key, label, machineRead },
    place,
    resolved: isResolved(state, document, references),
    stated: {
      reading: row.stated,
      by: row.by,
      at: row.at,
      fromMachine: row.from !== null && row.from.machine !== null,
      still: stillThere(state, document, name.place, quote),
    },
  };
}

export function documentsThatName(
  state: State,
  ctx: CallContext,
  { names, after, limit }: ArgsOf<typeof C.documentsNaming>,
): Outcome<C.AcquisitionPage<C.DocumentNaming>, "position_malformed", OffendingItems> {
  const asked = "key" in names ? names : { words: foldedWords(names.label) };
  const documents = new Map<string, InUse | null>();
  /** One document may name a thing in very many rows, and is judged once an answer. */
  const inUseOf = (document: string): InUse | null => {
    const known = documents.get(document);
    if (known !== undefined) return known;
    const one = documentInUse(state, ctx, document);
    const text = one.ok ? textInUse(state, ctx, document) : null;
    const now = one.ok ? { document: one.value.document, held: text?.ok === true ? text.value : null } : null;
    documents.set(document, now);
    return now;
  };
  return pageOf<Found, C.DocumentNaming>(
    state,
    ctx,
    {
      list: ["documents_that_name", digestOf(canonicalJson(plain(names)))],
      after,
      limit,
      says: ({ named: { kind, key, label } }) => `${kind}${key ?? ""}${label ?? ""}`,
    },
    (from, most) => foundAfter(state, asked, from as FoundOrder | null, most),
    (found) => {
      const one = inUseOf(found.document);
      if (one === null || !found.matches) return { order: found.order, item: null, isSeen: one !== null };
      if (found.source === "stated") return { order: found.order, item: statedOf(state, one, found) };
      return { order: found.order, item: one.held && readHere(state, one.held, found), isSeen: true };
    },
  );
}
