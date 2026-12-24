// Registers a member names: looking at a file to learn how it is written, saying what it holds, and correcting that.

import { readWorkbook } from "@civicsmith/found-formats";
import { contactFinder } from "@civicsmith/found-jurisdictions";
import { type AddressCode, judgeOrder, type OwnHost, readPublicAddress } from "@civicsmith/intake-fetch";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import type { DirectedByNone } from "@civicsmith/kernel-provenance";
import { sql } from "@civicsmith/kernel-store";
import { entityByIdentifier } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import type { Figure, RegisterForm, RegisterFound, RegisterStated } from "../contract.ts";
import { createBundle, reviseBundle } from "./bundles.ts";
import { headingReads } from "./cells.ts";
import { DELIMITERS, type DelimiterName, RecordReader } from "./delimited.ts";
import {
  describe,
  heldOf,
  isGone,
  limitKnown,
  listsNow,
  type Measured,
  namedRow,
  noteDescribed,
  noteMeasured,
  registerTold,
  toldOf,
} from "./describing.ts";
import { Inflater } from "./inflate.ts";
import { cellReads, readsStreets } from "./keeping.ts";
import { accept, refuse } from "./outcome.ts";
import { readOn } from "./reading-file.ts";
import { joined } from "./segment.ts";
import { documentSeen, isLimited } from "./sight.ts";
import { fromAddress, fromDocument, type OpenFile, rangesOf } from "./source.ts";
import { RegistersState, runIn } from "./state.ts";
import { NAMED } from "./tables.ts";
import { decoderOf } from "./text.ts";
import { isLine, json, ONE_GO_MAX, RECORD_CHARS, REGISTER_LIMITS, RUN_MS, said, written } from "./values.ts";
import { bytesOf, filesIn, isArchive } from "./zip.ts";

export const BY_CALLER: DirectedByNone = { directed: "none" };

/** The most of a file's front that is read to tell how it is written. */
const HEAD_BYTES = 262_144;
const SAMPLED = 200;

// ---- reading an address of a member's ----

/** Judges an address a member names, before anything is asked of it. */
// canon:rrsk3k — A member's named address directs a fetch, and so does the assistant's request for one it found or varied only by a date or a short number; nothing else does
export function addressFault(state: RegistersState, ctx: CallContext, address: string): AddressCode | OwnHost | null {
  const read = readPublicAddress(address);
  if (!read.ok) return read.code;
  const order = judgeOrder(state.given.fetching, ctx, { address: read.value, directedBy: BY_CALLER, signIn: null });
  return !order.ok && order.code === "own_host" ? "own_host" : null;
}

type DocumentFault = "document_unknown" | "document_not_in_use" | "document_limited";
/** Why rows are not taken from a document, or `null`. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function documentFault(state: RegistersState, ctx: CallContext, document: string): DocumentFault | null {
  const seen = documentSeen(state, ctx, document);
  if (seen === null) return "document_unknown";
  if (isLimited(state, document)) return "document_limited";
  return seen.inUse ? null : "document_not_in_use";
}

// ---- what a file is ----

type Front = {
  readonly bytes: Uint8Array;
  readonly inside: string | null;
  readonly size: Figure;
  readonly whole: boolean;
};

/** The front of a file, opened where it lies within an archive. With no file of it named, the one an archive has the
 *  most of is looked at. */
