// Reads any reply whose meaning is plain, and guesses at none that isn't. Each repair of the form is counted by its kind, and
// none touches a figure, a day or a name.
import type { Finding } from "./codes.ts";

export type JsonValue =
  null | boolean | number | string | readonly JsonValue[] | { readonly [name: string]: JsonValue };

export type Repair =
  | "words_around"
  | "json_mended"
  | "unwrapped"
  | "list_as_object"
  | "field_dropped"
  | "empty_read"
  | "one_as_list"
  | "list_as_one"
  | "spelling"
  /** Made by a kind of work itself, from the source's own words. */
  | "cut_to_what_differs"
  | "made_whole"
  | "words_that_differ"
  | "mark_taken_off"
  | "filled_from_source"
  | "idle_part_dropped"
  | "label_from_source"
  | "put_in_its_place"
  | "count_of_its_days"
  /** A sentence's number was given without its paper, which the item itself says. */
  | "paper_put_before"
  /** What stood of an answer was kept, where only another part of it was asked about. */
  | "kept_as_it_stood";

/** What an answer to an item, or a part of one, may be. */
export type Shape =
  /** One of a few words. `also`: other ways to say one. */
  | {
      readonly is: "choice";
      readonly of: readonly string[];
      readonly also?: { readonly [said: string]: string };
      readonly orNone?: true;
      /** It only stands beside an answer: what isn't one of these is dropped, and is no fault. */
      readonly isBeside?: true;
    }
  /** Numbers of sentences, of those that there are. */
  | {
      readonly is: "sentences";
      readonly known: (at: string) => boolean;
      /** The one paper whose sentences these are, where there is one: a bare 12 is then its sentence 12. */
      readonly of?: string;
    }
  | { readonly is: "text"; readonly orNone?: true }
  | { readonly is: "parts"; readonly parts: { readonly [name: string]: Shape } };

/** The field of a reply, beside the answers, that says of an item what the sources leave open. */
export const LEFT_OPEN = "left_open";
/** The field that says of an answer given again which sentence shows it. */
export const KEPT = "kept";
/** The field that says of an answer which fact, not in the sources, it rests on, where the rules let the AI use one. */
export const KNOWN = "known";
/** What says in an answer's place that there is none. It is taken as said beside it, and the item as not answered. */
const NOT_SETTLED = /^(?:notsettled|unsettled|leftopen)$/;

