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

type Row = Readonly<Record<string, unknown>>;

/** Takes a value, its path and the object it is a field of, and returns the path of the first field that is not of its
 *  form, or `null`. */
type Form = (value: unknown, at: string, holder: Row) => string | null;

const when =
  (holds: (value: unknown, holder: Row) => boolean): Form =>
  (value, at, holder) =>
    holds(value, holder) ? null : at;

/** Of both forms, the first judged first. */
const both =
  (first: Form, second: Form): Form =>
  (value, at, holder) =>
    first(value, at, holder) ?? second(value, at, holder);

const isRow = (value: unknown): value is Row => typeof value === "object" && value !== null && !Array.isArray(value);

/** An object with these fields and no other: a reader would otherwise vouch for one it did not read. */
const object =
  <T>(fields: { readonly [K in keyof T]-?: Form }): Form =>
  (value, at) => {
    if (!isRow(value)) return at;
    const path = (name: string): string => (at === "" ? name : `${at}.${name}`);
    for (const [name, form] of Object.entries(fields) as [string, Form][]) {
      const bad = Object.hasOwn(value, name) ? form(value[name], path(name), value) : path(name);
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
      const bad = form(one, `${at}[${i}]`, {});
      if (bad !== null) return bad;
    }
    return null;
  };

const digest = when((value) => parseSha256(value).ok);
const isOrdinal = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 1;
const ordinal = when(isOrdinal);

/** An id by its form, and by its prefix where one is given. Its kind is declared by a package this one may not import,
 *  so it is read under a kind made here of the widest form the grammar has. */
const id = (prefix?: string): Form =>
  when((value) => {
    if (typeof value !== "string") return false;
    const parts = value.split("-");
    const kind = declareIdKind(prefix ?? parts[0] ?? "", "opaque", "sequential", parts.length > 3);
    return kind.ok && parseId(kind.value, value).ok;
  });

// Its kind too is declared by a package this one may not import, but the opening is of this format only with this kind:
// an id with a slug could say what a project is about.
// canon:a7ncz0 — The id grammar
const projectId = when((value) => {
  const kind = declareIdKind("PROJ", "opaque", null, false);
  return kind.ok && parseId(kind.value, value).ok;
});

const placeWhere = (free: Form): Form =>
  object<SealPlace>({
    at: both(
      when((value) => Number.isInteger(value) && (value as number) >= 0 && (value as number) < 2 ** SEAL_DEPTH),
      free,
    ),
    beside: list(digest, SEAL_DEPTH, SEAL_DEPTH),
  });

/** Whether a value was not yet among those seen, which it now is. */
function isNew<T>(seen: Set<T>, value: T): boolean {
  if (seen.has(value)) return false;
  seen.add(value);
  return true;
}

/** The lines, no two of which name one record in the same way or stand at one place. What the lines before hold is
 *  kept as each is judged, so that a line at odds with one is found in its turn. */
const lines: Form = (value, at, holder) => {
  const named = new Set<string>();
  const places = new Set<unknown>();
  const line = object<Opening["work"][number]>({
    record: both(
      id(),
      when((record, { as }) => {
        // A line whose `as` is not one is refused for that, next.
        if (typeof as !== "string") return true;
        return isNew(named, `${as} ${record}`);
      }),
    ),
    as: when((as) => as === "itself" || as === "cited"),
    salt: digest,
    place: placeWhere(when((place) => isNew(places, place))),
  });
  return list(line, 1, OPENING_LINES)(value, at, holder);
};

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
  // Above a `parts` that is not a number, `parts` is at fault.
  part: when((part, { parts }) => isOrdinal(part) && !(isOrdinal(parts) && part > parts)),
  parts: ordinal,
  work: lines,
  project: object<Opening["project"]>({
    project: projectId,
    root: digest,
    salt: digest,
    place: placeWhere(when(() => true)),
  }),
  root: digest,
  timestamp: object<Opening["timestamp"]>({
    service: when((value) => typeof value === "string"),
    states: when((value) => parseInstant(value).ok),
    token,
  }),
});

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

/** Whether a text is the canonical JSON of the value read from it. It keeps its own list of what is left to compare and
 *  does not recurse as `canonicalJson` does, since a hostile text can nest deep enough to exhaust the stack. */
function isCanonical(value: unknown, text: string): boolean {
  const left: ({ readonly text: string } | { readonly value: unknown })[] = [{ value }];
  let read = 0;
  for (let next = left.pop(); next !== undefined; next = left.pop()) {
    if ("value" in next && typeof next.value === "object" && next.value !== null) {
      const [open, close] = Array.isArray(next.value) ? ["[", "]"] : ["{", "}"];
      const members: readonly (readonly [string, unknown])[] = Array.isArray(next.value)
        ? next.value.map((one) => ["", one])
        : Object.entries(next.value)
            .sort(([a], [b]) => (a < b ? -1 : 1))
            .map(([name, one]) => [`${canonicalJson(name)}:`, one]);
      // The last pushed is the first compared.
      left.push({ text: close });
      for (const [i, [label, one]] of [...members.entries()].reverse()) {
        left.push({ value: one }, { text: `${i === 0 ? "" : ","}${label}` });
      }
      left.push({ text: open });
      continue;
    }
    const written = "text" in next ? next.text : canonicalJson(next.value as JsonValue);
    if (!text.startsWith(written, read)) return false;
    read += written.length;
  }
  return read === text.length;
}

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
  if (!isCanonical(value, text)) return malformed();
  const at = openingForm(value, "", {});
  return at === null ? { ok: true, value: value as Opening } : malformed(at);
}