async function frontOf(
  state: RegistersState,
  open: OpenFile,
  inside: string | null,
  most: number,
): Promise<Outcome<Front, "source_unread", { readonly packageCode: string }>> {
  const unread = (code: string) => refuse("source_unread" as const, { packageCode: code });
  const opened = await open(0, null);
  if (opened.came !== "served") return unread(opened.came === "nothing" ? opened.unread.code : "no_rows");
  const { facts, stretch } = opened;
  const pieces: Uint8Array[] = [];
  let size = 0;
  let isWhole = false;
  const fill = async (upTo: number): Promise<boolean> => {
    while (size < upTo) {
      const piece = await stretch.next();
      if (piece === "broken") return false;
      if (piece === null) {
        isWhole = true;
        return true;
      }
      pieces.push(piece);
      size += piece.length;
    }
    return true;
  };
  const at = state.instant();
  const figure = (bytes: number | null, how: "stated" | "counted"): Figure =>
    bytes === null ? { figure: null, why: "not_stated" } : { figure: bytes, how, at };
  try {
    if (!(await fill(4))) return unread("body_interrupted");
    if (!isArchive(joined(pieces))) {
      if (!(await fill(most))) return unread("body_interrupted");
      if (inside !== null) return unread("no_rows");
      const total = isWhole ? figure(size, "counted") : figure(facts.bytes, "stated");
      return accept({ bytes: joined(pieces), inside: null, size: total, whole: isWhole });
    }
    let ranges = rangesOf(open, facts.strong);
    let archive = facts.bytes ?? 0;
    if (facts.strong === null || facts.bytes === null || facts.bytes <= most) {
      if (!(await fill(ONE_GO_MAX)) || !isWhole) return unread(isWhole ? "body_interrupted" : "source_whole");
      const all = joined(pieces);
      archive = all.length;
      ranges = async (offset, length) => all.slice(offset, offset + length);
    }
    const files = (await filesIn(ranges, archive)) ?? [];
    // An office file is an archive whose own parts are no register's.
    if (inside === null && files.some(({ name }) => name === "[Content_Types].xml" || name === "mimetype")) {
      if (!(await fill(ONE_GO_MAX)) || !isWhole) return unread("source_whole");
      return accept({ bytes: joined(pieces), inside: null, size: figure(size, "counted"), whole: true });
    }
    const largest = files.filter(({ packed }) => packed !== null).sort((a, b) => b.opens - a.opens)[0];
    const file = inside === null ? largest : files.find(({ name }) => name === inside);
    const begins = file === undefined || file.packed === null ? null : await bytesOf(ranges, file);
    if (file === undefined || begins === null) return unread("no_rows");
    const packed = await ranges(begins, Math.min(file.bytes, most));
    if (packed === null) return unread("source_whole");
    const bytes = file.packed === "stored" ? packed : joined([...new Inflater().read(packed)]);
    return accept({ bytes, inside: file.name, size: figure(file.opens, "stated"), whole: bytes.length >= file.opens });
  } finally {
    await stretch.stop();
  }
}

/** Tells how a file is written from its front, or `null` where nothing in it reads as rows. */
async function formOf(bytes: Uint8Array): Promise<RegisterForm | null> {
  const [first] = decoderOf().decode(bytes.subarray(0, 2_000)).trimStart();
  if (isArchive(bytes) || (bytes[0] === 0xd0 && bytes[1] === 0xcf)) {
    const book = await readWorkbook(bytes);
    const sheet = book.ok ? book.sheets[0]?.name : undefined;
    return sheet === undefined ? null : { as: "spreadsheet", sheet, headingsRow: 1 };
  }
  if (first === "[" || first === "{") return { as: "json_rows" };
  const isWide = (bytes[0] === 0xff && bytes[1] === 0xfe) || (bytes[0] === 0xfe && bytes[1] === 0xff);
  const text = decoderOf(isWide ? (bytes[0] === 0xff ? "utf-16le" : "utf-16be") : "utf-8").decode(bytes);
  // The delimiter that parts every record into the same number of cells, and into the most.
  let best: { readonly delimiter: DelimiterName; readonly cells: number } | null = null;
  for (const delimiter of Object.keys(DELIMITERS) as DelimiterName[]) {
    const records = [...new RecordReader(delimiter, RECORD_CHARS).read(text)].slice(0, 20);
    const widths = new Set(records.map(({ cells }) => cells.length));
    const [cells = 0] = widths;
    if (widths.size === 1 && cells > (best?.cells ?? 1)) best = { delimiter, cells };
  }
  if (best === null) return null;
  return { as: "delimited", encoding: null, delimiter: best.delimiter, headings: { stand: "first_row" } };
}

type Looked = {
  readonly file: { readonly address: string } | { readonly document: string };
  readonly inside: string | null;
  readonly form: RegisterForm | null;
};
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export async function lookAtRegister(
  state: RegistersState,
  ctx: CallContext,
  { file, inside, form }: Looked,
): Promise<
  Outcome<RegisterFound, AddressCode | OwnHost | "source_unread" | DocumentFault, { readonly packageCode?: string }>
