// Finding documents by what they name: what their readings name, and what members stated of them, each a row of its own.
import { canonicalJson, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type * as C from "../../contract.ts";
import { type Found, type FoundOrder, foundAfter, type NameRow, namesAfter, referencesOf } from "../names.ts";
import type { ArgsOf } from "../ops.ts";
import { pageOf } from "../pages.ts";
import { isResolved } from "../parts/index.ts";
import { stillThere } from "../places.ts";
import { firstEnded, type HeldText, textInUse } from "../standing.ts";
import type { State } from "../state.ts";
import { digestOf, foldedWords, plain } from "../values.ts";
import { nameStatedAt, statedRow } from "./stated.ts";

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
function statedOf(state: State, held: HeldText, { at, rowOf }: Found): C.DocumentNaming | null {
  const row = statedRow(state, rowOf);
  const name = nameStatedAt(state, rowOf, at);
  if (row === null || name === null) return null;
  const { kind, key, label, machineRead, quote } = name;
  const place = plain(name.place) as unknown as NonNullable<C.DocumentNaming["place"]>;
  const references = referencesOf(held.document, { key, label, places: [place] }, quote);
  return {
    document: held.document,
    complete: firstEnded(state, held.document) ? held.row.complete : null,
    named: { kind, key, label, machineRead },
    place,
    resolved: isResolved(state, held.document, references),
    stated: {
      reading: row.stated,
      by: row.by,
      at: row.at,
      fromMachine: row.from !== null && row.from.machine !== null,
      still: stillThere(state, held.document, name.place, quote),
    },
  };
}

export function documentsThatName(
  state: State,
  ctx: CallContext,
  { names, after, limit }: ArgsOf<typeof C.documentsNaming>,
): Outcome<C.AcquisitionPage<C.DocumentNaming>, "position_malformed", OffendingItems> {
  const asked = "key" in names ? names : { words: foldedWords(names.label) };
  const texts = new Map<string, HeldText | null>();
  /** One document may name a thing in very many rows, and is judged once an answer. */
  const textOf = (document: string): HeldText | null => {
    const known = texts.get(document);
    if (known !== undefined) return known;
    const held = textInUse(state, ctx, document);
    texts.set(document, held.ok ? held.value : null);
    return held.ok ? held.value : null;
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
      const held = textOf(found.document);
      const make = found.source === "read" ? readHere : statedOf;
      const item = held === null || !found.matches ? null : make(state, held, found);
      return { order: found.order, item, isSeen: held !== null };
    },
  );
}
