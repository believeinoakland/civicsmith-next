// What a passage reader answered, read as the bounds it promised, as the word that nothing of the document can be
// cited, or as none at all. The reader is another package's, so its answer is judged when it comes: each of
// `found/passages`' bounds by its code, with every field that code carries.
import type {
  BoundLevel,
  BoundUnchecked,
  ContainerKind,
  ExtentBounds,
  ExtentFieldFault,
  ExtentKind,
} from "@civicsmith/found-passages";
import type { NotCitable } from "../contract.ts";

type Check = (value: unknown) => boolean;
type Listed<T extends string> = Readonly<Record<T, true>>;
type Refused = Extract<ExtentBounds, { readonly ok: false }>;

const LEVELS: Listed<BoundLevel> = {
  container_kind: true,
  page_count: true,
  page_box: true,
  paragraph_count: true,
  slide_count: true,
  shape_list: true,
  table_count: true,
  table_grid: true,
  sheet_list: true,
  sheet_grid: true,
  part_list: true,
  envelope_items: true,
  page_images: true,
  part_elements: true,
  run_count: true,
};
const REASONS: Listed<BoundUnchecked> = { not_held: true, format_unbounded: true };
const KINDS: Listed<ExtentKind> = {
  document: true,
  "pdf-page": true,
  "sheet-cell": true,
  "sheet-range": true,
  "slide-shape": true,
  "doc-para": true,
  "doc-table": true,
  image: true,
  "doc-part": true,
  envelope: true,
};
const CONTAINERS: Listed<Exclude<ContainerKind, null>> = {
  pdf: true,
  "word-processing": true,
  spreadsheet: true,
  presentation: true,
  "web-page": true,
  image: true,
  "plain-text": true,
};
const FAULTS: Listed<ExtentFieldFault> = {
  missing: true,
  not_whole: true,
  not_a1: true,
  not_rect: true,
  blank: true,
  not_listed: true,
  unknown: true,
};

const listed =
  (list: Readonly<Record<string, true>>): Check =>
  (value) =>
    typeof value === "string" && Object.hasOwn(list, value);
const text: Check = (value) => typeof value === "string";
const number: Check = Number.isFinite;

// The fields each refusal carries beside its code, and what each may hold.
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
const REFUSALS: { readonly [C in Refused["code"]]: Readonly<Record<Fields<C>, Check>> } = {
  extent_outside: {
    field: text,
    value: (value) => text(value) || number(value),
    figure: (value) => value === null || number(value),
  },
  extent_wrong_container: { kind: listed(KINDS), container: listed(CONTAINERS) },
  extent_not_a_container: {},
  extent_no_image_painted: { page: number },
  extent_unreadable: {},
  extent_unproduced: { kind: text },
  extent_field_invalid: { field: text, fault: listed(FAULTS) },
  extent_not_user_space: { space: text },
  extent_ref_missing: {},
};
type Fields<C extends Refused["code"]> = Exclude<keyof Extract<Refused, { readonly code: C }>, "ok" | "code">;

const UNDETERMINED: Readonly<Record<string, Check>> = { level: listed(LEVELS), why: listed(REASONS) };

// What an answer that is none is read as: the record holds no fact of the document, its kind included, so the passage
// can be neither placed in it nor refused.
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
const NOTHING_HELD: ExtentBounds = Object.freeze({
  ok: true,
  within: "undetermined",
  level: "container_kind",
  why: "not_held",
});

const WITHDRAWN: NotCitable["why"] = "observation_withdrawn";

/** Why a reader answered that nothing of the document can be cited now, or `null` where it answered no such thing. A
 *  reason not listed is read as `not_citable_yet`, so that nothing is cited on an answer that refuses it. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export function notCitableIn(answer: unknown): NotCitable["why"] | null {
  if (typeof answer !== "object" || answer === null) return null;
  const { citable, why } = answer as { readonly citable?: unknown; readonly why?: unknown };
  if (citable !== false) return null;
  return why === WITHDRAWN ? WITHDRAWN : "not_citable_yet";
}

/** The bounds a reader answered, with the fields of their shape and no other, or `NOTHING_HELD` for any answer that is
 *  not one of `ExtentBounds`: a code, level or reason not its own, or a field missing or of another kind. */
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export function boundsIn(answer: unknown): ExtentBounds {
  if (typeof answer !== "object" || answer === null) return NOTHING_HELD;
  const given = answer as Readonly<Record<string, unknown>>;
  const { ok, code, within } = given;
  const shaped = (head: object, fields: Readonly<Record<string, Check>>): ExtentBounds => {
    const names = Object.keys(fields);
    if (!names.every((name) => fields[name]?.(given[name]))) return NOTHING_HELD;
    return Object.freeze({ ...head, ...Object.fromEntries(names.map((name) => [name, given[name]])) }) as ExtentBounds;
  };
  if (ok === true && within === "inside") return shaped({ ok, within }, {});
  if (ok === true && within === "undetermined") return shaped({ ok, within }, UNDETERMINED);
  if (ok === false && typeof code === "string" && Object.hasOwn(REFUSALS, code)) {
    return shaped({ ok, code }, REFUSALS[code as Refused["code"]]);
  }
  return NOTHING_HELD;
}
