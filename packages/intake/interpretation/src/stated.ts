// The readings that members stated, as they are held and shown; and whether a document still has the words that one, or a
// proposal, was held to, which is asked anew each time.
import { canonicalExtent, type Extent, readExtent } from "@civicsmith/found-passages";
import { ACQUISITION_PAGE_MAX, ASSISTANT_READS } from "@civicsmith/intake-text";
import { type Instant, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { orNull, rowsOf } from "./found.ts";
import { type UnitGiven, wordsBetween } from "./given.ts";
import { holdsKept, keptAt } from "./kept.ts";
import { dropData, saidOf, writeData } from "./measured.ts";
import { dropWords, writeWords } from "./names.ts";
import { placeAfter, positionAt } from "./positions.ts";
import { enteredAt, isTold, runIn, type State, seesDocument, textStands, unitsAt } from "./state.ts";
import { STATED, STATED_OWED, STATED_TEXT } from "./tables.ts";
import { accept, limitOf, must, reasonOf, refuse } from "./values.ts";

// ---- the document's words at a place now ----

/** The document's own words at a place, a unit at a time, a picture's among them where that is the place; `null` where
 *  the call may be told of none. The text of a whole document may be longer than is held at once. */
function* wordsAt(units: Iterable<UnitGiven>) {
  let before: Extent | null = null;
  for (const { says, place, text, machineRead } of units) {
    if (says !== "document") continue;
    yield { words: `${wordsBetween(before, place)}${text}`, machineRead };
    before = place;
  }
}
/** Which of some quotes stand at a place now, letter for letter, and whether a machine read any words there; `null`
 *  where none are read there. */
export function quotesAt(
  state: State,
  ctx: CallContext,
  document: string,
  place: Extent,
  quotes: readonly string[],
): { readonly has: (quote: string) => boolean; readonly machineRead: boolean } | null {
  const units = unitsAt(state, ctx, document, place);
  if (units === null) return null;
  const sought = new Set(quotes);
  /** As much of what came before as a quote that goes on into the next unit may begin with. */
  const reach = Math.max(0, ...quotes.map(({ length }) => length - 1));
  let tail = "";
  let machineRead = false;
  let isAny = false;
  for (const one of wordsAt(units)) {
    const words = tail + one.words;
    for (const quote of sought) if (words.includes(quote)) sought.delete(quote);
    tail = words.slice(words.length - Math.min(reach, words.length));
    machineRead ||= one.machineRead;
    isAny ||= one.words !== "";
  }
  return isAny ? { has: (quote) => !sought.has(quote), machineRead } : null;
}
const CHUNK = 65_536;
/** A digest of the words at a place now, the same however they are divided into units; `null` where none are read. */
export function digestAt(state: State, ctx: CallContext, document: string, place: Extent): string | null {
  const units = unitsAt(state, ctx, document, place);
  if (units === null) return null;
  let digest = "";
  let held = "";
  for (const { words } of wordsAt(units)) {
    held += words;
    for (; held.length >= CHUNK; held = held.slice(CHUNK))
      digest = sha256(digest + JSON.stringify(held.slice(0, CHUNK)));
  }
  return digest === "" && held === "" ? null : sha256(digest + JSON.stringify(held));
}
/** A place that was judged as it was given. */
export function placeHeld(given: JsonValue): Extent {
  const read = readExtent(given);
  if (!read.ok) throw new TypeError(`interpretation: a place that is held can't be read (${read.code})`);
  return read.extent;
}

/** Which of some quotes the document has now, each at its place; `null` for one where nothing is read there. */
export function quotesStand(
  state: State,
  ctx: CallContext,
  document: string,
  given: readonly C.SaidAt[],
): readonly (boolean | null)[] {
  const asked = given.map(({ place, quote }) => ({ place: placeHeld(place), quote }));
  const quotesOf = new Map<string, { readonly place: Extent; readonly quotes: string[] }>();
  for (const { place, quote } of asked) {
    const canonical = canonicalExtent(place);
    const one = quotesOf.get(canonical) ?? { place, quotes: [] };
    one.quotes.push(quote);
    quotesOf.set(canonical, one);
  }
  // Many stand at one place, whose text may be long: it is walked once.
  const there = new Map(
    [...quotesOf].map(([canonical, { place, quotes }]) => [canonical, quotesAt(state, ctx, document, place, quotes)]),
  );
  return asked.map(({ place, quote }) => there.get(canonicalExtent(place))?.has(quote) ?? null);
}

/** Whether the document's text now has what each thing of a reading was held to: of names and of data, one for each. */
export function stillStands(
  state: State,
  ctx: CallContext,
  document: string,
  content: C.ReadingContent,
  words: string | null,
): readonly (boolean | null)[] {
  if (content.of === "cleaned") {
    const now = digestAt(state, ctx, document, placeHeld(content.place));
    return [now === null ? null : now === words];
  }
  if (content.of === "table") {
    const quotes = content.cells.map(({ text }) => text);
    const there = quotesAt(state, ctx, document, placeHeld(content.place), quotes);
    return [there === null ? null : quotes.every(there.has)];
  }
  if (content.of === "names") return quotesStand(state, ctx, document, content.names);
  const said = content.data.map(saidOf);
  const there = quotesStand(state, ctx, document, said.flat());
  let to = 0;
  return said.map(({ length }) => {
    to += length;
    const own = there.slice(to - length, to);
    return own.includes(false) ? false : own.includes(null) ? null : true;
  });
}

/** Whether a reading is kept from a call by a test of its document: words at a place it names are; or some of it stand
 *  no more where they stood, as after the document was read again, so that nothing tells where they stand now. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function isReadingKept(
  state: State,
  ctx: CallContext,
  document: string,
  isKept: ReturnType<ReturnType<typeof keptAt>>,
  content: C.ReadingProposal["proposes"],
  words: string | null,
): boolean {
  if (isKept === null) return false;
  if (holdsKept(isKept, content)) return true;
  const still =
    content.of === "parts"
      ? quotesStand(
          state,
          ctx,
          document,
          content.parts.map(({ part, quote }) => ({ place: part, quote })),
        )
      : stillStands(state, ctx, document, content, words);
  return still.some((one) => one !== true);
}

// ---- what is held ----

/** What a stated reading holds, as the member stated it. */
export const holdsOf = (state: State, stated: string): C.ReadingContent =>
  JSON.parse(
    state
      .rows(sql`SELECT text FROM ${STATED_TEXT} WHERE stated = ${stated} ORDER BY part`)
      .map(({ text }) => String(text))
      .join(""),
  );

/** One name of a stated reading, by its number there, as a search of what documents name shows it; `null` where the call
 *  may not be told of it now. */
export function statedName(state: State, ctx: CallContext, stated: string, n: number) {
  const [row] = state.rows(
    sql`SELECT document, by_actor, at, machine_function FROM ${STATED} WHERE stated = ${stated}`,
  );
  const isShown = row !== undefined && isTold(state, ctx, String(row.document), String(row.at));
  const holds = isShown ? holdsOf(state, stated) : null;
  const name = holds?.of === "names" ? holds.names[n] : undefined;
  if (row === undefined || name === undefined) return null;
  const place = placeHeld(name.place);
  const there = quotesAt(state, ctx, String(row.document), place, [name.quote]);
  return {
    name,
    place,
    machineRead: there?.machineRead ?? false,
    stated: {
      reading: stated as C.StatedReadingId,
      by: String(row.by_actor) as Actor,
      at: String(row.at) as Instant,
      fromMachine: row.machine_function !== null,
      still: there === null ? null : there.has(name.quote),
    },
  };
}

// ---- which names are still to be resolved ----

/** Has the names of a stated reading resolved once its document is in use and read. */
export const owe = (state: State, tx: Transaction, stated: string, document: string): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${STATED_OWED} (stated, document, parked, since, tries) VALUES (${stated}, ${document}, 0, ${state.instant()}, 0) ON CONFLICT (stated) DO NOTHING`,
  );
export const unowe = (tx: Transaction, stated: string): void =>
  void runIn(tx, sql`DELETE FROM ${STATED_OWED} WHERE stated = ${stated}`);
/** Has the consumer look again at what waited for a document. */
export const releaseOwed = (tx: Transaction, document: string): void =>
  void runIn(tx, sql`UPDATE ${STATED_OWED} SET parked = 0 WHERE document = ${document}`);

// ---- stating one ----

/** A reading a member puts their name to. `stands` has one for each name or datum, or the one of a table or a cleaned text. */
export type Stating = {
  readonly document: string;
  readonly content: C.ReadingContent;
  readonly stands: readonly unknown[];
  readonly words: string | null;
  readonly from: C.StatedReading["from"];
  readonly justification: string | null;
};
/** Keeps a stated reading, its names found and owed to `substrate/entities` from then on; and answers its id. */
export function writeStated(state: State, tx: Transaction, ctx: CallContext, stating: Stating): string {
  const { document, content, stands, words, from, justification } = stating;
  const bytes = new Uint8Array(16);
  state.given.randomness.fill(bytes);
  const stated = sha256(bytes).slice(0, 32);
  const entered = enteredAt(state, document);
  runIn(
    tx,
    sql`INSERT INTO ${STATED} (stated, document, entered, by_actor, at, of, stands, words, proposal, uptake, machine_function, machine_version, justification) VALUES (${stated}, ${document}, ${entered}, ${ctx.caller}, ${state.instant()}, ${content.of}, ${JSON.stringify(stands)}, ${words}, ${from?.proposal ?? null}, ${from?.uptake ?? null}, ${from?.machine?.function ?? null}, ${from?.machine?.version ?? null}, ${justification})`,
  );
  for (const [part, text] of rowsOf(JSON.stringify(content)).entries())
    runIn(
      tx,
      sql`INSERT INTO ${STATED_TEXT} (stated, document, part, text) VALUES (${stated}, ${document}, ${part}, ${text})`,
    );
  if (content.of === "names") {
    writeWords(tx, { document, entered, stated }, content.names);
    owe(state, tx, stated, document);
  }
  if (content.of === "data") writeData(tx, { document, entered, stated }, content.data);
  return stated;
}

// ---- how one is shown ----

type Holds = C.StatedReading["holds"];
/** What a stated reading holds, each with what stands behind it and whether its words still stand. */
function holdsShown(state: State, ctx: CallContext, row: Row): Holds {
  const content = holdsOf(state, String(row.stated));
  const stands = JSON.parse(String(row.stands)) as readonly never[];
  const still = stillStands(state, ctx, String(row.document), content, orNull(row.words));
  if (content.of === "data") {
    const data = content.data.map((said, n) => ({ ...said, stands: stands[n] as never, still: still[n] ?? null }));
    return { of: "data", data };
  }
  if (content.of !== "names") return { ...content, stands: stands[0] as never, still: still[0] ?? null };
  const names = content.names.map((name, n) => ({ ...name, stands: stands[n] as never, still: still[n] ?? null }));
  return { of: "names", names };
}
// canon:hptb16 — A machine-proposed reading is labeled as machine work and never counted as extraction coverage
function shownOf(row: Row): Omit<C.StatedReading, "holds"> {
  const machine =
    row.machine_function === null
      ? null
      : { function: String(row.machine_function), version: String(row.machine_version) };
  return {
    stated: String(row.stated) as C.StatedReadingId,
    document: String(row.document) as C.StatedReading["document"],
    by: String(row.by_actor) as Actor,
    at: String(row.at) as Instant,
    from:
      row.proposal === null
        ? null
        : { proposal: String(row.proposal) as WorkProposalId, uptake: String(row.uptake) as C.ReadingUptake, machine },
    justification: orNull(row.justification),
    withdrawn:
      row.withdrawn_at === null
        ? null
        : { at: String(row.withdrawn_at) as Instant, reason: String(row.withdrawn_reason) },
  };
}
const rowAt = (state: State, stated: string): Row | undefined =>
  state.rows(sql`SELECT * FROM ${STATED} WHERE stated = ${stated}`)[0];
/** A stated reading, of a document in use. */
export function statedShown(state: State, ctx: CallContext, stated: string): C.StatedReading {
  const row = rowAt(state, stated);
  if (row === undefined) throw new TypeError("interpretation: the stated reading is not held");
  return { ...shownOf(row), holds: holdsShown(state, ctx, row) };
}

/** Whether the document is seen and in use, whether or not it has a text now; or why not. */
export function inUse(state: State, ctx: CallContext, document: string) {
  const text = textStands(state, ctx, document);
  if (text.ok || (text.code !== "document_unknown" && text.code !== "document_not_in_use")) return accept(true);
  const { code, ok, ...detail } = text;
  return { ok, code, ...detail } as const;
}

const ROWS = 50;
/** The stated readings of a document from one of them on, the latest first. */
function* statedBefore(state: State, document: string, from: number): Iterable<Row> {
  for (let last = from; ; ) {
    const rows = state.rows(
      sql`SELECT * FROM ${STATED} WHERE document = ${document} AND n < ${last} ORDER BY n DESC LIMIT ${ROWS}`,
    );
    for (const row of rows) {
      last = Number(row.n);
      yield row;
    }
    if (rows.length < ROWS) return;
  }
}

type Listed = { readonly document: string; readonly after: string | null; readonly limit: number };
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function statedRun(state: State, ctx: CallContext, { document, after, limit }: Listed) {
  const use = inUse(state, ctx, document);
  if (!use.ok) return use;
  const list = `stated\n${document}`;
  const from = placeAfter(state, list, after);
  if (!from.ok) return from;
  const isAssistant = ctx.class === "assistant";
  const most = limitOf(limit, isAssistant ? ASSISTANT_READS.items : ACQUISITION_PAGE_MAX);
  let left = isAssistant ? ASSISTANT_READS.characters : Number.POSITIVE_INFINITY;
  const isKept = keptAt(state, ctx)(document);
  let leftOut: { readonly membersOnly?: true } = {};
  const items: C.StatedReading[] = [];
  let last = "";
  for (const row of statedBefore(state, document, from.value === null ? Number.MAX_SAFE_INTEGER : Number(from.value))) {
    if (!isTold(state, ctx, document, String(row.at))) continue;
    if (
      isKept !== null &&
      isReadingKept(state, ctx, document, isKept, holdsOf(state, String(row.stated)), orNull(row.words))
    ) {
      leftOut = { membersOnly: true };
      continue;
    }
    if (items.length === most) return accept({ items, next: positionAt(state, list, last), ...leftOut });
    const shown = { ...shownOf(row), holds: holdsShown(state, ctx, row) };
    left -= JSON.stringify(shown).length;
    if (items.length > 0 && left < 0) return accept({ items, next: positionAt(state, list, last), ...leftOut });
    items.push(shown);
    last = String(row.n);
  }
  if (items.length === 0 && leftOut.membersOnly) return refuse("not_a_session");
  return accept({ items, next: null, ...leftOut });
}

// ---- withdrawing one ----

export async function withdrawRun(state: State, ctx: CallContext, asked: { stated: string; reason: string }) {
  if (ctx.session === null) return refuse("not_a_session");
  const row = rowAt(state, asked.stated);
  if (row === undefined || row.by_actor !== ctx.caller || !seesDocument(state, ctx, String(row.document)))
    return refuse("stated_unknown");
  const reason = reasonOf(asked.reason);
  if (!reason.ok) return reason;
  const document = String(row.document);
  // One withdrawn before stays as it was withdrawn then.
  if (row.withdrawn_at === null) {
    must(
      state.transact(ctx, (tx) => {
        runIn(
          tx,
          sql`UPDATE ${STATED} SET withdrawn_at = ${state.instant()}, withdrawn_reason = ${reason.value} WHERE stated = ${asked.stated}`,
        );
        dropWords(tx, document, asked.stated);
        dropData(tx, asked.stated);
        unowe(tx, asked.stated);
        return accept(true);
      }),
      "withdrawing a stated reading",
    );
    await arm(state.given.scheduler);
  }
  const now = rowAt(state, asked.stated) ?? row;
  return accept({
    ...shownOf(now),
    holds: isTold(state, ctx, document, String(now.at)) ? holdsShown(state, ctx, now) : null,
  });
}