> {
  let open: OpenFile;
  if ("address" in file) {
    const fault = addressFault(state, ctx, file.address);
    if (fault !== null) return refuse(fault);
    open = fromAddress(state, ctx, file.address, BY_CALLER);
  } else {
    const fault = documentFault(state, ctx, file.document);
    if (fault !== null) return refuse(fault);
    open = fromDocument(state, ctx, file.document);
  }
  const isWhole = form !== null && form.as !== "delimited";
  const front = await frontOf(state, open, inside, isWhole ? ONE_GO_MAX : HEAD_BYTES);
  if (!front.ok) return front;
  const { bytes, inside: within, size, whole } = front.value;
  const told = form ?? (await formOf(bytes));
  if (told === null) return refuse("source_unread", { packageCode: "no_rows" });

  const records: (readonly string[])[] = [];
  let count = 0;
  const held: OpenFile = async () => {
    let given = false;
    const next = async () => (given ? null : ((given = true), bytes));
    const facts = {
      bytes: bytes.length,
      strong: null,
      etag: null,
      changed: null,
      at: state.instant(),
      servedBy: null,
      made: null,
    };
    return { came: "served", facts, stretch: { begins: 0, next, stop: async () => undefined } };
  };
  const budget = { until: state.now() + RUN_MS, now: () => state.now(), bytes: Number.MAX_SAFE_INTEGER };
  const read = await readOn(held, { form: told, inside: null }, null, budget, async (some) => {
    for (const { cells, over } of some) {
      if (over) continue;
      count += 1;
      if (records.length < SAMPLED) records.push(cells);
    }
  });
  if (read.end !== "whole" || records.length === 0) return refuse("source_unread", { packageCode: "no_rows" });
  const apart = told.as === "delimited" && told.headings.stand === "given" ? told.headings.headings : null;
  const headings = apart ?? records[0] ?? [];
  const sample = apart === null ? records.slice(1) : records;
  const finder = contactFinder(state.given.view());
  const reads = (heading: string, n: number) =>
    headingReads(heading) ??
    sample.reduce<"address" | "phone" | null>((found, cells) => found ?? cellReads(finder, cells[n] ?? ""), null);
  const rows = count - (apart === null ? 1 : 0);
  const at = state.instant();
  const total = size.figure ?? null;
  return accept({
    inside: within,
    form: told,
    bytes: size,
    rows: whole
      ? { figure: rows, how: "counted", at }
      : total === null
        ? { figure: null, why: "not_stated" }
        : { figure: Math.round((rows * total) / Math.max(1, bytes.length)), how: "estimated", at },
    columns: headings.slice(0, REGISTER_LIMITS.columns).map((heading, n) => ({ heading, reads: reads(heading, n) })),
    useLimit: limitKnown(listsNow(state).limits, ["address" in file ? file.address : null], headings),
    readsStreets: readsStreets(state.given.view()),
  });
}
// ---- saying what a register is ----

type StatedFault = "statement_malformed" | "column_is_contact" | "space_unknown";
type Faulted = { readonly code: StatedFault; readonly field: string };

