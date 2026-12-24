// Which of the files an agenda links to belong to which of its items, by where the links stand among the items, given to
// `substrate/ties` as inferred memberships.
//
// Only what is certain by its place is given: a link that two items may hold belongs to neither here. What is told of a
// part is how many files its words link to, and never how many of them are held, since that would tell of a file that not
// everybody sees. The addresses are read from the file each time and kept nowhere.
// canon:ypddrk — An agenda item's membership in a file derived from positional text is labeled machine work and graded as inferred
// canon:m3nb22 — A count is a disclosure
import { type DocumentFormat, openDocument, type StructureCursor } from "@civicsmith/found-formats";
import { openPdfRange } from "@civicsmith/found-formats-pdf";
import { classifyReference, normalizeAddress } from "@civicsmith/found-html-capture";
import type { Extent } from "@civicsmith/found-passages";
import { readBounds } from "@civicsmith/found-runtime-limits";
import { documentFacts, documentsAt } from "@civicsmith/intake-capture";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import { recordFileMemberships } from "@civicsmith/substrate-ties";
import { lostAnywhere, tellsOf, unreadAfter } from "../body.ts";
import { contentRow, namesAfter } from "../names.ts";
import { textAt, WHOLE } from "../places.ts";
import { passTry } from "../queue.ts";
import { covers } from "../regions.ts";
import { standing } from "../standing.ts";
import type { UnitRow } from "../units.ts";
import { ACQUISITION_PAGE_MAX, accept, refuse } from "../values.ts";
import { formatOf, ownFile, PASSES, pdfHeld, whyRefused } from "./file.ts";
import { digestOfFile, givenRow, givesOnly, neverGiven, setGiven, type Thing } from "./given.ts";
import { compareOrders, giverOf } from "./held.ts";
import {
  failed,
  GIVEN_IN_PART,
  givenPast,
  isGivenWhole,
  isReadAt,
  type Job,
  land,
  notDone,
  settle,
  throughOf,
  tryStep,
  type Went,
} from "./job.ts";
import { send } from "./sending.ts";

/** A link as the file has it: its address as written, where it stands, and the words it is under where its place says
 *  only its page. */
type Link = { readonly url: string; readonly at: Extent; readonly words: string | null };
type Links = {
  readonly links: readonly Link[];
  /** Whether the reader said that it may have missed some. */
  readonly isPart: boolean;
};
/** `found/formats`' word for links that were not read. */
const UNREAD = "links-unread";

async function linksOf(job: Job): Promise<Outcome<Links, string>> {
  const { state, ctx, text } = job;
  const format = formatOf(state, text);
  // No reader gives where on a web page a link stands, nor whether the words it is listed by show there.
  if (format === "html") return refuse(UNREAD);
  if (format === null || format === "jpeg" || format === "png" || format === "zip")
    return accept({ links: [], isPart: false });
  const file = await ownFile(state, ctx, text.document);
  if (!file.ok) return file;
  return format === "pdf" ? linksOfPdf(file.value) : linksOfOffice(file.value, format);
}
type File = Extract<Awaited<ReturnType<typeof ownFile>>, { readonly ok: true }>["value"];
async function linksOfOffice(file: File, format: DocumentFormat): Promise<Outcome<Links, string>> {
  const opened = await openDocument(file.source, format);
  if (!opened.ok) return refuse(whyRefused(file, opened));
  const links: Link[] = [];
  let isPart = false;
  for (let cursor: StructureCursor | null = null; ; ) {
    const piece = await opened.structurePiece(cursor);
    if (!piece.ok) return refuse(whyRefused(file, piece));
    for (const link of piece.lists.links)
      if (link.partition === "deferred" && link.from !== null)
        links.push({ url: link.url, at: link.from, words: null });
    isPart ||= piece.lists.unread.some(({ code }) => code === UNREAD);
    if (piece.end?.unestablished.includes("links")) return refuse(UNREAD);
    if (piece.next === null) return accept({ links, isPart });
    cursor = piece.next;
  }
}
async function linksOfPdf(file: File): Promise<Outcome<Links, string>> {
  const held = await pdfHeld(file);
  if (!held.ok) return held;
  const opened = await openPdfRange(held.value.bytes);
  if (!opened.ok) return refuse(opened.code);
  const links: Link[] = [];
  for (let from = 0; from < opened.pages; ) {
    const pages = await opened.range({
      from,
      count: readBounds.reading.pdf_range_pages.standard,
      maxBytes: readBounds.reading.pdf_range_bytes.standard,
    });
    if (!pages.ok) return refuse(pages.code);
    // Of an encrypted file no link was looked for.
    if (pages.final) return refuse(UNREAD);
    for (const { partition, target, source, anchor } of pages.links) {
      if (partition !== "deferred" || source === null) continue;
      const page = { kind: "pdf-page", ref: `p. ${source.page + 1}`, page: source.page } as const;
      const at: Extent = source.rect === null ? page : { ...page, rect: source.rect };
      // Words of which some could not be told may stand elsewhere, as another link's, and say nothing.
      links.push({ url: target.url, at, words: anchor.why === null ? anchor.text : null });
    }
    from += Math.max(pages.count, 1);
  }
  return accept({ links, isPart: false });
}

