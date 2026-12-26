// The versions of an address: what the record holds of it, and which are newer than one. Both are read from the arrivals
// that `addressServings` answers.
import { normalizeAddress } from "@civicsmith/found-html-capture";
import {
  type AddressServed,
  addressServings,
  arrivalsOf,
  documentsSeen,
  holdersOf,
  type InformationId,
  type PositionMalformed,
} from "@civicsmith/intake-capture";
import {
  compareInstants,
  type Id,
  type Instant,
  instantAt,
  type Outcome,
  parseSha256,
  type Sha256Hex,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { DOCUMENTS_MAX } from "./declare.ts";
import { Repeats, renditionsOf } from "./repeats.ts";
import { type Facts, factsOf, isSeen, isWithin, positionAt, positionRead, State } from "./state.ts";
import { accept, limitOf, must } from "./values.ts";

type At = { readonly address: string } | { readonly capture: string };

/** One document of those asked for, by its arrivals there. A copy that its publisher served counts so, though an
 *  archive or a member brought the same. */
// canon:vxq35y — A capture from the publisher and a capture through an archive are versions of one document
function versionOf(
  capture: Sha256Hex,
  entered: Instant,
  isCut: boolean,
  servings: readonly AddressServed[],
): Omit<C.AddressVersion, "document" | "repeats"> {
  const served = servings
    .filter((one) => one.by !== "stated")
    .flatMap((one) => one.at ?? [])
    .sort(compareInstants);
  const by = (["publisher", "archive", "stated"] as const).find((way) => servings.some((one) => one.by === way));
  return { capture, at: served[0] ?? entered, last: served.at(-1) ?? entered, by: by ?? "no_address", cut: isCut };
}

function versionsOf(state: State, ctx: CallContext, at: At): readonly Omit<C.AddressVersion, "repeats">[] {
  const hold = state.given.captureHold;
  const found = new Map<InformationId, { readonly capture: Sha256Hex; readonly servings: AddressServed[] }>();
  if ("address" in at)
    for (const one of addressServings(hold, at)) {
      const before = found.get(one.document);
      if (before === undefined) found.set(one.document, { capture: one.capture, servings: [one] });
      else before.servings.push(one);
    }
  else {
    const capture = must(parseSha256(at.capture), "a digest its parser took");
    const holders = holdersOf(state.given.capturing, capture).map((one) => one.document);
    // An archive or a page that holds the bytes among its files is no document of them.
    for (let from = 0; from < holders.length; from += DOCUMENTS_MAX)
      for (const seen of documentsSeen(hold, ctx, holders.slice(from, from + DOCUMENTS_MAX)))
        if (seen?.capture === capture)
          found.set(seen.document, { capture, servings: [...addressServings(hold, { document: seen.document })] });
  }
  const documents = [...found.keys()].filter((document) => isSeen(state, ctx, document));
  return factsOf(state, documents)
    .flatMap((facts) => {
      const one = facts === null ? undefined : found.get(facts.document);
      if (facts === null || one === undefined) return [];
      const { document, entered, addressCut } = facts;
      return [{ document, ...versionOf(one.capture, entered, addressCut, one.servings) }];
    })
    .sort((a, b) => (keyOf(a) < keyOf(b) ? 1 : -1));
}
/** Instants are written in either of two precisions, and are put in order by one. */
const orderOf = (at: Instant, document: string): string => `${instantAt(Date.parse(at), "millisecond")} ${document}`;
const keyOf = (one: { readonly last: Instant; readonly document: string }): string => orderOf(one.last, one.document);

export async function heldAtRun(
  state: State,
  ctx: CallContext,
  args: { readonly at: At; readonly after: string | null; readonly limit: number },
): Promise<Outcome<{ items: C.AddressVersion[]; next: string | null }, PositionMalformed>> {
  const list = `held at\n${JSON.stringify(args.at)}`;
  const from = positionRead(state, list, args.after);
  if (!from.ok) return from;
  const rest = versionsOf(state, ctx, args.at).filter((one) => from.value === null || keyOf(one) < from.value);
  const repeats = new Repeats(state);
  const items = rest
    .slice(0, limitOf(args.limit, DOCUMENTS_MAX))
    .map((one) => ({ ...one, repeats: repeats.of(ctx, one.document) }));
  const last = items.at(-1);
  return accept({
    items,
    next: rest.length > items.length && last !== undefined ? positionAt(state, list, keyOf(last)) : null,
  });
}

/** Each address's servings are walked from the last of the document asked of. A copy counts as newer unless it holds the
 *  same as the serving just before it, machinery apart; and the serving before it is the last that everybody who sees
 *  both the copy and the document asked of sees too, so that a copy is never told apart, or held the same, by one that
 *  some of them may not see. */
// canon:78jct7 — A new capture of the same address is a new document, and its passages are new content
// canon:pr6j14 — "No newer version" is said only where the version history was read
export const newerDocuments: typeof C.newerDocuments = (handle) => (document) => {
  const state = State.of(handle);
  const hold = state.given.captureHold;
  const servings = addressServings(hold, { document });
  const own = servings.filter((one) => !one.cut && one.at !== null);
  if (own.length === 0) return servings.length > 0 || factsOf(state, [document])[0]?.addressCut === true ? null : [];
  const newer = new Map<InformationId, string>();
  for (const address of new Set(own.map((one) => one.address)))
    for (const [one, last] of newerAt(state, document, address))
      if (last > (newer.get(one) ?? "")) newer.set(one, last);
  return [...newer].sort(([, a], [, b]) => (a < b ? 1 : -1)).map(([one]) => one);
};

/** The documents newer at one address, each with its last serving there, as `orderOf` writes it. */
function newerAt(state: State, document: Id<string>, address: string): ReadonlyMap<InformationId, string> {
  // What a member only says was published there tells no serving; the document asked of is the one exception, since it is
  // from there that the question is asked.
  const servings = addressServings(state.given.captureHold, { address })
    .flatMap(({ at, ...one }) =>
      at === null || (one.by === "stated" && one.document !== document) ? [] : { ...one, at },
    )
    .reverse();
  const documents = [...new Set(servings.map((one) => one.document))];
  const limits = new Map(factsOf(state, documents).map((one, at) => [documents[at], one?.limitedTo ?? null]));
  const same = renditionsOf(state, documents);
  const isChange = (one: { readonly document: InformationId }, before: { readonly document: InformationId }): boolean =>
    before.document !== one.document &&
    !(same.has(one.document) && same.get(one.document) === same.get(before.document));
  const newer = new Set<InformationId>();
  const last = new Map<InformationId, string>();
  servings.forEach((one, at) => {
    last.set(one.document, orderOf(one.at, one.document));
    if (one.document === document) newer.clear();
    else if (at > 0) {
      const seers = [limits.get(document as InformationId) ?? null, limits.get(one.document) ?? null];
      for (let i = at - 1; i >= 0; i -= 1) {
        const before = servings[i];
        if (before === undefined || !seers.some((of) => isWithin(limits.get(before.document) ?? null, of))) continue;
        if (isChange(one, before)) newer.add(one.document);
        break;
      }
    }
  });
  return new Map([...newer].map((one) => [one, last.get(one) ?? ""]));
}

// canon:78jct7 — A new capture of the same address is a new document, and its passages are new content
// canon:pr6j14 — "No newer version" is said only where the version history was read
// canon:vxq35y — A capture from the publisher and a capture through an archive are versions of one document
export const versionsServed: typeof C.versionsServed = (handle, ctx, document) => {
  const state = State.of(handle);
  const hold = state.given.captureHold;
  const [own = null] = factsOf(state, [document]);
  if (own === null || !isSeen(state, ctx, document)) return [];
  if (own.addressCut) return null;
  if (own.address === null) return [];
  const servings = addressServings(hold, { address: own.address })
    .flatMap(({ at, ...one }) => (at === null ? [] : { ...one, at }))
    .reverse();
  // An archive's copy of a document that its publisher had served by the time it entered came after that, however long
  // before the archive took it, and doesn't move back where the list begins.
  const isFromPublisher = servings.some(
    (one) => one.document === document && one.by === "publisher" && compareInstants(one.at, own.entered) <= 0,
  );
  const start = servings.findIndex((one) => one.document === document && !(one.by === "archive" && isFromPublisher));
  if (start === -1) return addressServings(hold, { document }).length > 0 ? null : [];
  const since = servings.slice(start);
  // canon:m3nb22 — A count is a disclosure
  const seen = [...new Set(since.map((one) => one.document))].filter((one) => isSeen(state, ctx, one));
  const facts = new Map(factsOf(state, seen).map((one, at) => [seen[at], one]));
  const repeats = new Repeats(state);
  const archived = new Set<InformationId>();
  const served: C.VersionServed[] = [];
  let before: Instant | null = null;
  since.forEach((one, at) => {
    const held = facts.get(one.document) ?? null;
    if (held === null) return;
    const came = held.entered;
    if (at > 0 && (one.by === "stated" || (one.by === "archive" && !cameByArchive(state, one, held)))) return;
    if (one.by === "archive") {
      if (archived.has(one.document)) return;
      archived.add(one.document);
    }
    if (served.at(-1)?.document === one.document) return;
    const own = later(one.at, came);
    // The turn is known once both of its sides are.
    served.push({ document: one.document, repeats: repeats.of(ctx, one.document), at: later(own, before ?? own) });
    before = own;
  });
  return served;
};

const later = (a: Instant, b: Instant): Instant => (compareInstants(a, b) < 0 ? b : a);

/** Whether an archive's copy at this address is what brought its document in, so that the entry tells when that copy came:
 *  the document was fetched, this is the first address it came at, and no publisher had served it anywhere by then. The
 *  first address is that of the facts only while none of its addresses was cut back. */
function cameByArchive(state: State, copy: AddressServed, { address, entered }: NonNullable<Facts>): boolean {
  const { document } = copy;
  return (
    address !== null &&
    normalizeAddress(copy.address) === normalizeAddress(address) &&
    arrivalsOf(state.given.capturing, document)[0]?.came === "fetched" &&
    !addressServings(state.given.captureHold, { document }).some(
      (one) => one.cut || (one.by === "publisher" && one.at !== null && compareInstants(one.at, entered) <= 0),
    )
  );
}
