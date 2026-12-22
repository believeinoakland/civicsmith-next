// The extent grammar: reading an extent from outside, its canonical form, and what it is cited as.
import type {
  CanonicalExtent,
  CitedAs,
  DocParaExtent,
  EnvelopeItem,
  Extent,
  ExtentFieldFault,
  ExtentFieldInvalid,
  ExtentKind,
  ExtentNotUserSpace,
  ExtentRefMissing,
  ExtentUnproduced,
  ExtentUnreadable,
  Rect,
  SlideShapeExtent,
} from "../contract.ts";
import { canonicalJson, type Plain } from "./json.ts";

type Loose = { readonly [key: string]: unknown };

export const isRecord = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const own = (record: object, key: string): boolean => Object.hasOwn(record, key);

// ---- A1 notation ----

/** One cell: up to three column letters and seven row digits, each half optionally fixed with `$`. The bounds are of
 *  shape, not of any one format's grid, which `checkExtentBounds` reads from the record. */
const A1_CELL = /^\$?[A-Za-z]{1,3}\$?[1-9][0-9]{0,6}$/;
const A1_RANGE = /^\$?[A-Za-z]{1,3}\$?[1-9][0-9]{0,6}(:\$?[A-Za-z]{1,3}\$?[1-9][0-9]{0,6})?$/;

/** A cell's place, both halves counted from one. */
export interface CellAt {
  readonly row: number;
  readonly col: number;
}

/** The cells a range names, its corners ordered. */
export interface Corners {
  readonly r0: number;
  readonly c0: number;
  readonly r1: number;
  readonly c1: number;
}

export const isCell = (value: unknown): value is string => typeof value === "string" && A1_CELL.test(value.trim());
export const isRange = (value: unknown): value is string => typeof value === "string" && A1_RANGE.test(value.trim());

/** A cell's row and column, or null where it is not A1 notation. The column is bijective base 26 (Z is 26, AA 27):
 *  there is no zero digit. */
export function cellAt(value: unknown): CellAt | null {
  if (!isCell(value)) return null;
  const bare = value.trim().replace(/\$/g, "").toUpperCase();
  const found = /^([A-Z]+)([0-9]+)$/.exec(bare);
  if (found === null) return null;
  let col = 0;
  for (const ch of found[1] ?? "") col = col * 26 + (ch.charCodeAt(0) - 64);
  return { row: Number(found[2]), col };
}

/** A range's corners, ordered, or null where it is not A1 notation; one cell is a one-cell range. */
export function rangeCorners(value: unknown): Corners | null {
  if (!isRange(value)) return null;
  const [a = "", b = a] = value.trim().split(":");
  const p = cellAt(a);
  const q = cellAt(b);
  if (p === null || q === null) return null;
  return {
    r0: Math.min(p.row, q.row),
    c0: Math.min(p.col, q.col),
    r1: Math.max(p.row, q.row),
    c1: Math.max(p.col, q.col),
  };
}

function letters(col: number): string {
  let out = "";
  for (let c = col; c > 0; c = Math.floor((c - 1) / 26)) out = String.fromCharCode(65 + ((c - 1) % 26)) + out;
  return out;
}

const canonicalCell = (value: unknown): string | null =>
  isCell(value) ? value.trim().replace(/\$/g, "").toUpperCase() : null;

function canonicalRange(value: unknown): string | null {
  const k = rangeCorners(value);
  return k === null ? null : `${letters(k.c0)}${k.r0}:${letters(k.c1)}${k.r1}`;
}

// ---- rectangles ----

export const isRect = (value: unknown): value is Rect =>
  Array.isArray(value) && value.length === 4 && value.every((n) => typeof n === "number" && Number.isFinite(n));

/** A rectangle with its corners ordered: lower-left, then upper-right. */
export const orderedRect = (r: Rect): Rect => [
  Math.min(r[0], r[2]),
  Math.min(r[1], r[3]),
  Math.max(r[0], r[2]),
  Math.max(r[1], r[3]),
];

// ---- the canonical form ----

const intOrNull = (n: unknown): number | null => (Number.isInteger(n) ? (n as number) : null);
const trimmedOrNull = (s: unknown): string | null => (typeof s === "string" && s.trim() !== "" ? s.trim() : null);
const rectOrNull = (r: unknown): Plain => (isRect(r) ? orderedRect(r) : null);
// A run joins the address of these kinds only when it is stated, so an extent with none keeps the form it had before
// runs were addressed.
const runOf = (e: Loose): { readonly run?: number } => (Number.isInteger(e.run) ? { run: e.run as number } : {});

