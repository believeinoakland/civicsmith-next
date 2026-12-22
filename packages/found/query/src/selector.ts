// What one term, proximity or selector asks, resolved against the vocabulary, with a warning where it cannot be read as
// typed. What cannot be read is dropped or read otherwise, and is never read as something that matches nothing.
import type {
  Comparison,
  FieldCondition,
  Match,
  QueryArm,
  QueryField,
  QueryLeaf,
  QuerySort,
  QueryWarning,
  Term,
  Tree,
  Vocabulary,
} from "../contract.ts";
import { ASKED, hasWord, inverted, isNumber, NEAR_DEFAULT, NEAR_MAX, readValue } from "./grammar.ts";
import type { RawNear, RawTerm, RawValue, Span } from "./lex.ts";

type Node = Tree<QueryLeaf>;
type WithoutPlace<W> = W extends unknown ? Omit<W, "typed" | "dropped"> : never;
type Fault = WithoutPlace<QueryWarning>;

/** The faults after which what was typed is still read, otherwise than as typed. */
const READ_OTHERWISE: readonly QueryWarning["code"][] = [
  "parenthesis_unclosed",
  "nesting_deep",
  "near_unclosed",
  "near_distance_malformed",
  "near_distance_bounded",
  "field_unknown",
  "sort_direction_unread",
];

/** One reading of one text: the vocabulary by name, the warnings met and the order asked for. */
export type Reading = {
  readonly typed: string;
  readonly fields: ReadonlyMap<string, QueryField>;
  readonly arms: ReadonlyMap<string, QueryArm>;
  readonly warnings: readonly QueryWarning[];
  sort: QuerySort | null;
  /** Records a warning about a part of the text; `dropped` is stated only where the fault alone does not settle it. */
  readonly warn: (at: Span, fault: Fault, dropped?: boolean) => void;
  /** Whether a proximity can be asked of what the name names. */
  readonly takesWords: (name: string) => boolean;
};

export function readerOf(typed: string, vocabulary: Vocabulary): Reading {
  const fields = new Map(vocabulary.fields.map((field) => [field.name, field]));
  const arms = new Map(vocabulary.arms.map((arm) => [arm.name, arm]));
  const warnings: QueryWarning[] = [];
  return {
    typed,
    fields,
    arms,
    warnings,
    sort: null,
    warn: (at, fault, dropped = !READ_OTHERWISE.includes(fault.code)) => {
      warnings.push({ ...fault, typed: typed.slice(at.start, at.end), dropped } as QueryWarning);
    },
    takesWords: (name) => name === "text" || (fields.get(name) ?? barePart(arms.get(name)))?.holds === "text",
  };
}

const barePart = (arm: QueryArm | undefined): QueryField | undefined =>
  arm?.parts.find((part) => part.name === arm.bare);

/** A typed term as it matches, a star at its end making a prefix of it unless it was quoted; `null` with no word. */
// canon:qvabwp — Phrases, a prefix marker, proximity, nested and/or/not and field-limited terms are always available
function termOf({ text, quoted }: RawTerm): Term | null {
  const prefix = !quoted && text.length > 1 && text.endsWith("*");
  const kept = prefix ? text.slice(0, -1) : text;
  return hasWord(kept) ? { op: "term", text: kept, prefix } : null;
}

const words = (of: "any" | "text", match: Match): QueryLeaf => ({ op: "words", of, match });

/** A term typed as free text. */
export function term(reading: Reading, at: Span, raw: RawTerm, of: "any" | "text" = "any"): Node | null {
  const match = termOf(raw);
  if (match === null) reading.warn(at, { code: "word_missing" });
  return match === null ? null : words(of, match);
}

/** A proximity, bare or limited to a field, an arm's bare part or the team's own text. One that cannot be a proximity
 *  is read as its terms, all wanted. */
