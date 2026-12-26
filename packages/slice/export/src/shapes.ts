// The shapes read from outside: a scope, a table as an export states it, a manifest and its entries, and a marker.
// Each is judged whole: a value with a field more or less, or one of another type, is none.
import { partLocks } from "@civicsmith/found-part-locks";
import {
  canonicalJson,
  type JsonValue,
  parseId,
  parseInstant,
  parseSha256,
  parseTeamSlug,
} from "@civicsmith/kernel-grammar";
import { type ExpungeGround, parseActor, parsePackageName, type Scope } from "@civicsmith/kernel-store";
import type { ExportManifest, ManifestEntry, TableStated, TeamCopyKind } from "../contract.ts";
import { goes } from "./carried.ts";
import { EXPORT_FORM, EXPORT_ID, EXPORTED_FILES } from "./constants.ts";
import { isObject } from "./values.ts";

/** Every scope, in the order an export states them. */
export const SCOPES: readonly Scope[] = Object.freeze(["head", "corpus", "meaning", "project", "published"]);

export const isScope = (value: unknown): value is Scope => SCOPES.includes(value as Scope);

type Judge = (value: unknown) => boolean;

const text: Judge = (value) => typeof value === "string";
const count: Judge = (value) => Number.isSafeInteger(value) && (value as number) >= 0;
const fromOne: Judge = (value) => count(value) && value !== 0;
const digest: Judge = (value) => parseSha256(value).ok;
const instant: Judge = (value) => parseInstant(value).ok;
const owner: Judge = (value) => parsePackageName(value).ok;
const named: Judge = (value) => typeof value === "string" && /^[a-z0-9]+(?:_[a-z0-9]+)*$/.test(value);
const table = named;
const travels: Judge = goes;
const only =
  (...values: readonly unknown[]): Judge =>
  (value) =>
    values.includes(value);
const list =
  (of: Judge): Judge =>
  (value) =>
    Array.isArray(value) && value.every(of);

const record =
  (fields: Readonly<Record<string, Judge>>): Judge =>
  (value) =>
    isObject(value) &&
    Object.keys(value).length === Object.keys(fields).length &&
    Object.entries(fields).every(([name, judge]) => Object.hasOwn(value, name) && judge(value[name]));

const PLACE = { scope: isScope, owner, table };

const STATED: readonly Judge[] = [
  record({ ...PLACE, carried: only("rows"), class: travels, step: count, key: list(text) }),
  record({ ...PLACE, carried: only("rule"), class: travels, derivedFrom: list(text) }),
  record({ ...PLACE, carried: only("none"), class: only("leaves_locked", "never") }),
];

const isStated = (value: unknown): value is TableStated => STATED.some((judge) => judge(value));

const PAGE = record({
  ...PLACE,
  entry: only("page"),
  class: travels,
  index: count,
  rows: count,
  unread: count,
  size: count,
  fingerprint: digest,
});
const MARKERS = record({
  entry: only("markers"),
  scope: isScope,
  index: count,
  markers: count,
  size: count,
  fingerprint: digest,
});
const FILE = record({
  entry: only("file"),
  files: only(...EXPORTED_FILES),
  sha256: digest,
  holding: only("whole", "in_parts", "absent"),
  size: (value) => value === null || count(value),
});

const SOURCE_PAGE = record({
  entry: only("source_page"),
  part: count,
  page: count,
  size: count,
  fingerprint: digest,
});

function isEntry(value: unknown): value is ManifestEntry {
  if (PAGE(value) || MARKERS(value) || SOURCE_PAGE(value)) return true;
  // A file's size is stated exactly where it was held whole.
  return FILE(value) && isObject(value) && (value.holding === "whole") === (value.size !== null);
}

const COUNTS = record({
  tables: count,
  pages: count,
  rows: count,
  rowsUnread: count,
  markers: count,
  files: count,
  filesAbsent: count,
});

const MANIFEST: Readonly<Record<string, Judge>> = {
  form: only(EXPORT_FORM),
  export: (value) => parseId(EXPORT_ID, value).ok,
  team: (value) => value === null || parseTeamSlug(value).ok,
  producedBy: record({ component: owner, version: text }),
  began: instant,
  made: instant,
  tables: list(isStated),
  ids: list(record({ prefix: text, year: count, from: fromOne })),
  counts: COUNTS,
  parts: list(record({ entries: count, fingerprint: digest })),
};

// A copy is read whenever it was made: before exports said their kind, which tables did not hold still or were written in
// once taken, or what they leave out, or once they leave out something more.
// canon:k0cnxx — A team can leave
const SAID_SINCE: Readonly<Record<string, Judge>> = {
  leftOut: list(record({ owner, what: named })),
  unsettled: list(record({ scope: isScope, owner, table })),
  apart: list(record({ scope: isScope, owner, table })),
  lacks: list(named),
};

// A lock is read here and nothing is sealed, so nothing is drawn.
const { lockOf } = partLocks({
  fill() {
    throw new TypeError("export: reading a manifest draws nothing");
  },
});

// What a complete copy's manifest always has, whenever it was made, and no other ever does.
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
const COMPLETE: Readonly<Record<string, Judge>> = {
  lacks: list(named),
  signed: record({
    asking: fromOne,
    by: (value) => parseActor(value).ok,
    at: instant,
    day: text,
    until: instant,
    reason: text,
    key: text,
    signature: text,
  }),
  sources: record({ making: count, pages: fromOne, locks: list((value) => lockOf(value) !== null) }),
};

const BY_KIND: Readonly<Record<TeamCopyKind, Readonly<Record<string, Judge>>>> = { complete: COMPLETE, reduced: {} };

/** Whether a value names a kind of copy, and one read here. */
export const isKind = (value: unknown): value is TeamCopyKind =>
  typeof value === "string" && Object.hasOwn(BY_KIND, value);

export function isManifest(value: unknown): value is ExportManifest {
  if (!isObject(value)) return false;
  const said = Object.entries({ kind: isKind, ...SAID_SINCE }).filter(([field]) => Object.hasOwn(value, field));
  const kind = isKind(value.kind) ? value.kind : "reduced";
  return record({ ...MANIFEST, ...Object.fromEntries(said), ...BY_KIND[kind] })(value);
}

/** The value a canonical JSON text holds, or `undefined` where the text is not canonical JSON. */
export function readCanonical(body: string): JsonValue | undefined {
  try {
    const value = JSON.parse(body) as JsonValue;
    return canonicalJson(value) === body ? value : undefined;
  } catch {
    return undefined;
  }
}

/** The entries a manifest part's body holds, or `null` where it holds none. */
export function readEntries(body: string): readonly ManifestEntry[] | null {
  const value = readCanonical(body);
  return Array.isArray(value) && value.every(isEntry) ? value : null;
}

const GROUND: readonly Judge[] = [
  record({ ground: only("unlawful_to_hold", "confidential") }),
  record({ ground: only("court_order"), order: text }),
  record({ ground: only("lawful_demand"), demandKind: text, demand: text }),
];

export const isGround = (value: unknown): value is ExpungeGround => GROUND.some((judge) => judge(value));

/** Whether a value is a marker as a page's body holds it, its key read apart. */
export const isMarker = record({
  owner,
  table,
  key: isObject,
  ground: isGround,
  by: (value) => typeof value === "string" && value !== "",
  at: instant,
  exportClass: travels,
  project: (value) => value === null || (typeof value === "string" && value !== ""),
});