/** What an extent is cited as; total over any value, for the canonical form of a cast one. */
function citedAsOf(e: Loose): CitedAs {
  if (e.kind === "envelope") return "envelope";
  if (e.kind === "image") return e.citedAs === "text" ? "text" : "bytes";
  return "text";
}

export const citedAs = (extent: Extent): CitedAs => citedAsOf(extent as unknown as Loose);

/** The canonical form as a value: per kind, its fixed fields, an absent one null, the human form never among them.
 *  Total, so a value cast to an extent still gets a form, never another kind's. */
function canonicalValue(e: Loose): Plain {
  switch (e.kind) {
    case "document":
      return { kind: "document" };
    case "pdf-page":
      return { kind: "pdf-page", page: intOrNull(e.page), rect: rectOrNull(e.rect), ...runOf(e) };
    case "sheet-cell":
      return { kind: "sheet-cell", sheet: trimmedOrNull(e.sheet), cell: canonicalCell(e.cell) };
    case "sheet-range":
      return { kind: "sheet-range", sheet: trimmedOrNull(e.sheet), range: canonicalRange(e.range), ...runOf(e) };
    case "slide-shape":
      return { kind: "slide-shape", slide: intOrNull(e.slide), shape: intOrNull(e.shape), ...runOf(e) };
    case "doc-para":
      return { kind: "doc-para", para: intOrNull(e.para), run: intOrNull(e.run) };
    case "doc-table":
      return { kind: "doc-table", table: intOrNull(e.table), cell: canonicalCell(e.cell) };
    case "image":
      return {
        kind: "image",
        cited_as: citedAsOf(e),
        part: typeof e.part === "string" ? e.part.trim().toLowerCase() : null,
        page: intOrNull(e.page),
        rect: rectOrNull(e.rect),
      };
    case "doc-part":
      return { kind: "doc-part", part: trimmedOrNull(e.part), ref: trimmedOrNull(e.element) };
    case "envelope": {
      const at =
        isRecord(e.at) && (e.at.kind === "doc-para" || e.at.kind === "slide-shape") ? canonicalValue(e.at) : null;
      return {
        kind: "envelope",
        cited_as: "envelope",
        item: typeof e.item === "string" ? e.item.trim() : null,
        part: trimmedOrNull(e.part),
        at,
        name: trimmedOrNull(e.name),
        n: intOrNull(e.n),
      };
    }
    default:
      return { kind: typeof e.kind === "string" ? e.kind : null, fields: null };
  }
}

export const canonicalExtent = (extent: Extent): CanonicalExtent =>
  canonicalJson(canonicalValue(isRecord(extent) ? extent : {})) as CanonicalExtent;

// ---- reading an extent from outside ----

/** The fields each kind has beside `kind` and `ref`. */
const FIELDS: { readonly [K in ExtentKind]: readonly string[] } = {
  document: [],
  "pdf-page": ["page", "rect", "space", "run"],
  "sheet-cell": ["sheet", "cell"],
  "sheet-range": ["sheet", "range", "run"],
  "slide-shape": ["slide", "shape", "run"],
  "doc-para": ["para", "run"],
  "doc-table": ["table", "cell"],
  image: ["citedAs", "part", "page", "rect", "space"],
  "doc-part": ["part", "element"],
  envelope: ["item", "part", "at", "name", "n"],
};

const ENVELOPE_ITEMS: readonly EnvelopeItem[] = ["tracked-change", "comment", "core-property", "speaker-note"];

/** The one kind no reader produces: a region of a web page's markup. */
// canon:1p1nf9 — An extent inside a web page is refused by name while no reader produces one
const UNPRODUCED = "dom";

type Refusal = ExtentUnreadable | ExtentUnproduced | ExtentFieldInvalid | ExtentNotUserSpace | ExtentRefMissing;
export type ReadExtent = { readonly ok: true; readonly extent: Extent } | Refusal;

/** A field's refusal, returned up through each reader in place of the field's value. */
const invalid = (field: string, fault: ExtentFieldFault): ExtentFieldInvalid => ({
  ok: false,
  code: "extent_field_invalid",
  field,
  fault,
});

const refused = (v: unknown): v is Refusal =>
  typeof v === "object" && v !== null && !Array.isArray(v) && (v as { readonly ok?: unknown }).ok === false;

/** A stated value, absent or null reading as unstated. */
const stated = (v: unknown): boolean => v !== undefined && v !== null;

