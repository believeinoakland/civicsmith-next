// One owner's answers to a search: the ask checked against what the owner declared, passed to it unchanged, and the
// answer judged against the read's promise before it is returned. Nothing is searched here, and nothing merged.
import { isCalendarDate } from "@civicsmith/found-civil-time";
import { canonicalExtent, type Extent, extentCovers, readExtent } from "@civicsmith/found-passages";
import { conditionFits } from "@civicsmith/found-query";
import type { ObjectTypeName, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type PackageName, parseActor } from "@civicsmith/kernel-store";
import type {
  AskMalformed,
  CountAsk,
  DimensionsReader,
  FindAsk,
  FindCount,
  FindDeclaration,
  FindNonconforming,
  FindPage,
  FindUndeclared,
  OwnerUnknown,
  RecordedAtAnswer,
  RecordedAtAsk,
} from "../contract.ts";
import { isId, isObject, judged, type Loose } from "./answer.ts";
import { factGradeConforms, groundsConform } from "./grounds.ts";
import { refuse } from "./outcome.ts";
import { Reader } from "./registry.ts";

export const FIND_PAGE_MAX = 200 as const;
export const FIND_IDS_MAX = 1000 as const;

type Codes = OwnerUnknown | FindUndeclared | AskMalformed | FindNonconforming | ForeignCode;

/** What an owner declared to a search, with its record types, or why it cannot be asked. An owner that declares none is
 *  told apart from an unknown one, so that a search says its records were not searched. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
function declared(
  reader: DimensionsReader,
  owner: PackageName,
): Outcome<
  { readonly find: FindDeclaration; readonly types: readonly ObjectTypeName[] },
  OwnerUnknown | FindUndeclared
> {
  const registry = Reader.of(reader).registry;
  registry.close();
  const dimension = registry.dimensions.get(owner);
  if (dimension === undefined) return refuse("owner_unknown");
  if (dimension.find === null) return refuse("find_undeclared");
  // The fields judged by are the registry's own copy, which its declarer cannot change.
  const fields = dimension.entry.find?.fields ?? [];
  return { ok: true, value: { find: { ...dimension.find, fields }, types: dimension.entry.recordTypes } };
}

const limited = (limit: number): boolean => Number.isSafeInteger(limit) && limit >= 1 && limit <= FIND_PAGE_MAX;
const listed = (list: readonly unknown[]): boolean => list.length >= 1 && list.length <= FIND_IDS_MAX;

/** Whether an ask is one the owner can answer: its types and fields the owner's, its lists of ids neither empty, which
 *  an owner might read as nothing asked, nor past the bound, and its days in order. */
function askFits(ask: CountAsk, find: FindDeclaration, types: readonly ObjectTypeName[]): boolean {
  if (ask.types !== null && !(ask.types.length > 0 && ask.types.every((type) => types.includes(type)))) return false;
  for (const ids of [ask.entities, ask.documents]) if (ids !== null && !(listed(ids) && ids.every(isId))) return false;
  if (!ask.fields.every((condition) => find.fields.some((field) => conditionFits(field, condition)))) return false;
  if (ask.on === null) return true;
  return isCalendarDate(ask.on.from) && isCalendarDate(ask.on.to) && ask.on.from <= ask.on.to;
}

// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export function findIn(
  reader: DimensionsReader,
  ctx: CallContext,
  owner: PackageName,
  ask: FindAsk,
): Outcome<FindPage, Codes> {
  const held = declared(reader, owner);
  if (!held.ok) return held;
  const { find, types } = held.value;
  const { order } = ask;
  if (!limited(ask.limit) || !askFits(ask, find, types)) return refuse("ask_malformed");
  if (order !== null && !find.fields.some((field) => field.name === order.field && field.sortable))
    return refuse("ask_malformed");
  return judged<FindPage>(find.find(ctx, ask), (page) => pageConforms(page, ask, ask.types ?? types));
}

function pageConforms(page: unknown, ask: FindAsk, types: readonly ObjectTypeName[]): boolean {
  if (!isObject(page) || !Array.isArray(page.items) || page.items.length > ask.limit) return false;
  if (page.scanned !== "whole" && page.scanned !== "bounded") return false;
  // A next page that is the one just read would never end, and an empty page with another after it, where everything
  // was looked at, tells of records passed over.
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  if (page.next !== null) {
    if (!isId(page.next) || page.next === ask.after) return false;
    if (page.items.length === 0 && page.scanned === "whole") return false;
  }
  const seen = new Set<unknown>();
  return page.items.every((item) => {
    if (!isObject(item) || !isId(item.record) || seen.has(item.record)) return false;
    seen.add(item.record);
    return types.includes(item.type as ObjectTypeName) && itemConforms(item, ask);
  });
}