/** The address a link leads to, in the one form; `null` for one that leads nowhere on the web, as a relative one of a
 *  document that came from no address. */
// canon:1aq6vs — The address is stored in normalized form beside the raw form, never in place of it
function addressOf(url: string, base: string | null): string | null {
  const address = classifyReference(url, base ?? url, () => true);
  return address.ok ? normalizeAddress(address.url) : null;
}

/** A stretch of the agenda's text, by the order it stands in. */
type Stretch = { readonly from: number; readonly to: number };
/** Offsets of one unit stand between its number times this and the next's: a unit's text is far shorter. */
const UNIT = 2 ** 24;
type Items = readonly { readonly place: Extent; readonly holds: Stretch }[];
/** A unit's text, with the same without its spaces, by which words are looked for: a line's end that falls among them, or
 *  a space that one reader of a page puts between two runs and another doesn't, tells no two texts apart. */
type Text = readonly (Pick<UnitRow, "place" | "text" | "order"> & { readonly close: string })[];
const closed = (text: string): string => text.replace(/\s+/gu, "");
/** Where in a text the character stands that is the nth of those that are no space. */
function placeOf(text: string, nth: number): number {
  let seen = -1;
  for (let i = 0; i < text.length; i += 1) {
    if (!/\s/u.test(text.charAt(i))) seen += 1;
    if (seen === nth) return i;
  }
  return text.length;
}
/** Where words stand in a unit, where they do once. */
function onceIn(text: Text, unit: number, said: string): Stretch | null {
  const { text: held, close } = text[unit] ?? { text: "", close: "" };
  const words = closed(said);
  const at = close.indexOf(words);
  if (words === "" || at < 0 || close.indexOf(words, at + 1) >= 0) return null;
  return { from: unit * UNIT + placeOf(held, at), to: unit * UNIT + placeOf(held, at + words.length - 1) + 1 };
}
/** The units a place covers, or lies in. */
const unitsOf = (text: Text, place: Extent): readonly number[] =>
  text.flatMap((one, i) => (covers(place, one.place) || covers(one.place, place) ? [i] : []));

/** The stretches in which an item may stand that nobody read: where text is missing, a page read in part being one, and
 *  all that the reader of its kind was not given. What a damaged PDF lost may stand anywhere; a part of no place in the
 *  text is of none of it, as a chart. */