function whole(e: Loose, field: string, least: number): number | ExtentFieldInvalid {
  const v = e[field];
  if (!stated(v)) return invalid(field, "missing");
  if (!Number.isInteger(v) || (v as number) < least) return invalid(field, "not_whole");
  return v as number;
}

function optionalWhole(e: Loose, field: string, least: number): number | undefined | ExtentFieldInvalid {
  return stated(e[field]) ? whole(e, field, least) : undefined;
}

/** Text a field must hold: a value that is no text at all is refused as blank, there being no text in it. */
function text(e: Loose, field: string): string | ExtentFieldInvalid {
  const v = e[field];
  if (!stated(v)) return invalid(field, "missing");
  if (typeof v !== "string" || v.trim() === "") return invalid(field, "blank");
  return v;
}

function rect(e: Loose): Rect | undefined | ExtentFieldInvalid {
  if (!stated(e.rect)) return undefined;
  if (!isRect(e.rect)) return invalid("rect", "not_rect");
  return orderedRect(e.rect);
}

function cell(e: Loose, required: boolean): string | undefined | ExtentFieldInvalid {
  const v = e.cell;
  if (!stated(v)) return required ? invalid("cell", "missing") : undefined;
  if (!isCell(v)) return invalid("cell", "not_a1");
  return v;
}

/** Takes the extent's form a person reads and its kind's fields, and returns the extent or the first field refused. */
function fieldsOf(kind: ExtentKind, ref: string, e: Loose): Extent | Refusal {
  switch (kind) {
    case "document":
      return { kind, ref };
    case "pdf-page": {
      const page = whole(e, "page", 0);
      if (refused(page)) return page;
      const r = rect(e);
      if (refused(r)) return r;
      const run = optionalWhole(e, "run", 0);
      if (refused(run)) return run;
      return {
        kind,
        ref,
        page,
        ...(r === undefined ? {} : { rect: r }),
        ...(e.space === "user" ? { space: "user" as const } : {}),
        ...(run === undefined ? {} : { run }),
      };
    }
    case "sheet-cell": {
      const sheet = text(e, "sheet");
      if (refused(sheet)) return sheet;
      const c = cell(e, true);
      if (refused(c)) return c;
      return { kind, ref, sheet, cell: c as string };
    }
    case "sheet-range": {
      const sheet = text(e, "sheet");
      if (refused(sheet)) return sheet;
      if (!stated(e.range)) return invalid("range", "missing");
      if (!isRange(e.range)) return invalid("range", "not_a1");
      const run = optionalWhole(e, "run", 0);
      if (refused(run)) return run;
      return { kind, ref, sheet, range: e.range, ...(run === undefined ? {} : { run }) };
    }
    case "slide-shape": {
      const slide = whole(e, "slide", 1);
      if (refused(slide)) return slide;
      const shape = optionalWhole(e, "shape", 0);
      if (refused(shape)) return shape;
      const run = optionalWhole(e, "run", 0);
      if (refused(run)) return run;
      return {
        kind,
        ref,
        slide,
        ...(shape === undefined ? {} : { shape }),
        ...(run === undefined ? {} : { run }),
      };
    }
    case "doc-para": {
      const para = whole(e, "para", 0);
      if (refused(para)) return para;
      const run = optionalWhole(e, "run", 0);
      if (refused(run)) return run;
      return { kind, ref, para, ...(run === undefined ? {} : { run }) };
    }
    case "doc-table": {
      const table = whole(e, "table", 0);
      if (refused(table)) return table;
      const c = cell(e, false);
      if (refused(c)) return c;
      return { kind, ref, table, ...(c === undefined ? {} : { cell: c }) };
    }
    case "image":
      return image(ref, e);
    case "doc-part": {
      const part = text(e, "part");
      if (refused(part)) return part;
      const element = text(e, "element");
      if (refused(element)) return element;
      return { kind, ref, part, element };
    }
    case "envelope":
      return envelope(ref, e);
  }
}

/** An image names exactly one place: the container member it is, or the page (and region) it is painted on. Both at
 *  once is one image stated twice, where the two can disagree. */
function image(ref: string, e: Loose): Extent | Refusal {
  let cited: "bytes" | "text" | undefined;
  if (stated(e.citedAs)) {
    if (e.citedAs !== "bytes" && e.citedAs !== "text") return invalid("citedAs", "not_listed");
    cited = e.citedAs;
  }
  const space = e.space === "user" ? { space: "user" as const } : {};
  const citedField = cited === undefined ? {} : { citedAs: cited };
  if (stated(e.part)) {
    if (stated(e.page)) return invalid("page", "unknown");
    if (stated(e.rect)) return invalid("rect", "unknown");
    const part = text(e, "part");
    if (refused(part)) return part;
    return { kind: "image", ref, ...citedField, part, ...space };
  }
  if (!stated(e.page)) return invalid("part", "missing");
  const page = whole(e, "page", 0);
  if (refused(page)) return page;
  const r = rect(e);
  if (refused(r)) return r;
  return { kind: "image", ref, ...citedField, page, ...(r === undefined ? {} : { rect: r }), ...space };
}