/** The first thing wrong with what a member says of a register, or `null`. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
function statementFault(stated: RegisterStated): Faulted | null {
  const { nameChars, headingChars, columns: most, files } = REGISTER_LIMITS;
  const bad = (field: string): Faulted => ({ code: "statement_malformed", field });
  if (!isLine(stated.name, nameChars)) return bad("name");
  if (!isLine(stated.source, nameChars)) return bad("source");
  if (stated.useLimit !== null) {
    if (!said(stated.useLimit.words, 10_000)) return bad("useLimit.words");
    if (!isLine(stated.useLimit.law, 1_000)) return bad("useLimit.law");
  }
  const { read } = stated;
  if (read === null) return null;
  if (read.files.length > files || new Set(read.files.map(({ name }) => name)).size < read.files.length)
    return bad("read.files");
  for (const file of read.files) {
    if (!isLine(file.name, nameChars)) return bad("read.files.name");
    if (file.address === null && stated.access === "open") return bad("read.files.address");
    if (file.inside !== null && !isLine(file.inside, 1_000)) return bad("read.files.inside");
  }
  const { form } = read;
  const given = form.as === "delimited" && form.headings.stand === "given" ? form.headings.headings : [];
  const isList = (headings: readonly string[]) =>
    headings.length <= most &&
    headings.every((heading) => isLine(heading, headingChars)) &&
    new Set(headings.map((heading) => heading.trim())).size === headings.length;
  if (!isList(given)) return bad("read.form.headings");
  if (
    form.as === "spreadsheet" &&
    (!isLine(form.sheet, 1_000) || !(Number.isInteger(form.headingsRow) && form.headingsRow >= 1))
  )
    return bad("read.form");
  const headings = read.columns.map(({ heading }) => heading);
  if (read.columns.length === 0 || !isList(headings)) return bad("read.columns");
  if (given.length > 0 && !headings.every((heading) => given.includes(heading))) return bad("read.columns");
  if (!read.key.every((heading) => headings.includes(heading)) || new Set(read.key).size < read.key.length)
    return bad("read.key");
  const parts = read.columns.flatMap(({ role }) =>
    role.holds === "name" && role.part !== null ? [`${role.part.of}\u0000${role.part.is}`] : [],
  );
  if (new Set(parts).size < parts.length) return bad("read.columns.part");
  for (const { heading, role } of read.columns) {
    const reads = headingReads(heading);
    if (reads === "phone" || (reads === "address" && role.holds !== "address"))
      return { code: "column_is_contact", field: heading };
    if (role.holds === "amount" && !/^[A-Z]{3}$/.test(role.currency)) return bad("read.columns.currency");
  }
  return null;
}

/** Whether the active profiles have a space of numbers, asked of the registry that keeps them. */
export async function isSpace(state: RegistersState, ctx: CallContext, space: string): Promise<boolean> {
  const at = state.instant().slice(0, 10);
  const found = await call(state.given.ops, ctx, entityByIdentifier, { space, value: "0", at });
  return found.ok || (found.code !== "space_unknown" && found.code !== "arguments_malformed");
}

