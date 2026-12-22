// An opening's text: written from its named fields, and read back only when every field is of its form and the text is
// the one that would be written.

import {
  canonicalJson,
  declareIdKind,
  type JsonValue,
  type Outcome,
  parseId,
  parseInstant,
  parseSha256,
  parseTeamSlug,
} from "@civicsmith/kernel-grammar";
import type { Opening, OpeningFormatUnknown, OpeningMalformed, SealPlace } from "../contract.ts";
import { base64Length, fromBase64 } from "./base64.ts";
import { OPENING_BYTES, OPENING_LINES, SEAL_DEPTH, SEAL_FORMAT, SEAL_TOKEN_BYTES } from "./format.ts";
import { readWeek } from "./week.ts";

const placeJson = ({ at, beside }: SealPlace): JsonValue => ({ at, beside });

// Field by field, so that nothing a caller's value carries besides, such as a salt that stays closed, is ever written.
// canon:md8pv8 — Nothing crosses to the public outside a signed case
export function writeOpening(opening: Opening): string {
  const { format, case: of, edition, team, week, part, parts, work, project, root, timestamp } = opening;
  return canonicalJson({
    format,
    case: of,
    edition,
    team,
    week,
    part,
    parts,
    work: work.map((line) => ({
      record: line.record,
      as: line.as,
      salt: line.salt,
      place: placeJson(line.place),
    })),
    project: {
      project: project.project,
      root: project.root,
      salt: project.salt,
      place: placeJson(project.place),
    },
    root,
    timestamp: { service: timestamp.service, states: timestamp.states, token: timestamp.token },
  });
}

/** Takes a value and its path, and returns the path of the first field that is not of its form, or `null`. */
type Form = (value: unknown, at: string) => string | null;

const when =
  (holds: (value: unknown) => boolean): Form =>
  (value, at) =>
    holds(value) ? null : at;

type Row = Readonly<Record<string, unknown>>;
const isRow = (value: unknown): value is Row => typeof value === "object" && value !== null && !Array.isArray(value);

/** An object with these fields and no other: a reader would otherwise vouch for one it did not read. */
const object =
  <T>(fields: { readonly [K in keyof T]-?: Form }): Form =>
  (value, at) => {
    if (!isRow(value)) return at;
    const path = (name: string): string => (at === "" ? name : `${at}.${name}`);
    for (const [name, form] of Object.entries(fields) as [string, Form][]) {
      const bad = Object.hasOwn(value, name) ? form(value[name], path(name)) : path(name);
      if (bad !== null) return bad;
    }
    const stray = Object.keys(value).find((name) => !Object.hasOwn(fields, name));
    return stray === undefined ? null : path(stray);
  };

const list =
  (form: Form, least: number, most: number): Form =>
  (value, at) => {
    if (!Array.isArray(value) || value.length < least || value.length > most) return at;
    for (const [i, one] of value.entries()) {
      const bad = form(one, `${at}[${i}]`);
      if (bad !== null) return bad;
    }
    return null;
  };

const digest = when((value) => parseSha256(value).ok);
const ordinal = when((value) => Number.isSafeInteger(value) && (value as number) >= 1);

/** An id by its form, and by its prefix where one is given. Its kind is declared by a package this one may not import,
 *  so it is read under a kind made here of the widest form the grammar has. */
const id = (prefix?: string): Form =>
  when((value) => {
    if (typeof value !== "string") return false;
    const parts = value.split("-");
    const kind = declareIdKind(prefix ?? parts[0] ?? "", "opaque", "sequential", parts.length > 3);
    return kind.ok && parseId(kind.value, value).ok;
  });

const place = object<SealPlace>({
  at: when((value) => Number.isInteger(value) && (value as number) >= 0 && (value as number) < 2 ** SEAL_DEPTH),
  beside: list(digest, SEAL_DEPTH, SEAL_DEPTH),
});

const token = when(
  (value) =>
    typeof value === "string" &&
    value.length <= base64Length(SEAL_TOKEN_BYTES) &&
    (fromBase64(value)?.length ?? Number.POSITIVE_INFINITY) <= SEAL_TOKEN_BYTES,
);

const openingForm = object<Opening>({
  format: when((value) => value === SEAL_FORMAT),
  case: id("CASE"),
  edition: ordinal,
  team: when((value) => parseTeamSlug(value).ok),
  week: when((value) => typeof value === "string" && readWeek(value).ok),
  part: ordinal,
  parts: ordinal,
  work: list(
    object<Opening["work"][number]>({
      record: id(),
      as: when((value) => value === "itself" || value === "cited"),
      salt: digest,
      place,
    }),
    1,
    OPENING_LINES,
  ),
  project: object<Opening["project"]>({ project: id(), root: digest, salt: digest, place }),
  root: digest,
  timestamp: object<Opening["timestamp"]>({
    service: when((value) => typeof value === "string"),
    states: when((value) => parseInstant(value).ok),
    token,
  }),
});

/** The path of the first field that another field rules out, each being of its form. */
function atOdds(opening: Opening): string | null {
  if (opening.part > opening.parts) return "part";
  const lines = new Set<string>();
  const places = new Set<number>();
  for (const [i, line] of opening.work.entries()) {
    const named = `${line.as} ${line.record}`;
    if (lines.has(named)) return `work[${i}].record`;
    if (places.has(line.place.at)) return `work[${i}].place.at`;
    lines.add(named);
    places.add(line.place.at);
  }
  return null;
}

/** Whether a text is over the most bytes of UTF-8 an opening has. */
function overBytes(text: string): boolean {
  // No character takes less than a byte, so a longer text is over without being walked.
  if (text.length > OPENING_BYTES) return true;
  let bytes = 0;
  for (const character of text) {
    const code = character.codePointAt(0) ?? 0;
    bytes += code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4;
  }
  return bytes > OPENING_BYTES;
}

/** How deep an opening nests: itself, its lines, a line, its place and the digests beside it. */
const NESTING = 5;

const nestsWithin = (value: unknown, levels: number): boolean =>
  typeof value !== "object" ||
  value === null ||
  (levels > 0 && Object.values(value).every((one) => nestsWithin(one, levels - 1)));

const malformed = (at?: string) =>
  ({ ok: false, code: "opening_malformed", ...(at === undefined ? {} : { at }) }) as const;

export function readOpening(
  text: string,
): Outcome<Opening, OpeningFormatUnknown | OpeningMalformed, { readonly at?: string }> {
  if (typeof text !== "string" || overBytes(text)) return malformed();
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return malformed();
  }
  if (!isRow(value)) return malformed();
  if (!Object.hasOwn(value, "format") || value["format"] !== SEAL_FORMAT) {
    return { ok: false, code: "opening_format_unknown" };
  }
  // Writing a value walks it by recursion, so one nested deeper than an opening could exhaust the stack. It is not
  // written: the forms below name the field that nests too deep.
  if (nestsWithin(value, NESTING) && canonicalJson(value as JsonValue) !== text) return malformed();
  const at = openingForm(value, "") ?? atOdds(value as Opening);
  return at === null ? { ok: true, value: value as Opening } : malformed(at);
}