function envelope(ref: string, e: Loose): Extent | Refusal {
  if (!stated(e.item)) return invalid("item", "missing");
  if (typeof e.item !== "string" || !ENVELOPE_ITEMS.includes(e.item as EnvelopeItem))
    return invalid("item", "not_listed");
  const item = e.item as EnvelopeItem;
  const part = text(e, "part");
  if (refused(part)) return part;
  const at = anchor(e.at);
  if (refused(at)) return at;
  let name: string | null = null;
  if (stated(e.name)) {
    const named = text(e, "name");
    if (refused(named)) return named;
    name = named;
  } else if (item === "core-property") return invalid("name", "missing");
  const n = whole(e, "n", 0);
  if (refused(n)) return n;
  return { kind: "envelope", ref, item, part, at, name, n };
}

/** An envelope item's anchor, read as the extent it is: a paragraph or a shape, or none. A refusal inside it names
 *  its field under `at`. */
function anchor(value: unknown): DocParaExtent | SlideShapeExtent | null | ExtentFieldInvalid | ExtentUnreadable {
  if (!stated(value)) return null;
  const copy = plainCopy(value);
  if (copy === null) return { ok: false, code: "extent_unreadable" };
  if (!isRecord(copy) || (copy.kind !== "doc-para" && copy.kind !== "slide-shape")) return invalid("at", "not_listed");
  const read = readPlain(copy);
  if (read.ok) return read.extent as DocParaExtent | SlideShapeExtent;
  if (read.code === "extent_ref_missing") return invalid("at.ref", "missing");
  if (read.code === "extent_field_invalid") return invalid(`at.${read.field}`, read.fault);
  return invalid("at", "not_listed");
}

/** A copy of a value from outside, one level deep and its arrays copied, or null where reading it throws (a getter,
 *  a proxy). Every later read is of the copy, and a nested record is copied again when it is read, so no read after
 *  this can throw on the value. */
export function plainCopy(value: unknown): unknown {
  try {
    if (typeof value !== "object" || value === null) return value;
    if (Array.isArray(value)) return [...value];
    const out: { [key: string]: unknown } = {};
    for (const key of Object.keys(value)) {
      const field = (value as Loose)[key];
      out[key] = Array.isArray(field) ? [...field] : field;
    }
    return out;
  } catch {
    return null;
  }
}

/** A stated space as text: an object's own text is never asked for, since asking can run its code. */
const spaceText = (v: unknown): string => {
  if (typeof v === "string") return v;
  if (typeof v === "object" || typeof v === "function") return typeof v;
  return String(v);
};

/** Reads a value already copied: its kind before its fields. */
function readPlain(value: unknown): ReadExtent {
  if (!isRecord(value)) return { ok: false, code: "extent_unreadable" };
  // The kind is judged before any field, so a region of a web page is refused for what it is, not for its shape.
  const kind = value.kind;
  if (kind === UNPRODUCED) return { ok: false, code: "extent_unproduced", kind };
  if (typeof kind !== "string" || !own(FIELDS, kind)) return { ok: false, code: "extent_unreadable" };
  const k = kind as ExtentKind;
  const fields = FIELDS[k];
  // A rectangle's space is judged before any number in it is read, so a region in another space is never taken
  // for points.
  if (fields.includes("space") && stated(value.space) && value.space !== "user")
    return {
      ok: false,
      code: "extent_not_user_space",
      space: spaceText(value.space),
    };
  const ref = value.ref;
  if (typeof ref !== "string" || ref.trim() === "") return { ok: false, code: "extent_ref_missing" };
  for (const key of Object.keys(value))
    if (key !== "kind" && key !== "ref" && !fields.includes(key) && value[key] !== undefined)
      return invalid(key, "unknown");
  const read = fieldsOf(k, ref, value);
  return refused(read) ? read : { ok: true, extent: read };
}

// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
// canon:wz9xm7 — An extent of an unknown or unreadable kind covers nothing
// canon:ca9j12 — An extent names its kind and carries a form a person can read
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export const readExtent = (value: unknown): ReadExtent => readPlain(plainCopy(value));