const addressKey = (address: string): string => {
  const read = readPublicAddress(address);
  return (read.ok ? String(read.value) : address).replace(/^https?:\/\//i, "").replace(/\/+$/, "");
};
const addressesOf = ({ address, read }: RegisterStated): readonly string[] => [
  address,
  ...(read?.files.flatMap((file) => (file.address === null ? [] : [file.address])) ?? []),
  ...(read?.form.as === "delimited" && read.form.headings.stand === "at_address" ? [read.form.headings.address] : []),
];

type NameCode = StatedFault | "register_listed" | AddressCode | OwnHost;
type NameDetail = { readonly field?: string; readonly register?: string };

async function judgeStated(
  state: RegistersState,
  ctx: CallContext,
  stated: RegisterStated,
  but: string | null,
): Promise<Outcome<string, NameCode, NameDetail>> {
  const fault = statementFault(stated);
  if (fault !== null) return refuse(fault.code, { field: fault.field });
  for (const { role } of stated.read?.columns ?? [])
    if (role.holds === "identifier" && role.space !== null && !(await isSpace(state, ctx, role.space)))
      return refuse("space_unknown", { field: role.space });
  for (const address of addressesOf(stated)) {
    const wrong = addressFault(state, ctx, address);
    if (wrong !== null) return refuse(wrong, { field: "address" });
  }
  const key = addressKey(stated.address);
  const listed = listsNow(state).registers.find(({ address }) => addressKey(address) === key)?.key;
  const [named] = state.rows(
    sql`SELECT register FROM ${NAMED} WHERE address_key = ${key} AND register IS NOT ${but} LIMIT 1`,
  );
  const stands = listed ?? named?.register ?? null;
  return stands === null ? accept(key) : refuse("register_listed", { register: String(stands) });
}

const told = (state: RegistersState, ctx: CallContext, register: string): C.Register => {
  const described = describe(state, register);
  if (described === null) throw new TypeError("registers: a register just written is not held");
  return registerTold(state, ctx, described);
};

export async function nameRegister(
  state: RegistersState,
  ctx: CallContext,
  stated: RegisterStated,
): Promise<Outcome<C.Register, NameCode, NameDetail>> {
  const judged = await judgeStated(state, ctx, stated, null);
  if (!judged.ok) return judged;
  const register = state.write(ctx.caller, (tx) => {
    const id = createBundle(state, tx, ctx, "register", { state: "named", project: null, said: stated });
    runIn(
      tx,
      sql`INSERT INTO ${NAMED} (seq, register, stated, address_key, by, at) VALUES (${RegistersState.next(tx, NAMED, "seq")}, ${id}, ${written(stated)}, ${judged.value}, ${ctx.caller}, ${state.instant()})`,
    );
    return id;
  });
  return accept(told(state, ctx, register));
}

export async function correctRegister(
  state: RegistersState,
  ctx: CallContext,
  { register, stated }: { readonly register: string; readonly stated: RegisterStated },
): Promise<Outcome<C.Register, NameCode | "register_unknown" | "register_known" | "register_in_use", NameDetail>> {
  const row = namedRow(state, register);
  if (row === null) return refuse(toldOf(state, ctx, register) === null ? "register_unknown" : "register_known");
  const before = json<RegisterStated>(row.stated);
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  const isInUse = () => heldOf(state, ctx, register) !== null && isOtherReading(before, stated);
  if (isInUse()) return refuse("register_in_use");
  const judged = await judgeStated(state, ctx, stated, register);
  if (!judged.ok) return judged;
  // A file of it may have been kept while it was judged.
  if (isInUse()) return refuse("register_in_use");
  const isHeld = heldOf(state, ctx, register) !== null;
  state.write(ctx.caller, (tx) => {
    reviseBundle(state, tx, ctx, "register", register, stated);
    runIn(
      tx,
      sql`UPDATE ${NAMED} SET stated = ${written(stated)}, address_key = ${judged.value}, by = ${ctx.caller}, at = ${state.instant()} WHERE register = ${register}`,
    );
    const now = describe(state, register);
    if (isHeld && now !== null) noteDescribed(state, tx, now);
  });
  return accept(told(state, ctx, register));
}

/** Whether another reading of a register would not be the same register: its files, its key, or what its kept columns
 *  hold. */
function isOtherReading(before: RegisterStated, after: RegisterStated): boolean {
  const read = ({ read: said, kind, access }: RegisterStated) =>
    written([kind, access, said?.files, said?.form, said?.key, said?.columns]);
  return read(before) !== read(after);
}

// ---- how large one is ----

// canon:rrsk3k — A member's named address directs a fetch, and so does the assistant's request for one it found or varied only by a date or a short number; nothing else does
export async function measureRegister(
  state: RegistersState,
  ctx: CallContext,
  { register }: { readonly register: string },
): Promise<
  Outcome<
    C.Register,
    "register_unknown" | "no_longer_listed" | "act_required" | "source_unread",
    { readonly packageCode?: string }
  >
> {
  const described = toldOf(state, ctx, register);
  if (described === null) return refuse("register_unknown");
  if (isGone(described)) return refuse("no_longer_listed");
  if (described.access !== "open") return refuse("act_required");
  const learned: { [part: string]: Measured[string] } = {};
  let failed: string | null = described.files.length === 0 ? "no_rows" : null;
  for (const { part, address, inside } of described.files) {
    if (address === null) continue;
    const front = await frontOf(state, fromAddress(state, ctx, address, BY_CALLER), inside, HEAD_BYTES);
    if (!front.ok) {
      failed ??= front.packageCode;
      continue;
    }
    const { bytes, size, whole } = front.value;
    learned[part] = { bytes: size, rows: rowsIn(state, described.form, bytes, size, whole) };
  }
  if (Object.keys(learned).length === 0) return refuse("source_unread", { packageCode: failed ?? "no_rows" });
  state.write(ctx.caller, (tx) => noteMeasured(state, tx, register, learned));
  return accept(told(state, ctx, register));
}

/** How many rows a file has, by those in its front. A form that only its whole tells is left untold. */
function rowsIn(
  state: RegistersState,
  form: RegisterForm | null,
  bytes: Uint8Array,
  size: Figure,
  whole: boolean,
): Figure {
  if (form?.as !== "delimited" || size.figure === null) return { figure: null, why: "not_stated" };
  const records = new RecordReader(form.delimiter, RECORD_CHARS);
  let rows = [...records.read(decoderOf().decode(bytes), whole)].length;
  if (form.headings.stand === "first_row") rows = Math.max(0, rows - 1);
  const at = state.instant();
  if (whole) return { figure: rows, how: "counted", at };
  return { figure: Math.round((rows * size.figure) / Math.max(1, bytes.length)), how: "estimated", at };
}
