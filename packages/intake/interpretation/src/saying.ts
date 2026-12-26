// What a document says: what its kind's reader found, a page of it at a time, and which documents name something.
import type { Extent } from "@civicsmith/found-passages";
import type { AsData } from "@civicsmith/intake-file-safety";
import { ACQUISITION_PAGE_MAX, ASSISTANT_READS } from "@civicsmith/intake-text";
import type { Id, JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { factsHeld, foundHeld, type Thing, thingsHeld } from "./found.ts";
import { keptAt, thingsKept } from "./kept.ts";
import { findsKey, findsWord, numbersIn, wordsOf } from "./names.ts";
import { placeAfter, positionAt } from "./positions.ts";
import { State, seesDocument, textStands } from "./state.ts";
import { statedName } from "./stated.ts";
import { DRAWN, NAME_WORDS } from "./tables.ts";
import { accept, limitOf, refuse } from "./values.ts";

const shown = (place: Extent): AsData<Extent> => place as unknown as AsData<Extent>;
const namedOf = ({ kind, key, label, facts, places, machineRead }: Thing): C.Named => ({
  kind,
  key,
  label,
  facts,
  places: places.map(shown),
  machineRead,
});

type Facts = Readonly<Record<string, JsonValue>>;
const sizeOf = (value: unknown): number => JSON.stringify(value).length;
/** The facts of a document whole as they fit in so many characters: the longest left out, and named. */
// canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
function factsWithin(facts: Facts, most: number): Facts {
  const kept = new Map(Object.entries(facts));
  const byLength = [...kept].map(([name, value]) => ({ name, size: sizeOf({ [name]: value }) }));
  byLength.sort((a, b) => b.size - a.size);
  const notShown: string[] = [];
  let total = byLength.reduce((sum, { size }) => sum + size, 0);
  for (const { name, size } of byLength) {
    if (total <= most) break;
    kept.delete(name);
    notShown.push(name);
    total -= size;
  }
  return notShown.length === 0 ? facts : { ...Object.fromEntries(kept), notShown };
}

type Reading = Parameters<typeof C.contentRead>[2];
/** What is found of a document, all of it but what is kept from the call: a thing as `thingsKept` says, and the facts of
 *  the whole, which have no place, wherever any of the text is. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
function contentTold(state: State, ctx: CallContext, { document, after, limit }: Reading) {
  const text = textStands(state, ctx, document);
  if (!text.ok) return text;
  // The reader of a kind runs over the whole text, so while a first reading lands there is nothing to tell.
  const found = text.value.stands === "read" ? foundHeld(state, document) : null;
  if (found === null) return refuse("text_waiting");
  // A document read again has another list, and a place in the one before is none in it.
  const list = `content\n${document}\n${found.at}`;
  const from = placeAfter(state, list, after);
  if (!from.ok) return from;
  const isAssistant = ctx.class === "assistant";
  const most = limitOf(limit, isAssistant ? ASSISTANT_READS.items : ACQUISITION_PAGE_MAX);
  const isPlaceKept = keptAt(state, ctx)(document);
  const isKept = isPlaceKept === null ? null : thingsKept(state, ctx, document, isPlaceKept);
  const all = factsHeld(state, document);
  const held = isKept === null ? all : {};
  let isLeftOut = isKept !== null && Object.keys(all).length > 0;
  const room = found.count === 0 ? ASSISTANT_READS.characters : ASSISTANT_READS.characters / 2;
  const facts = isAssistant ? factsWithin(held, room) : held;
  let left = isAssistant ? ASSISTANT_READS.characters - sizeOf(facts) : Number.POSITIVE_INFINITY;
  const items: C.Named[] = [];
  let last = from.value === null ? -1 : Number(from.value);
  let isMore = false;
  for (const { n, thing } of thingsHeld(state, document, last + 1)) {
    if (isKept?.(thing)) {
      isLeftOut = true;
      continue;
    }
    const named = namedOf(thing);
    if (isAssistant) left -= sizeOf(named);
    if (items.length === most || (items.length > 0 && left < 0)) {
      isMore = true;
      break;
    }
    items.push(named);
    last = n;
  }
  return accept({
    type: found.type,
    facts,
    factsMachineRead: found.machineRead,
    why: found.why,
    ofPart: found.ofPart,
    items,
    next: isMore ? positionAt(state, list, String(last)) : null,
    ...(isLeftOut ? { membersOnly: true as const } : {}),
  });
}
export const contentRead: typeof C.contentRead = (interpreting, ctx, asked) =>
  contentTold(State.of(interpreting), ctx, asked);
export function contentRun(state: State, ctx: CallContext, asked: Reading) {
  const told = contentTold(state, ctx, asked);
  return told.ok && told.value.membersOnly && told.value.items.length === 0 ? refuse("not_a_session") : told;
}

// ---- which documents name something ----

/** How many rows are read at a time, and how many documents that hold every word asked, but in no one name, a search
 *  passes before it stops short. */
const ROWS = 200;
const PASSED_MAX = 2_000;
/** Up to how many documents a word is counted in, to begin at the rarest. */
const COUNTED = 1_000;

type Asked = Parameters<typeof namingRun>[2];
/** What is looked for, the rarest first. */
function findsOf(state: State, names: Asked["names"]): readonly string[] {
  if ("key" in names) return [findsKey(names.key)];
  const counted = wordsOf(names.label).map((word) => {
    const find = findsWord(word);
    const [row] = state.rows(
      sql`SELECT count(*) AS held FROM (SELECT 1 FROM ${NAME_WORDS} WHERE find = ${find} LIMIT ${COUNTED})`,
    );
    return { find, held: Number(row?.held) };
  });
  return counted.sort((a, b) => a.held - b.held).map(({ find }) => find);
}

type Place = { readonly entered: number; readonly document: string; readonly stated: string };
const placeText = ({ entered, document, stated }: Place): string => `${entered} ${document} ${stated}`;
function placeOf(place: string | null): Place {
  // Above every row there is.
  if (place === null) return { entered: Number.MAX_SAFE_INTEGER, document: "", stated: "" };
  const [entered = "", document = "", stated = ""] = place.split(" ");
  return { entered: Number(entered), document, stated };
}
/** The rows of what is rarest among the words, the newest document first. */
function* rowsAfter(state: State, find: string, from: Place): Iterable<Place & { readonly row: Row }> {
  for (let last = from; ; ) {
    const rows = state.rows(
      sql`SELECT entered, document, stated, things FROM ${NAME_WORDS} WHERE find = ${find} AND (entered, document, stated) < (${last.entered}, ${last.document}, ${last.stated}) ORDER BY entered DESC, document DESC, stated DESC LIMIT ${ROWS}`,
    );
    for (const row of rows) {
      last = { entered: Number(row.entered), document: String(row.document), stated: String(row.stated) };
      yield { ...last, row };
    }
    if (rows.length < ROWS) return;
  }
}

/** Whether a name was matched to an entity the team knows, at whichever place of its document: it is one name however
 *  often it stands there. */
function isResolved(state: State, { document, stated }: Place, { key, label }: Pick<Thing, "key" | "label">): boolean {
  const drawn = state.rows(
    sql`SELECT 1 AS held FROM ${DRAWN} WHERE document = ${document} AND stated = ${stated} AND kind = 'names' AND held <> '' AND json_extract(given, '$.key') IS ${key} AND json_extract(given, '$.name') IS ${label} LIMIT 1`,
  );
  return drawn.length > 0;
}
/** How a document that the call sees names something, `null` where nothing may be told of that now, and `kept` where the
 *  words that name it are kept from the call. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
function namingOf(
  state: State,
  ctx: CallContext,
  at: Place,
  n: number,
  isKept: ReturnType<ReturnType<typeof keptAt>>,
  isThingKept: ReturnType<typeof thingsKept> | null,
): C.DocumentNaming | "kept" | null {
  const document = at.document as C.DocumentNaming["document"];
  const text = textStands(state, ctx, document);
  const complete = text.ok ? text.value.complete : null;
  if (at.stated !== "") {
    // A member's word stands whether or not the text is read now, but not while its quote may not be told.
    const one = statedName(state, ctx, at.stated, n);
    if (one === null) return null;
    if (isKept !== null && (isKept(one.place) || one.stated.still !== true)) return "kept";
    const { kind, key, label } = one.name;
    const named = { kind, key, label, machineRead: one.machineRead };
    const resolved = isResolved(state, at, one.name);
    return { document, complete, named, place: one.place && shown(one.place), resolved, stated: one.stated };
  }
  if (!text.ok || foundHeld(state, document) === null) return null;
  for (const { thing } of thingsHeld(state, document, n)) {
    const { kind, key, label, machineRead, places } = thing;
    if (isThingKept?.(thing)) return "kept";
    const [place = null] = places;
    const named = { kind, key, label, machineRead };
    const resolved = isResolved(state, at, thing);
    return { document, complete, named, place: place && shown(place), resolved, stated: null };
  }
  return null;
}

/** The things that hold every word in one name, by their numbers; or `undefined` where some word is in no name of it. */
function holding(state: State, others: readonly string[], at: Place & { readonly row: Row }) {
  let numbers = numbersIn(at.row);
  for (const find of others) {
    const [row] = state.rows(
      sql`SELECT things FROM ${NAME_WORDS} WHERE find = ${find} AND entered = ${at.entered} AND document = ${at.document} AND stated = ${at.stated}`,
    );
    if (row === undefined) return undefined;
    const here = new Set(numbersIn(row));
    numbers = numbers.filter((n) => here.has(n));
  }
  return numbers;
}

export function namingRun(
  state: State,
  ctx: CallContext,
  asked: {
    readonly names: { readonly key: string } | { readonly label: string };
    readonly after: string | null;
    readonly limit: number;
  },
) {
  const { names } = asked;
  const finds = findsOf(state, names);
  const list = `naming\n${JSON.stringify("key" in names ? { key: names.key } : { words: [...finds].sort() })}`;
  const from = placeAfter(state, list, asked.after);
  if (!from.ok) return from;
  const most = limitOf(asked.limit, ACQUISITION_PAGE_MAX);
  const [rarest = "", ...others] = finds;
  const items: C.DocumentNaming[] = [];
  const keptIn = keptAt(state, ctx);
  /** The first that may be told, of those that hold every word; `kept` where there are such, each kept from the call, and
   *  where there is none in a document some of whose words are, since a name of it may be among those. */
  const told = (at: Place, numbers: readonly number[]): C.DocumentNaming | "kept" | null => {
    const isKept = keptIn(at.document);
    const isThingKept = isKept === null ? null : thingsKept(state, ctx, at.document, isKept);
    for (const n of numbers) {
      const one = namingOf(state, ctx, at, n, isKept, isThingKept);
      if (one !== "kept") return one;
    }
    return numbers.length === 0 && isKept === null ? null : "kept";
  };
  let passed = 0;
  for (const at of rowsAfter(state, rarest, placeOf(from.value))) {
    const numbers = holding(state, others, at);
    if (numbers === undefined) continue;
    const one = told(at, numbers);
    if (one !== null && one !== "kept") items.push(one);
    // What the call may not see, or is kept from it, is passed over uncounted, so that it never makes a search stop short.
    // canon:m3nb22 — A count is a disclosure
    else if (one === null && seesDocument(state, ctx, at.document as Id<string>)) passed += 1;
    if (items.length === most || passed === PASSED_MAX)
      return accept({ items, next: positionAt(state, list, placeText(at)) });
  }
  return accept({ items, next: null });
}