export type ReadItem = {
  readonly value: JsonValue;
  /** What the sources leave open of it, by the AI's word. It never takes the place of an answer. */
  readonly open: string | null;
  /** The fact that everybody knows and the answer rests on, by the AI's word. It is no fault, and nothing is made of it. */
  readonly fact: string | null;
  /** The sentences that the AI names to hold to its answer. */
  readonly kept: readonly string[];
  readonly repairs: readonly Repair[];
  readonly findings: readonly Finding[];
};
type Fields = { readonly [name: string]: JsonValue };
const isFields = (value: JsonValue | undefined): value is Fields =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const isList = (value: JsonValue | undefined): value is readonly JsonValue[] => Array.isArray(value);
/** A name without case, spaces, marks or brackets. */
const bare = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[\s_\-."'`[\]()*]+/g, "");
const isEmpty = (value: JsonValue | undefined): boolean =>
  value === undefined ||
  value === null ||
  (typeof value === "string" && /^(?:|none|null|n\/a|-)$/i.test(value.trim())) ||
  (isList(value) && value.length === 0);

/** The first whole JSON value in a text, by its brackets. */
function jsonIn(text: string): string | null {
  const from = text.search(/[{[]/);
  if (from < 0) return null;
  let deep = 0;
  let isText = false;
  for (let at = from; at < text.length; at++) {
    const sign = text[at];
    if (isText) {
      if (sign === "\\") at++;
      else if (sign === '"') isText = false;
    } else if (sign === '"') isText = true;
    else if (sign === "{" || sign === "[") deep++;
    else if ((sign === "}" || sign === "]") && --deep === 0) return text.slice(from, at + 1);
  }
  return null;
}
const parsed = (text: string): JsonValue | undefined => {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
};
/** The JSON value that a reply holds, or `undefined`. */
export function jsonOf(reply: string, repairs: Repair[]): JsonValue | undefined {
  const whole = parsed(reply.trim());
  if (whole !== undefined) return whole;
  const found = jsonIn(reply);
  if (found === null) return undefined;
  if (found !== reply.trim()) repairs.push("words_around");
  const value = parsed(found);
  if (value !== undefined) return value;
  // A comma after the last of a list says nothing.
  const mended = parsed(found.replace(/,(\s*[}\]])/g, "$1"));
  if (mended !== undefined) repairs.push("json_mended");
  return mended;
}

type Part = { readonly value: JsonValue; readonly findings: readonly Finding[] };
const good = (value: JsonValue): Part => ({ value, findings: [] });
const bad = (value: JsonValue, finding: Finding): Part => ({ value, findings: [finding] });

function choiceOf(shape: Extract<Shape, { is: "choice" }>, given: JsonValue | undefined, repairs: Repair[]): Part {
  const { isBeside, ...own } = shape;
  if (isBeside === true) {
    const read = choiceOf(own, given, repairs);
    if (read.findings.length === 0) return read;
    if (!isEmpty(given)) repairs.push("field_dropped");
    return good(null);
  }
  let value = given;
  if (isList(value) && value.length === 1) {
    repairs.push("list_as_one");
    value = value[0];
  }
  if (typeof value === "string" && shape.of.includes(value)) return good(value);
  const ways = new Map([
    ...shape.of.map((one) => [bare(one), one] as const),
    ...Object.entries(shape.also ?? {}).map(([said, one]) => [bare(said), one] as const),
  ]);
  if (typeof value === "boolean") value = value ? "yes" : "no";
  const known = typeof value === "string" ? ways.get(bare(value)) : undefined;
  if (known !== undefined) {
    repairs.push("spelling");
    return good(known);
  }
  if (isEmpty(value)) return shape.orNone === true ? good(null) : bad(null, { code: "left_out" });
  const said = isList(value) ? value.join(" or ") : typeof value === "string" ? value : "";
  // Which of the choices stand in it, each as a word of its own.
  const named = [
    ...new Set(
      [...ways].flatMap(([, one]) =>
        new RegExp(`(?<![\\p{L}\\p{N}_])${one.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}_])`, "iu").test(
          said,
        )
          ? [one]
          : [],
      ),
    ),
  ];
  const [one, other] = named;
  if (one !== undefined && other !== undefined) return bad(null, { code: "unclear", ways: [one, other] });
  // The choice first, and then a remark on it.
  if (
    one !== undefined &&
    new RegExp(`^\\W*${one.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*[(:;,.\\-–—]`, "iu").test(said)
  ) {
    repairs.push("spelling");
    return good(one);
  }
  return bad(null, said.trim() === "" ? { code: "not_offered" } : { code: "not_offered", words: said });
}

function sentencesIn(
  shape: Extract<Shape, { is: "sentences" }>,
  given: JsonValue | undefined,
  repairs: Repair[],
): Part {
  if (isEmpty(given)) {
    if (given === undefined || !isList(given)) repairs.push("empty_read");
    return good([]);
  }
  const list = isList(given) ? given : [given as JsonValue];
  if (!isList(given)) repairs.push("one_as_list");
  const found: string[] = [];
  const unknown: string[] = [];
  for (const one of list) {
    const text =
      typeof one === "string" ? one : isFields(one) && typeof one.at === "string" ? one.at : JSON.stringify(one);
    const names = shape.known(text)
      ? [text]
      : text.split(/\s*(?:,|;|\band\b|&)\s*/).map((name) => name.replace(/^(?:sentence\s+)?[["'(]*|[\])"'.:]*$/gi, ""));
    if (names[0] !== text) repairs.push("spelling");
    for (const name of names) {
      const whole = shape.of !== undefined && /^\d+$/.test(name) ? `${shape.of}.${Number(name)}` : name;
      if (whole !== name && shape.known(whole)) {
        repairs.push("paper_put_before");
        found.push(whole);
      } else (shape.known(name) ? found : unknown).push(name);
    }
  }
  const value = [...new Set(found)];
  const [first] = unknown;
  return first === undefined ? good(value) : bad(value, { code: "source_unknown", words: first });
}

function partOf(shape: Shape, given: JsonValue | undefined, repairs: Repair[]): Part {
  switch (shape.is) {
    case "choice":
      return choiceOf(shape, given, repairs);
    case "sentences":
      return sentencesIn(shape, given, repairs);
    case "text": {
      if (given === undefined || given === null) {
        if (given === undefined) repairs.push("empty_read");
        return good(shape.orNone === true ? null : "");
      }
      if (typeof given === "string") return good(given);
      if (typeof given === "number") {
        repairs.push("spelling");
        return good(String(given));
      }
      return bad("", { code: "not_offered" });
    }
    case "parts": {
      const names = Object.keys(shape.parts);
      const [first] = names;
      let fields: Fields;
      if (isFields(given)) fields = given;
      // The first part alone, where an item's whole answer is that.
      else if (first !== undefined && typeof given === "string") {
        repairs.push("unwrapped");
        fields = { [first]: given };
      } else return bad(null, { code: given === undefined || given === null ? "left_out" : "not_offered" });
      const taken = new Map<string, JsonValue>();
      for (const [name, value] of Object.entries(fields)) {
        const own = names.find((one) => one === name) ?? names.find((one) => bare(one) === bare(name));
        if (own === undefined) repairs.push("field_dropped");
        else {
          if (own !== name) repairs.push("spelling");
          if (!taken.has(own)) taken.set(own, value);
        }
      }
      if (taken.size === 0) return bad(null, { code: "left_out" });
      const read = names.map((name) => [name, partOf(shape.parts[name] as Shape, taken.get(name), repairs)] as const);
      return {
        value: Object.fromEntries(read.map(([name, part]) => [name, part.value])),
        findings: read.flatMap(([name, part]) => part.findings.map((one) => ({ ...one, parts: [name] }))),
      };
    }
  }
}

/** Reads a reply that is to answer these items, each under its id. An item that it doesn't answer is there with `left_out`. */
export function readReply(
  reply: string,
  items: readonly { readonly id: string; readonly shape: Shape }[],
  isAgain: boolean,
  /** Whether it may say which facts it used (`KNOWN`). */
  hasFacts = false,
): { readonly items: ReadonlyMap<string, ReadItem>; readonly repairs: readonly Repair[] } {
  const repairs: Repair[] = [];
  const given = new Map<string, JsonValue>();
  const spelled = new Set<string>();
  const put = (name: string, value: JsonValue): boolean => {
    const own = items.find(({ id }) => id === name) ?? items.find(({ id }) => bare(id) === bare(name));
    if (own === undefined) return false;
    if (own.id !== name) spelled.add(own.id);
    if (!given.has(own.id)) given.set(own.id, value);
    return true;
  };
  const beside = {
    [LEFT_OPEN]: new Map<string, string>(),
    [KEPT]: new Map<string, string>(),
    [KNOWN]: new Map<string, string>(),
  };
  /** Whether a field stands beside the answers and says something of them, which is then taken. */
  const isBeside = (name: string, value: JsonValue): boolean => {
    const field = ([LEFT_OPEN, KEPT, KNOWN] as const).find((one) => bare(one) === bare(name));
    if (field === undefined || !(field === KNOWN ? hasFacts : isAgain)) return false;
    const [only] = items;
    const said = !isFields(value) && items.length === 1 && only !== undefined ? { [only.id]: value } : value;
    if (isFields(said))
      for (const [of, within] of Object.entries(said)) {
        const own = items.find(({ id }) => bare(id) === bare(of));
        const words = isList(within) ? within.filter((one) => typeof one === "string").join(", ") : within;
        if (own !== undefined && typeof words === "string" && !isEmpty(words)) beside[field].set(own.id, words.trim());
        else if (!isEmpty(words)) repairs.push("field_dropped");
      }
    else if (!isEmpty(said)) repairs.push("field_dropped");
    return true;
  };
  const take = (value: JsonValue | undefined, deep: number): void => {
    if (isList(value)) {
      // A list of answers, each with its item's id beside it.
      for (const one of value) {
        if (!isFields(one)) continue;
        const { id, item, row, passage, ...rest } = one;
        const name = [id, item, row, passage].find((each) => typeof each === "string");
        const [only] = Object.values(rest);
        if (typeof name === "string" && only !== undefined && put(name, Object.keys(rest).length === 1 ? only : rest))
          repairs.push("list_as_object");
        else if (deep < 2) take(one, deep + 1);
      }
      return;
    }
    if (!isFields(value)) return;
    for (const [name, within] of Object.entries(value)) {
      if (isBeside(name, within) || put(name, within)) continue;
      const before = given.size;
      if (deep < 2 && typeof within === "object") take(within, deep + 1);
      repairs.push(given.size > before ? "unwrapped" : "field_dropped");
    }
  };
  const whole = jsonOf(reply, repairs);
  const [only] = items;
  if (
    items.length === 1 &&
    only !== undefined &&
    (typeof whole === "string" ||
      (isFields(whole) &&
        only.shape.is === "parts" &&
        !Object.keys(whole).some((name) => bare(name) === bare(only.id)) &&
        Object.keys(only.shape.parts).some((name) => Object.hasOwn(whole, name))))
  ) {
    // The one item's answer without its id.
    repairs.push("unwrapped");
    given.set(
      only.id,
      isFields(whole)
        ? Object.fromEntries(Object.entries(whole).filter(([name, value]) => !isBeside(name, value)))
        : whole,
    );
  } else take(whole, 0);
  const read = new Map<string, ReadItem>();
  for (const { id, shape } of items) {
    const [open, named = ""] = [beside[LEFT_OPEN].get(id) ?? null, beside[KEPT].get(id)];
    const kept = named === "" ? [] : [...new Set([named, ...(named.match(/[\p{L}\d]+(?:\.\d+)*/gu) ?? [])])];
    let value = given.get(id);
    if (hasFacts && shape.is === "parts" && isFields(value) && Object.hasOwn(value, KNOWN)) {
      // It stands within the answer that it is said of.
      const { [KNOWN]: said, ...rest } = value;
      value = rest;
      if (typeof said === "string" && !isEmpty(said) && !beside[KNOWN].has(id)) beside[KNOWN].set(id, said.trim());
    }
    const fact = beside[KNOWN].get(id) ?? null;
    const own: Repair[] = spelled.has(id) ? ["spelling"] : [];
    const first = isFields(value) && shape.is === "parts" ? value[Object.keys(shape.parts)[0] ?? ""] : value;
    if (isAgain && typeof first === "string" && NOT_SETTLED.test(bare(first))) {
      read.set(id, { ...bad(null, { code: "left_out" }), repairs: own, open: open ?? first, fact, kept });
      continue;
    }
    const { value: made, findings } = value === undefined ? bad(null, { code: "left_out" }) : partOf(shape, value, own);
    read.set(id, { value: made, repairs: own, findings, open, fact, kept });
  }
  return { items: read, repairs };
}