function unreadIn(job: Job, text: Text): readonly Stretch[] {
  const { state, text: of } = job;
  const anywhere = { from: 0, to: Number.POSITIVE_INFINITY };
  if (contentRow(state, of)?.content?.ofPart !== true) return [];
  const through = throughOf(job);
  if (through === "unknown") return [anywhere];
  const past = through === null ? -1 : text.findIndex((unit) => compareOrders(unit.order, through) > 0);
  const gaps: Stretch[] = past < 0 ? [] : [{ from: past * UNIT, to: Number.POSITIVE_INFINITY }];
  for (let after: readonly [number, number] | null = null; ; ) {
    const rows = unreadAfter(state, of, after, ACQUISITION_PAGE_MAX);
    for (const { seq, item } of rows) {
      if (!tellsOf(item).others) continue;
      const isEnd = item.of === "rest";
      if (isEnd && lostAnywhere(item.code)) return [anywhere];
      if (!isEnd && seq === Number.MAX_SAFE_INTEGER) continue;
      const first = text.findIndex((unit) => unit.order[0] >= seq);
      const next = text.findIndex((unit) => unit.order[0] > seq);
      const from = (first < 0 ? text.length : first) * UNIT;
      gaps.push({ from, to: isEnd ? Number.POSITIVE_INFINITY : (next < 0 ? text.length : next) * UNIT });
    }
    const last = rows.at(-1);
    if (last === undefined || rows.length < ACQUISITION_PAGE_MAX) return gaps;
    after = [last.seq, last.n];
  }
}
/** The agenda's items, each with the stretch of the text that is its own and no other's. An item is read at the line that
 *  carries its number, and its subject stands before that; so it begins at its subject, and goes on to the next one's.
 *  Where the subject of the next isn't found, what stands between the two may be of either, and is neither's; nor does a
 *  stretch go on over text that nobody read, which may hold another item. */
function itemsOf(job: Job, text: Text): Items {
  const { state, text: of } = job;
  const run = contentRow(state, of)?.run ?? 0;
  const read: { place: Extent; key: Stretch; subject: number | null; label: number | null }[] = [];
  for (let after = -1; ; ) {
    const rows = namesAfter(state, of, run, after, ACQUISITION_PAGE_MAX);
    for (const { key, label, facts, places } of rows) {
      const [place] = places as readonly Extent[];
      const [unit] = place === undefined ? [] : unitsOf(text, place);
      if (place === undefined || unit === undefined) continue;
      const line = { from: unit * UNIT, to: unit * UNIT + (text[unit]?.text.length ?? 0) };
      // A paragraph is a line. On a page only the item's own number says where it stands, and where that stands there twice
      // the item has no stretch of its own, nor does the one before it end where it begins.
      const at = place.kind === "pdf-page" ? onceIn(text, unit, key ?? "") : line;
      const before = (words: unknown): number | null =>
        at === null || typeof words !== "string" ? null : lastBefore(text, at, words, place.kind !== "pdf-page");
      read.push({ place, key: at ?? line, subject: before(facts.subject), label: before(label) });
    }
    const last = rows.at(-1);
    if (last === undefined || rows.length < ACQUISITION_PAGE_MAX) break;
    after = last.at;
  }
  read.sort((a, b) => a.key.from - b.key.from);
  const gaps = unreadIn(job, text);
  return read.map(({ place, key, subject, label }, i) => {
    const previous = read[i - 1]?.key.to ?? 0;
    const since = [subject, label].find((at) => at !== null && at >= previous) ?? key.from;
    const next = read[i + 1];
    // Only a subject opens an item: other words of it found before its number may stand after some that are its own too.
    const isNextKnown = next !== undefined && next.subject !== null && next.subject >= key.to;
    const to = next === undefined ? Number.POSITIVE_INFINITY : isNextKnown ? (next.subject ?? key.to) : key.to;
    const holds = { from: since, to };
    for (const gap of gaps) {
      if (gap.to >= key.to && gap.from < holds.to) holds.to = Math.max(key.to, gap.from);
      if (gap.from <= key.from && gap.to > holds.from) holds.from = Math.min(key.from, gap.to);
    }
    return { place, holds };
  });
}
/** Where words last stand before a line's end, or, on a page, before the number itself; of a paragraph, its beginning. */
function lastBefore(text: Text, at: Stretch, said: string, byLine: boolean): number | null {
  const words = closed(said);
  if (words === "") return null;
  const own = Math.floor(at.from / UNIT);
  for (let unit = own; unit >= 0 && unit > own - LOOKED_BACK; unit -= 1) {
    const { text: held, close } = text[unit] ?? { text: "", close: "" };
    const until =
      unit === own && !byLine ? closed(held.slice(0, at.from - unit * UNIT)).length : Number.POSITIVE_INFINITY;
    const found = close.lastIndexOf(words, until);
    if (found >= 0) return byLine ? unit * UNIT : unit * UNIT + placeOf(held, found);
  }
  return null;
}
/** How many paragraphs or pages before its number an item's subject is looked for in. */
const LOOKED_BACK = 100;
/** The place of the one item that can hold a link; `null` where none can, or more than one. */
function itemOf(items: Items, text: Text, { at, words }: Link): Extent | null {
  const units = unitsOf(text, at);
  const [first] = units;
  const last = units.at(-1);
  if (first === undefined || last === undefined) return null;
  const line = { from: first * UNIT, to: last * UNIT + (text[last]?.text.length ?? 0) };
  const stands = (words === null || first !== last ? null : onceIn(text, first, words)) ?? line;
  const holding = items.filter(({ holds }) => holds.from <= stands.from && holds.to >= stands.to);
  return holding.length === 1 ? (holding[0]?.place ?? null) : null;
}

