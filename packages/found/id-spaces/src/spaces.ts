// The spaces and their forms, a value recognized in a space, and an enactment number's reach.
import { type IdSpace, idSpaces } from "@civicsmith/found-jurisdictions";
import type { Jurisdiction, KindFloor, Reach, ReachUndetermined, Recognized, Space } from "../contract.ts";
import { compile, field, formsOf, isObj, isSpace, matchForm, objs, spaceEntry, str } from "./view.ts";

// canon:qpehrt — Each space carries its own check that the referent agrees
const referentOf = (space: IdSpace): Space["referent"] => (space === "fund" ? "name" : "reading");

// canon:w836t9 — Where a city publishes no contract or PO numbers, that space reads "unpublished at source"
function publishedOf(j: Jurisdiction, space: IdSpace): boolean | null {
  const p = field(spaceEntry(j, space), "publication");
  if (!isObj(p)) return null;
  const v = field(p, "published");
  return typeof v === "boolean" ? v : null;
}

export function spaces(j: Jurisdiction): readonly Space[] {
  return idSpaces.map((space) => {
    const label = str(field(spaceEntry(j, space), "label"));
    return {
      space,
      label: label ? label : null,
      referent: referentOf(space),
      forms: formsOf(j, space).map((f) => field(f, "form") as string),
      published: publishedOf(j, space),
    };
  });
}

const kindsOf = (j: Jurisdiction) => objs(field(spaceEntry(j, "enactment"), "kinds"));

/** An enactment's kind, from the words naming it before the number, and the value with those words removed. */
function kindPrefix(j: Jurisdiction, value: string): { kind: string | null; rest: string } {
  for (const k of kindsOf(j)) {
    const kind = str(field(k, "kind"));
    const re = compile(field(k, "prefix"), "start");
    if (kind === null || !re) continue;
    const m = re.exec(value);
    if (m?.[0]) return { kind, rest: value.slice(m[0].length).trim() };
  }
  return { kind: null, rest: value };
}

// canon:sayj8p — Forms of a space are told apart by shape, never by date, each with its own recognizer
export function recognize(j: Jurisdiction, space: IdSpace, value: string | number): Recognized | null {
  if (!isSpace(space) || (typeof value !== "string" && typeof value !== "number")) return null;
  const raw = String(value).trim();
  if (!raw) return null;
  const { kind, rest } = space === "enactment" ? kindPrefix(j, raw) : { kind: null, rest: raw };
  if (!rest) return null;
  for (const f of formsOf(j, space)) {
    const normal = matchForm(f, rest);
    if (normal === null) continue;
    const form = field(f, "form") as string;
    if (space !== "enactment") return { space, value: raw, form, normal };
    return { space, value: raw, form, normal, kind, reach: reach(j, normal, kind) };
  }
  return null;
}

type FloorRead = { readonly floor: KindFloor } | { readonly why: ReachUndetermined };

/** One kind's coverage floor, or why it is not known. A floor the profiles disagree on is withheld by the combiner
 *  and reported among the conflicts at `spaces.enactment.kinds[<kind>].floor`. */
function floorOf(j: Jurisdiction, kind: string): FloorRead {
  const entries = kindsOf(j).filter((k) => field(k, "kind") === kind);
  const floors = entries.flatMap((k) => {
    const f = field(k, "floor");
    if (!isObj(f)) return [];
    const first = field(f, "first");
    return typeof first === "number" && Number.isSafeInteger(first)
      ? [{ kind, floor: first, system: str(field(f, "system")) ?? "" }]
      : [];
  });
  const distinct = new Set(floors.map((f) => f.floor));
  const withheld = j.conflicts.some((c) => c.at === `spaces.enactment.kinds[${kind}].floor`);
  if (distinct.size > 1 || withheld) return { why: "floor_withheld" };
  const [f] = floors;
  if (f) return { floor: f };
  return { why: entries.length ? "floor_unmeasured" : "kind_unnamed" };
}

/** A number as a whole number, or null: a number given as such, or a string of digits alone. */
function wholeNumber(n: string | number): number | null {
  if (typeof n === "number") return Number.isSafeInteger(n) ? n : null;
  if (typeof n !== "string" || !/^\s*\d+\s*$/.test(n)) return null;
  const v = Number(n);
  return Number.isSafeInteger(v) ? v : null;
}

// canon:26nqyc — A citation below a space's coverage floor reads "outside the record's reach", never "not found"
// canon:wwwc20 — A "no" always says which kind it is
export function reach(j: Jurisdiction, number: string | number, kind: string | null): Reach {
  const n = wholeNumber(number);
  if (n === null) return { reach: "undetermined", why: "not_a_number", floors: [], unknown: [] };
  if (typeof kind === "string") {
    const f = floorOf(j, kind);
    if ("why" in f) return { reach: "undetermined", why: f.why, floors: [], unknown: [{ kind, why: f.why }] };
    return { reach: n >= f.floor.floor ? "inside" : "outside_reach", floors: [f.floor] };
  }
  const kinds = [...new Set(kindsOf(j).flatMap((k) => str(field(k, "kind")) ?? []))].filter(Boolean);
  if (!kinds.length) return { reach: "undetermined", why: "no_kinds", floors: [], unknown: [] };
  const floors: KindFloor[] = [];
  const unknown: { kind: string; why: ReachUndetermined }[] = [];
  for (const k of kinds) {
    const f = floorOf(j, k);
    if ("why" in f) unknown.push({ kind: k, why: f.why });
    else floors.push(f.floor);
  }
  const inside = floors.filter((f) => n >= f.floor).length;
  if (!unknown.length && inside === 0) return { reach: "outside_reach", floors };
  if (!unknown.length && inside === floors.length) return { reach: "inside", floors };
  // Inside for some kinds and outside or unsettled for others is the kinds disagreeing; with no kind inside, the
  // number is undetermined only because some kind's floor is not known, and that kind's why is the answer's.
  const [first] = unknown;
  const why: ReachUndetermined = inside > 0 || !first ? "kinds_disagree" : first.why;
  return { reach: "undetermined", why, floors, unknown };
}