const PART = /^[a-z0-9]+(?:_[a-z0-9]+)*$/;

/** Whether a record answered holds the shapes promised, and what of the ask can be told from them: that it concerns an
 *  entity asked, rests on a document asked, and is marked undetermined only in what was asked. */
// canon:3h8fv8 — Every fact carries its basis and a grade that says how it was established, never truth
// canon:8ghvb1 — Undetermined is a first-class answer
function itemConforms(item: Loose, ask: FindAsk): boolean {
  const { shown, concerns, cites, valid, undetermined } = item;
  if (!Array.isArray(shown) || !shown.every(partConforms)) return false;
  if (!Array.isArray(concerns) || !concerns.every(isId)) return false;
  if (ask.entities !== null && !ask.entities.some((entity) => concerns.includes(entity))) return false;
  if (!Array.isArray(cites) || !cites.every(citeConforms)) return false;
  if (ask.documents !== null && !cites.some((cite) => ask.documents?.includes(cite.document))) return false;
  if (!groundsConform(item.grounds, factGradeConforms)) return false;
  if (valid !== null && !(isObject(valid) && isObject(valid.valid))) return false;
  if (typeof item.undeterminedAt !== "boolean" || (item.undeterminedAt && ask.on === null)) return false;
  if (!Array.isArray(undetermined) || new Set(undetermined).size !== undetermined.length) return false;
  return undetermined.every((name) => ask.fields.some((condition) => condition.field === name));
}

// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
function partConforms(part: unknown): boolean {
  if (!isObject(part) || typeof part.part !== "string" || !PART.test(part.part)) return false;
  const { value } = part;
  return value === null || ["string", "boolean"].includes(typeof value) || Number.isFinite(value);
}

const citeConforms = (cite: unknown): boolean =>
  isObject(cite) && isId(cite.document) && readExtent(cite.extent).ok === true;

// canon:13fwm1 — The tally is bounded and publishes its bound
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
export function countIn(
  reader: DimensionsReader,
  ctx: CallContext,
  owner: PackageName,
  ask: CountAsk,
): Outcome<FindCount, Codes> {
  const held = declared(reader, owner);
  if (!held.ok) return held;
  const { find, types } = held.value;
  if (!askFits(ask, find, types)) return refuse("ask_malformed");
  const counted = (n: unknown): boolean => Number.isSafeInteger(n) && (n as number) >= 0;
  return judged<FindCount>(
    find.count(ctx, ask),
    (count) => isObject(count) && counted(count.n) && counted(count.undetermined) && typeof count.bounded === "boolean",
  );
}

export function recordedAtIn(
  reader: DimensionsReader,
  ctx: CallContext,
  owner: PackageName,
  ask: RecordedAtAsk,
): Outcome<RecordedAtAnswer, Codes> {
  const held = declared(reader, owner);
  if (!held.ok) return held;
  const { find, types } = held.value;
  if (find.recordedAt === null) return refuse("find_undeclared");
  if (!limited(ask.limit) || !isId(ask.document) || !listed(ask.extents)) return refuse("ask_malformed");
  const asked: Extent[] = [];
  for (const extent of ask.extents) {
    const read = readExtent(extent);
    if (!read.ok) return refuse("ask_malformed");
    asked.push(read.extent);
  }
  return judged<RecordedAtAnswer>(find.recordedAt(ctx, ask), (answer) => recordedConforms(answer, ask, asked, types));
}

/** Whether each record answered is one of the owner's, at a passage one of those asked covers, once at each passage,
 *  and names who recorded it. */
function recordedConforms(
  answer: unknown,
  ask: RecordedAtAsk,
  asked: readonly Extent[],
  types: readonly ObjectTypeName[],
): boolean {
  if (!isObject(answer) || typeof answer.bounded !== "boolean") return false;
  if (!Array.isArray(answer.items) || answer.items.length > ask.limit) return false;
  const seen = new Set<string>();
  return answer.items.every((item) => {
    if (!isObject(item) || !isId(item.record) || !types.includes(item.type as ObjectTypeName)) return false;
    const read = readExtent(item.extent);
    if (!read.ok || !asked.some((extent) => extentCovers(extent, read.extent))) return false;
    const at = `${item.record}\u0000${canonicalExtent(read.extent)}`;
    if (seen.has(at)) return false;
    seen.add(at);
    return parseActor(item.recordedBy).ok;
  });
}