type Files = { readonly found: number; readonly things: readonly Thing[]; readonly isPart: boolean };
/** The files that the words of a part link to, and those of them that are held, each with the item it belongs to. */
async function filesIn(job: Job): Promise<Outcome<Files, string>> {
  const { state, text, part } = job;
  const read = await linksOf(job);
  if (!read.ok) return read;
  const { document } = text;
  const links = read.value.links.filter(({ at }) => part.place.kind === "document" || covers(part.place, at));
  const [own] = documentFacts(state.given.capturing, [document]);
  const linked = links.map((link) => ({ link, address: addressOf(link.url, own?.address ?? null) }));
  const found = new Set(linked.map(({ link, address }) => address ?? link.url)).size;
  if (links.length === 0) return accept({ found, things: [], isPart: read.value.isPart });
  const words: Text = [...textAt(state, text, WHOLE)]
    .filter(({ unit }) => unit.says === "document")
    .map(({ unit }) => ({ place: unit.place, text: unit.text, order: unit.order, close: closed(unit.text) }));
  const items = itemsOf(job, words);
  const things = new Map<string, Thing>();
  for (const { link, address } of linked) {
    const item = address === null ? null : itemOf(items, words, link);
    if (address === null || item === null) continue;
    for (const file of versionsAt(job, address, item)) {
      const digest = digestOfFile(item, file);
      const basis = { document, extent: item as unknown as JsonValue };
      things.set(digest, { digest, value: { item: document, file, basis } });
    }
  }
  return accept({ found, things: [...things.values()], isPart: read.value.isPart });
}
/** The documents of an address that an item is given: those it was given already; and the newest open one in use, or,
 *  where none is open, the newest that is limited to some projects, since a tie to that one is seen by those alone who see
 *  it. */
function versionsAt({ state, ctx, text }: Job, address: string, item: Extent): readonly Id<string>[] {
  const usable = documentsAt(state.given.capturing, address)
    .filter((one) => one !== text.document && standing(state, ctx, one).is === "in_use")
    .slice(0, 200);
  const isLimited = documentFacts(state.given.capturing, usable).map((facts) => (facts?.limitedTo ?? null) !== null);
  const before = usable.filter(
    (one) => givenRow(state, text.document, "agenda_files", digestOfFile(item, one))?.state === "given",
  );
  if (before.some((one) => isLimited[usable.indexOf(one)] === false)) return before;
  const newest = usable[isLimited.indexOf(false)] ?? (before.length > 0 ? undefined : usable[0]);
  return newest === undefined ? before : [...new Set([...before, newest])];
}