export function near(reading: Reading, at: Span, field: string | null, raw: RawNear): Node | null {
  const name = field?.toLowerCase() ?? null;
  const arm = name === null ? undefined : reading.arms.get(name);
  const leaf = (match: Match): QueryLeaf => {
    if (name === null || name === "text") return words(name === null ? "any" : "text", match);
    if (arm === undefined) return { op: "field", on: { field: name, is: "matching", match } };
    return { op: "arm", arm: arm.name, on: { field: arm.bare, is: "matching", match } };
  };
  const { last } = raw;
  const distance = last === null ? NEAR_DEFAULT : /^[+-]?\d+$/.test(last.text) ? Number(last.text) : null;
  // What follows the last comma is a term where it is no number: `NEAR(water, main)`.
  const more = last === null || isNumber(last.text) ? [] : last.terms.filter(({ term }) => hasWord(term.text));
  const typedTerms = [...raw.terms, ...more].map((one) => ({ ...one, read: termOf(one.term) }));
  const terms = typedTerms.map(({ read }) => read).filter((one) => one !== null);
  // With too few terms the warning on the whole says so already.
  if (!raw.closed || terms.length > 1)
    for (const { read, start, end } of typedTerms)
      if (read === null) reading.warn({ start, end }, { code: "word_missing" });
  if (raw.closed && distance !== null && terms.length > 1) {
    const within = Math.max(0, Math.min(NEAR_MAX, distance));
    if (within !== distance) reading.warn(at, { code: "near_distance_bounded", read: within });
    return leaf({ op: "near", terms, within });
  }
  if (!raw.closed) reading.warn(at, { code: "near_unclosed" }, terms.length === 0);
  else if (terms.length < 2) reading.warn(at, { code: "near_too_few" }, terms.length === 0);
  else reading.warn(at, { code: "near_distance_malformed" });
  // The group's own parentheses keep its terms wanted together, whatever joins the parts beside it.
  const [only, ...others] = terms.map(leaf);
  if (only === undefined) return null;
  return others.length === 0 ? only : { op: "and", of: [only, ...others] };
}

/** `name:value`: the grammar's own `has:`, `sort:` and `text:`, then an arm, then a field, and what is none of them
 *  read as a phrase of free text, since a member who typed `sewer:fund` was searching. */
export function selector(reading: Reading, at: Span, typedName: string, value: RawValue): Node | null {
  const name = typedName.toLowerCase();
  if (name === "has") return has(reading, at, value.text.toLowerCase());
  if (name === "sort") {
    sort(reading, at, value.text);
    return null;
  }
  if (name === "text") return term(reading, at, value, "text");
  const arm = reading.arms.get(name);
  if (arm !== undefined) return ofArm(reading, at, arm, value);
  const field = reading.fields.get(name);
  if (field !== undefined) {
    const on = condition(reading, at, field, value);
    return on === null ? null : { op: "field", on };
  }
  const phrase = termOf({ text: `${typedName} ${value.text}`.trim(), quoted: true });
  reading.warn(at, { code: "field_unknown", field: typedName }, phrase === null);
  return phrase === null ? null : words("any", phrase);
}

function has(reading: Reading, at: Span, name: string): Node | null {
  if (reading.arms.has(name)) return { op: "arm", arm: name, on: null };
  if (reading.fields.has(name)) return { op: "field", on: { field: name, is: "present" } };
  reading.warn(at, { code: "has_unknown", field: name });
  return null;
}

function sort(reading: Reading, at: Span, asked: string): void {
  const [, minus = "", typedName = "", typedDirection = ""] = /^(-?)([^:]*):?(.*)$/s.exec(asked) ?? [];
  const name = typedName.toLowerCase();
  const direction = typedDirection.toLowerCase();
  const ascending = minus === "" && direction === "asc";
  const unread = (): void => reading.warn(at, { code: "sort_direction_unread", field: name });
  const field = reading.fields.get(name);
  if (name === "relevance") {
    reading.sort = { by: "relevance" };
    if (minus !== "" || direction !== "") unread();
  } else if (field === undefined && !reading.arms.has(name)) reading.warn(at, { code: "sort_unknown", field: name });
  else if (field === undefined || !field.sortable) reading.warn(at, { code: "sort_unsortable", field: name });
  else {
    reading.sort = { by: "field", field: name, descending: !ascending };
    if (!ascending && direction !== "" && direction !== "desc") unread();
  }
}

