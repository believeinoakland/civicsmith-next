// What a leg rests on, read from outside. One table says which fields each of the eight kinds has and how each is read,
// and the document's rows, an act's argument and the composition's digest are all written from it.

import { type ContentAddress, parsePortionPath } from "@civicsmith/found-passages";
import { type Outcome, parseSha256 } from "@civicsmith/kernel-grammar";
import type { LegKind, LegKindUnknown, LegMalformed, LegNever, LegTarget, NeverALeg } from "../contract.ts";
import { accept, asId, asRow, asText, field, prefixOf, type Row } from "./values.ts";

/** Something wrong with a leg's target: its code, the field, and what may never be a leg. */
export type TargetFault = {
  readonly code: LegMalformed | LegKindUnknown | LegNever;
  readonly field: string | null;
  readonly never: NeverALeg | null;
};

type Reader = (value: unknown) => unknown;

const digest: Reader = (value) => {
  const read = parseSha256(value);
  return read.ok ? read.value : null;
};
// The content address is in the digest's own form, and only `slice/content` makes one.
const address: Reader = (value) => digest(value) as ContentAddress | null;
const edition: Reader = (value) => (Number.isSafeInteger(value) && (value as number) >= 1 ? value : null);
const portion: Reader = (value) => {
  const read = parsePortionPath(value);
  return read.ok ? read.path : null;
};
// What may never be a leg, known by its id wherever an id is asked for. An opinion has no id.
// canon:2f9qtn — An action is never a leg
// canon:gy0ky6 — A hypothesis, a lead, a theme and an opinion are never legs, each refused by name
// canon:7rr71v — A hypothesis is never a leg, and a chain through one is a lead
const NEVER_BY_PREFIX: ReadonlyMap<string, NeverALeg> = new Map([
  ["ACTN", "action"],
  // A candidate contradiction: it asks to be looked into, and says nothing yet.
  ["CTD", "lead"],
  ["HYP", "hypothesis"],
  ["LEAD", "lead"],
  ["THEME", "theme"],
]);
const neverById = (value: unknown): NeverALeg | null => NEVER_BY_PREFIX.get(prefixOf(value) ?? "") ?? null;

const anyId: Reader = (value) => (neverById(value) === null ? asId(value, null) : null);
const idOf =
  (prefix: string): Reader =>
  (value) =>
    asId(value, prefix);

// The prefixes of what is known to be no document: the kinds a leg names by a field of its own, so that a question
// given as content is refused before it could claim a document's letters; then the kinds declared below this package,
// none of which is a leg. The document's own kind is not declared yet: once it is, its prefix alone takes their place.
const OTHER_KINDS: readonly string[] = [
  ...["INQ", "CASE", "IMP", "STD", "CALC", "DUT"],
  ...["CHK", "CTR", "ENT", "EVT", "IDC", "LIN", "MNY", "MSR", "NBF", "NRF", "PAR", "PFA", "PROJ", "REL"],
];
const document: Reader = (value) => (OTHER_KINDS.includes(prefixOf(value) ?? "") ? null : anyId(value));

// canon:sxt8qr — What a leg may rest on, and nothing else
const FIELDS: Readonly<Record<LegKind, Readonly<Record<string, Reader>>>> = {
  content: { document, address },
  inquiry: { inquiry: idOf("INQ") },
  published_case: { case: idOf("CASE"), edition, finding: idOf("INQ") },
  imported_finding: { imported: anyId, edition, finding: asText },
  standard: { norm: idOf("STD"), portion },
  calculation: { calculation: idOf("CALC") },
  occurrence: { obligation: idOf("DUT"), occurrence: asText },
  derived_connection: {
    id: digest,
    relationship: asText,
    from: anyId,
    to: anyId,
    method: asText,
    asOf: asText,
  },
};

// canon:2f9qtn — An action is never a leg
// canon:gy0ky6 — A hypothesis, a lead, a theme and an opinion are never legs, each refused by name
const NEVER: readonly NeverALeg[] = ["action", "hypothesis", "lead", "theme", "opinion"];
const malformed = (name: string | null): TargetFault => ({ code: "leg_malformed", field: name, never: null });

/** Reads a target from a row of its own fields and no others, answering it, or every fault found in it. */
export function readTarget(
  row: Row,
): { readonly target: LegTarget; readonly faults: null } | { readonly target: null; readonly faults: TargetFault[] } {
  const kind = field(row, "kind");
  if (typeof kind !== "string") return { target: null, faults: [malformed("kind")] };
  const never = NEVER.find((one) => one === kind);
  if (never !== undefined) return { target: null, faults: [{ code: "leg_never", field: "kind", never }] };
  if (!Object.hasOwn(FIELDS, kind))
    return { target: null, faults: [{ code: "leg_kind_unknown", field: "kind", never: null }] };

  const readers = FIELDS[kind as LegKind];
  const faults: TargetFault[] = [];
  const target: Record<string, unknown> = { kind };
  for (const [name, read] of Object.entries(readers)) {
    const given = field(row, name);
    // A standard may be cited whole, and names no portion then.
    if (name === "portion" && given === null) {
      target[name] = null;
      continue;
    }
    const value = read(given);
    if (value !== null) {
      target[name] = value;
      continue;
    }
    const byId = neverById(given);
    faults.push(byId === null ? malformed(name) : { code: "leg_never", field: name, never: byId });
  }
  // A field no kind has is refused and never dropped: what it said would be lost without a word.
  for (const name of Object.keys(row))
    if (name !== "kind" && !Object.hasOwn(readers, name) && field(row, name) !== null) faults.push(malformed(name));
  return faults.length > 0 ? { target: null, faults } : { target: target as LegTarget, faults: null };
}

export function readLegTarget(
  value: unknown,
): Outcome<
  LegTarget,
  LegMalformed | LegKindUnknown | LegNever,
  { readonly field: string | null; readonly never: NeverALeg | null }
> {
  const row = asRow(value);
  if (row === null) return { ok: false, ...malformed(null) };
  const read = readTarget(row);
  if (read.faults === null) return accept(read.target);
  return { ok: false, ...(read.faults[0] as TargetFault) };
}

/** A target's own fields and no others, so that a wider value given as one leaves nothing behind it. A standard cited
 *  whole keeps its `null`. */
export function targetFields(target: LegTarget): Readonly<Record<string, string | number | null>> {
  const given = target as unknown as Readonly<Record<string, string | number | null>>;
  const own: Record<string, string | number | null> = { kind: target.kind };
  for (const name of Object.keys(FIELDS[target.kind])) own[name] = given[name] ?? null;
  return own;
}

/** Whether a leg of this kind rests on a finding, which is no document and has letters of its own beneath it. */
export const onFinding = (kind: LegKind): boolean =>
  kind === "inquiry" || kind === "published_case" || kind === "imported_finding";