/** Reads and gives an agenda's files. Looked at again, for a file that came into use since, it changes nothing that is
 *  shown of the part: `settled` is given what came of it. */
async function give(job: Job, spent: (code: string) => (tx: Parameters<Parameters<typeof land>[2]>[0]) => void) {
  const { state, ctx, held, text, part } = job;
  const step = `files ${text.reading}`;
  const go = tryStep(job, step);
  if (go === "stop") return "stop";
  if (go !== "go") return land(job, null, spent(go.spent)) === "stop" ? "stop" : "settled";
  const files = await filesIn(job);
  if (!files.ok) {
    if (PASSES.includes(files.code))
      return failed(job, step, files.code, spent(files.code)) === "stop" ? "stop" : "settled";
    const ended = land(job, step, (tx) => {
      passTry(tx, held, step);
      spent(files.code)(tx);
    });
    return ended === "stop" ? "stop" : "settled";
  }
  if (land(job, step, (tx) => passTry(tx, held, step)) === "stop") return "stop";
  const { document } = text;
  const wanted = files.value.things.filter(({ digest }) => {
    const row = givenRow(state, document, "agenda_files", digest);
    return row === null || row.state === "giving" || row.state === "gone";
  });
  const sent = await send<true>(job, wanted, {
    kind: "agenda_files",
    giver: giverOf(part.part),
    step: `memberships ${text.reading}`,
    call: async (memberships) => {
      const answer = await call(state.given.ops, ctx, recordFileMemberships, { memberships });
      return answer.ok ? { ok: true, value: new Map() } : answer;
    },
    // One of its files went out of use or was removed since it was looked up.
    ofOne: ["document_not_in_use", "end_unknown", "passage_outside", "arguments_malformed"],
    took: (tx, { digest }) => setGiven(tx, document, "agenda_files", digest, { state: "given" }),
    refused: (tx, { digest }, code) =>
      code === "document_not_in_use" || code === "end_unknown"
        ? neverGiven(tx, document, "agenda_files", digest)
        : setGiven(tx, document, "agenda_files", digest, { state: "refused", answered: code }),
    spent: (tx, code) => spent(code)(tx),
  });
  return sent === "done" ? files.value : sent;
}

export async function giveFiles(job: Job): Promise<Went> {
  const { state, text, part } = job;
  const giver = giverOf(part.part);
  if (!isReadAt(job, part.place))
    return land(job, null, (tx) => {
      givesOnly(state, tx, part, "agenda_files", giver, []);
      settle(job, tx, "agenda_files", notDone("no_text"));
    });
  // Which items there are is the reader's to say, and it is given none of the words of a picture beside the text.
  const why = part.place.kind === "image" ? "no_reader" : contentRow(state, text)?.content?.why;
  if (why !== null) return land(job, null, (tx) => settle(job, tx, "agenda_files", notDone(why ?? "no_reader")));
  const files = await give(job, (code) => (tx) => settle(job, tx, "agenda_files", notDone(code)));
  if (files === "stop") return "stop";
  if (files === "settled") return "on";
  return land(job, null, (tx) => {
    const { found, things, isPart } = files;
    const kept = things.filter(({ digest }) => givenRow(state, text.document, "agenda_files", digest) !== null);
    givesOnly(state, tx, part, "agenda_files", giver, [...kept, ...givenPast(job, "agenda_files", giver)]);
    const refused = kept
      .map(({ digest }) => givenRow(state, text.document, "agenda_files", digest))
      .find((one) => one?.state === "refused");
    const code = refused?.answered ?? (isPart ? UNREAD : isGivenWhole(job, part.place) ? null : GIVEN_IN_PART);
    settle(job, tx, "agenda_files", code === null ? { stands: "done", found, resolved: null } : notDone(code));
  });
}
/** Looks an agenda's part through once more for files that came into use since, and shows nothing of it. */
export async function giveFilesAgain(job: Job): Promise<Went> {
  const given = await give(job, () => () => undefined);
  return given === "stop" ? "stop" : "on";
}