/** What a selector asks of an arm: the part it names, or the part whose word its value is, or the arm's bare part. */
// canon:vsw90h — Arm
function ofArm(reading: Reading, at: Span, arm: QueryArm, value: RawValue): Node | null {
  if (!value.quoted && (value.text === "" || value.text === "*")) return { op: "arm", arm: arm.name, on: null };
  const parts = new Map(arm.parts.map((part) => [part.name, part]));
  const asked = (part: QueryField | undefined, raw: RawTerm): Node | null => {
    const on = part === undefined ? null : condition(reading, at, part, raw);
    return on === null ? null : { op: "arm", arm: arm.name, on };
  };
  // A quoted value is all value. Unquoted, a comparison names a part only when the arm has one of that name, since an
  // id may hold the same signs; an equals sign after a name always means a part.
  const named = value.quoted ? null : /^([A-Za-z0-9_.]+)(>=|<=|>|<|=)(.*)$/s.exec(value.text);
  const [, typedPart = "", sign = "", rest = ""] = named ?? [];
  // Where the part's value starts; a sign inside the quotes is of the value, and names no part.
  const from = typedPart.length + sign.length;
  if (named !== null && (value.quotedFrom === null || from <= value.quotedFrom)) {
    const part = parts.get(typedPart.toLowerCase());
    if (part !== undefined)
      return asked(
        part,
        sign === "=" ? { text: rest, quoted: value.quotedFrom === from } : { text: sign + rest, quoted: false },
      );
    if (sign === "=") {
      reading.warn(at, { code: "part_unknown", field: arm.name, parts: [...parts.keys()] });
      return null;
    }
  }
  const claims = arm.parts.filter(
    (part) => (part.holds === "closed" || part.holds === "grade") && readValue(part, value.text) !== null,
  );
  if (claims.length > 1) {
    reading.warn(at, { code: "word_ambiguous", field: arm.name, parts: claims.map((part) => part.name) });
    return null;
  }
  return asked(claims[0] ?? parts.get(arm.bare), value);
}

const COMPARED = /^(>=|<=|>|<)(.*)$/s;

/** What a value asks of a field or an arm's part, or `null` where it cannot be read, with a warning why. */
function condition(reading: Reading, at: Span, field: QueryField, value: RawTerm): FieldCondition | null {
  const { name, holds } = field;
  const { text } = value;
  const drop = (fault: Fault): null => {
    reading.warn(at, fault);
    return null;
  };
  if (!value.quoted && (text === "" || text === "*")) return { field: name, is: "present" };
  if (text === "") return drop({ code: "value_missing", field: name });

  // In a text a quoted value is a phrase, whatever signs it holds; elsewhere quotes only keep a value together.
  const compared = holds === "text" && value.quoted ? null : COMPARED.exec(text);
  if (compared !== null) {
    if (!ASKED[holds].compares) return drop({ code: "comparison_unsupported", field: name });
    const [, sign = "", rest = ""] = compared;
    if (rest === "") return drop({ code: "value_missing", field: name });
    const read = readValue(field, rest);
    if (read === null || read === "undetermined") return drop({ code: "value_unreadable", field: name });
    return { field: name, is: sign as Comparison, value: read };
  }
  if (holds === "text") {
    const match = termOf(value);
    return match === null ? drop({ code: "word_missing" }) : { field: name, is: "matching", match };
  }
  const range = ASKED[holds].ranges ? text.split("..") : [];
  if (range.length === 2) {
    const [from, to] = range.map((bound) => readValue(field, bound));
    if (from === null || from === undefined || to === null || to === undefined)
      return drop({ code: "value_unreadable", field: name });
    return inverted(from, to)
      ? drop({ code: "range_inverted", field: name })
      : { field: name, is: "between", from, to };
  }
  const read = readValue(field, text);
  if (read !== null) return { field: name, is: "=", value: read };
  return field.values === undefined
    ? drop({ code: "value_unreadable", field: name })
    : drop({ code: "value_unlisted", field: name, listed: field.values });
}
