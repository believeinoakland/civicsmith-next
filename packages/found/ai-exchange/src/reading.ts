// Reads any reply whose meaning is plain, and guesses at none that isn't. Each repair of the form is counted by its kind, and
// none touches a figure, a day or a name. A reply is hostile text: whatever it holds, nothing here throws, and each pattern
// goes through it once.

import type { Finding, JsonValue, Repair, Repairs, Shape } from "../contract.ts";
import { inLine } from "./text.ts";
import { KEPT, LEFT_OPEN } from "./words.ts";

/** Nested deeper than this, a value is no answer: nothing is asked for that has more than four. */
const MOST_DEEP = 32;
/** How many fields nobody asked for may stand around the answers. */
const MOST_AROUND = 2;
/** What says in an answer's place that there is none. It is taken as said beside it, and the element as not answered. */
const NOT_SETTLED = /^(?:notsettled|unsettled|leftopen)$/;
/** So many digits a JSON number keeps as they were written. */
const MOST_DIGITS = 15;
/** No sentence has a longer number, and no field that names an element a longer name. */
const LONGEST_NUMBER = 100;
/** What a list may call the one answer that stands beside an element's id. By another name, as "not", it may say the opposite. */
const ANSWER =
  /^(?:answer|value|label|verdict|result|outcome|choice|decision|judge?ment|assessment|evaluation|conclusion|finding|classification|category|kind|type|status|change|action)$/;

export type Tally = { [R in Repair]?: number };
export const count = (tally: Tally, repair: Repair, times = 1): void => {
  tally[repair] = (tally[repair] ?? 0) + times;
};
export const countAll = (tally: Tally, repairs: Repairs): void => {
  for (const [repair, times] of Object.entries(repairs)) count(tally, repair as Repair, times);
};

export type ReadItem = {
  readonly value: JsonValue;
  /** What the sources leave open of it, by the AI's word. It never takes the place of an answer. */
  readonly open: string | null;
  /** The sentences that the AI names to hold to its answer. */
  readonly kept: readonly string[];
  /** Whether anything stands in the answer's place, usable or not. */
  readonly isSaid: boolean;
  readonly repairs: Repairs;
  readonly findings: readonly Finding[];
  /** The words that stood behind its choice and were cut off, and all that was said with them. */
  readonly remark?: Remark;
};
type Remark = { readonly words: string; readonly said: string };
/** A field that no element has the name of, and whether answers were taken out of it. */
export type Stray = { readonly name: string; readonly value: JsonValue; readonly holds: boolean };
type Fields = { readonly [name: string]: JsonValue };
export const isFields = (value: JsonValue | undefined): value is Fields =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const isList = (value: JsonValue | undefined): value is readonly JsonValue[] => Array.isArray(value);
const isDigit = (sign: string | undefined): boolean => sign !== undefined && /\d/.test(sign);
/** A name without case, spaces, marks or brackets, but for those between two digits: "P1.1" is a sentence, and not "P11". */
export const bare = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[\s_\-."'`[\]()*]+/g, (marks, at: number, all: string) =>
      isDigit(all[at - 1]) && isDigit(all[at + marks.length]) ? "." : "",
    );
const isEmpty = (value: JsonValue | undefined): boolean =>
  value === undefined ||
  value === null ||
  (typeof value === "string" && /^(?:|none|null|n\/a|-)$/i.test(value.trim())) ||
  (isList(value) && value.length === 0);

/** Whether a value has more lists and objects within each other than an answer may. Level by level, so that no depth stops it. */
export function isTooDeep(value: JsonValue): boolean {
  let level = [value];
  for (let deep = 0; deep <= MOST_DEEP; deep++) {
    level = level.flatMap((one) => (typeof one === "object" && one !== null ? Object.values(one) : []));
    if (level.length === 0) return false;
  }
  return true;
}
/** Whether two values say the same, in whatever order their fields stand. Never so past the deepest that an answer may be. */
function isAlike(one: JsonValue | undefined, other: JsonValue | undefined, deep = 0): boolean {
  if (one === other) return true;
  if (deep > MOST_DEEP) return false;
  if (isList(one))
    return isList(other) && one.length === other.length && one.every((each, at) => isAlike(each, other[at], deep + 1));
  if (!isFields(one) || !isFields(other)) return false;
  const names = Object.keys(one);
  return (
    names.length === Object.keys(other).length &&
    names.every((name) => Object.hasOwn(other, name) && isAlike(one[name], other[name], deep + 1))
  );
}

/** Whatever stands between two brackets of a text that belong together, and in no other such pair, in one run through it. From a
 *  bracket that never closes on, all the rest is the last of them. */
function bracketed(text: string): string[] {
  const found: string[] = [];
  let [from, deep] = [0, 0];
  let isText = false;
  for (let at = 0; at < text.length; at++) {
    const sign = text[at];
    if (isText) {
      if (sign === "\\") at++;
      else if (sign === '"') isText = false;
    } else if (sign === "{" || sign === "[") {
      if (deep++ === 0) from = at;
    } else if (deep > 0) {
      if (sign === '"') isText = true;
      else if ((sign === "}" || sign === "]") && --deep === 0) found.push(text.slice(from, at + 1));
    }
  }
  return deep > 0 ? [...found, text.slice(from)] : found;
}
const parsed = (text: string): JsonValue | undefined => {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
};
/** The one JSON value that a reply holds, or `undefined`. Two that differ, as a draft and then another answer, are none, also
 *  where one of them can't be read. */
function jsonOf(reply: string, repairs: Tally): JsonValue | undefined {
  const text = reply.trim();
  const whole = parsed(text);
  if (whole !== undefined) return whole;
  let isUnread = false;
  const found = bracketed(text).flatMap((part) => {
    const value = parsed(part);
    // A comma after the last of a list says nothing. One within a text stays.
    const mended =
      value ?? parsed(part.replace(/"[^"\\]*(?:\\[^][^"\\]*)*"|,(?=\s*[}\]])/g, (one) => (one === "," ? "" : one)));
    if (mended === undefined && /["']\s*:/.test(part)) isUnread = true;
    // Such as "[P2]", "[2]" and "{}" are words of the text, and no answers.
    return (isFields(mended) && Object.keys(mended).length > 0) || (isList(mended) && mended.some(isFields))
      ? [{ value: mended, isMended: value === undefined, isWhole: part === text }]
      : [];
  });
  const [first] = found;
  if (first === undefined || isUnread || !found.every(({ value }) => isAlike(value, first.value))) return undefined;
  if (!first.isWhole) count(repairs, "words_around");
  if (first.isMended) count(repairs, "json_mended");
  return first.value;
}

type Part = { readonly value: JsonValue; readonly findings: readonly Finding[]; readonly remark?: Remark };
const good = (value: JsonValue): Part => ({ value, findings: [] });
const bad = (value: JsonValue, finding: Finding): Part => ({ value, findings: [finding] });

/** A remark of more words that takes back what stands before it. "Not told" and "no notice was needed" may bear it out. */
const TAKES_BACK =
  /^[\s"*_`(:;,.–—-]*(?:not (?:at all|really|quite|so|exactly|fully|entirely)|no (?:it|that|this))(?![\p{L}\p{N}])/iu;
/** Whether a remark on an answer takes it back, or begins with one word by itself, as "no" or "nein", which may do so. */
const isTakenBack = (remark: string): boolean => {
  if (TAKES_BACK.test(remark)) return true;
  const word = /^[\s"*_`(:;,.–—-]*([\p{L}\p{M}'’]+)\s*(?:[^\p{L}\p{N}\s]|$)/u.exec(remark)?.[1];
  return word !== undefined && bare(word) !== "yes";
};
const literally = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function choiceOf(shape: Extract<Shape, { is: "choice" }>, given: JsonValue | undefined, repairs: Tally): Part {
  let value = given;
  if (isList(value) && value.length === 1) {
    count(repairs, "list_as_one");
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
    count(repairs, "spelling");
    return good(known);
  }
  if (isEmpty(value)) return shape.orNone === true ? good(null) : bad(null, { code: "left_out" });
  // Of a list the texts alone: an object in it may be one that can't be written as text.
  const said = isList(value)
    ? value.filter((one) => typeof one === "string").join(" or ")
    : typeof value === "string"
      ? value
      : "";
  // Which of the choices stand in it, each as a word of its own.
  const [one, other] = [...new Set(ways.values())].filter((each) =>
    new RegExp(`(?<![\\p{L}\\p{N}_])${literally(each)}(?![\\p{L}\\p{N}_])`, "iu").test(said),
  );
  if (one !== undefined && other !== undefined) return bad(null, { code: "unclear", ways: [one, other] });
  // The choice first, and then a remark on it. No word stands before it, in whatever script.
  if (one !== undefined) {
    const lead = new RegExp(`^[\\s"'*_\`(]*${literally(one)}\\s*(?:[(:;,.–—]|-(?![\\p{L}\\p{N}]))`, "iu").exec(said);
    const behind = said.slice(lead?.[0].length);
    if (lead !== null && !isTakenBack(behind)) {
      count(repairs, "spelling");
      const words = inLine(behind).replace(/\)$/, "");
      return /[\p{L}\p{N}]/u.test(words) ? { ...good(one), remark: { words, said } } : good(one);
    }
  }
  return bad(null, said.trim() === "" ? { code: "not_offered" } : { code: "not_offered", words: said });
}

function sentencesIn(shape: Extract<Shape, { is: "sentences" }>, given: JsonValue | undefined, repairs: Tally): Part {
  if (isEmpty(given)) {
    if (!isList(given)) count(repairs, "empty_read");
    return good([]);
  }
  const list = isList(given) ? given : [given as JsonValue];
  if (!isList(given)) count(repairs, "one_as_list");
  const found = new Set<string>();
  let unknown: string | undefined;
  for (const one of list) {
    const text =
      typeof one === "string" ? one : isFields(one) && typeof one.at === "string" ? one.at : JSON.stringify(one);
    const names = shape.known(text)
      ? [text]
      : inLine(text)
          .split(/ ?(?:,|;|\band\b|&) ?/)
          .map((name) =>
            name.length > LONGEST_NUMBER ? name : name.replace(/^(?:sentence )?[["'(]*|[\])"'.:]*$/gi, ""),
          );
    if (names[0] !== text) count(repairs, "spelling");
    for (const name of names) {
      // What stands after the last comma of a list.
      if (name === "") continue;
      const whole = shape.of !== undefined && /^\d+$/.test(name) ? `${shape.of}.${Number(name)}` : name;
      if (whole !== name && shape.known(whole)) {
        count(repairs, "paper_put_before");
        found.add(whole);
      } else if (shape.known(name)) found.add(name);
      else unknown ??= name;
    }
  }
  const value = [...found];
  return unknown === undefined ? good(value) : bad(value, { code: "source_unknown", words: unknown });
}

/** What stands where nothing usable came, so that a value always has its shape. */
const nothingOf = (shape: Shape): JsonValue =>
  shape.is === "sentences" ? [] : shape.is === "text" && shape.orNone !== true ? "" : null;

function partOf(shape: Shape, given: JsonValue | undefined, repairs: Tally): Part {
  switch (shape.is) {
    case "choice":
      return choiceOf(shape, given, repairs);
    case "sentences":
      return sentencesIn(shape, given, repairs);
    case "text":
      if (shape.atWill === true && typeof given !== "string") return good("");
      if (given === undefined || given === null) {
        if (given === undefined) count(repairs, "empty_read");
        return good(nothingOf(shape));
      }
      if (typeof given === "string") return good(given);
      if (typeof given === "number") {
        const text = String(given);
        // Of more digits a JSON number keeps others than were written.
        if (!/^-?[\d.]+$/.test(text) || text.replace(/\D/g, "").length > MOST_DIGITS)
          return bad(nothingOf(shape), { code: "not_offered" });
        count(repairs, "spelling");
        return good(text);
      }
      return bad(nothingOf(shape), { code: "not_offered" });
    case "parts":
      return partsOf(shape.parts, given, repairs);
    case "own": {
      if (given === undefined) return bad(null, { code: "left_out" });
      const read = shape.read(given);
      for (const one of read.repairs) count(repairs, one);
      return read;
    }
  }
}
/** Whether this could be the answer of a part that nothing was given for by its own name. */
const isMeantFor = (shape: Shape, value: JsonValue): boolean =>
  shape.is === "sentences"
    ? !isEmpty(value) && sentencesIn(shape, value, {}).findings.length === 0
    : shape.is === "choice" && typeof value === "string" && shape.of.includes(value);
/** Whether this, under a name that nobody asked for, is another answer than the one that was read, and no remark. Of texts
 *  nobody can tell. */
function isOther(parts: Extract<Shape, { is: "parts" }>["parts"], value: JsonValue, read: Fields): boolean {
  if (!isFields(value)) return false;
  const named = new Set(Object.keys(value).map(bare));
  const given = Object.entries(parts).filter(([name, { is }]) => is !== "text" && named.has(bare(name)));
  if (given.length === 0) return false;
  const { value: other, findings } = partsOf(Object.fromEntries(given), value, {});
  return isFields(other) && findings.length === 0 && given.some(([name]) => !isAlike(other[name], read[name]));
}
function partsOf(parts: Extract<Shape, { is: "parts" }>["parts"], given: JsonValue | undefined, repairs: Tally): Part {
  const names = Object.keys(parts);
  const [first] = names;
  let fields: Fields;
  if (isFields(given)) fields = given;
  // The first part alone, where an element's whole answer is that. What another part could be too may be meant for that one.
  else if (first !== undefined && typeof given === "string") {
    const isOthers = ([name, shape]: readonly [string, Shape]): boolean =>
      name !== first && shape.is !== "text" && partOf(shape, given, {}).findings.length === 0;
    if (!isEmpty(given) && Object.entries(parts).some(isOthers))
      return bad(null, { code: "not_offered", words: given });
    count(repairs, "unwrapped");
    fields = { [first]: given };
  } else return bad(null, { code: given === undefined || given === null ? "left_out" : "not_offered" });
  const taken = new Map<string, JsonValue>();
  /** Those that were given twice, and not alike. */
  const unclear = new Set<string>();
  const dropped: JsonValue[] = [];
  for (const [name, value] of Object.entries(fields)) {
    const own = names.find((one) => one === name) ?? names.find((one) => bare(one) === bare(name));
    if (own === undefined) {
      count(repairs, "field_dropped");
      dropped.push(value);
    } else {
      if (own !== name) count(repairs, "spelling");
      if (taken.has(own) && !isAlike(taken.get(own), value)) unclear.add(own);
      taken.set(own, value);
    }
  }
  if (taken.size === 0) return bad(null, { code: "left_out" });
  for (const [name, shape] of Object.entries(parts))
    if (!taken.has(name) && dropped.some((value) => isMeantFor(shape, value))) unclear.add(name);
  const read = Object.entries(parts).map(
    ([name, shape]) =>
      [
        name,
        !unclear.has(name)
          ? partOf(shape, taken.get(name), repairs)
          : shape.is === "text" && shape.atWill === true
            ? good("")
            : bad(nothingOf(shape), { code: "left_out" }),
      ] as const,
  );
  const value = Object.fromEntries(read.map(([name, part]) => [name, part.value]));
  if (dropped.some((one) => isOther(parts, one, value))) return bad(null, { code: "left_out" });
  return {
    value,
    findings: read.flatMap(([name, part]) => part.findings.map((one) => ({ ...one, parts: [name] }))),
  };
}

type Item = { readonly id: string; readonly shape: Shape };
/** A field that nobody asked for, within which answers may stand. */
type Around = Omit<Stray, "holds"> & { readonly within: Around | null; holds: boolean };

/** The answers of a reply by their elements, and what it says beside them. */
class Reply {
  readonly given = new Map<string, JsonValue>();
  /** Those that were given twice, and not alike. */
  readonly unclear = new Set<string>();
  /** What stands under an element's name further in than its answer, or under a name that holds its own, as "P1 corrected". */
  private readonly further = new Map<string, JsonValue[]>();
  readonly spelled = new Set<string>();
  /** The fields around the answers, and the outermost of those that hold none. */
  readonly strays: Stray[] = [];
  readonly beside = { [LEFT_OPEN]: new Map<string, string>(), [KEPT]: new Map<string, string>() };
  private readonly items: readonly Item[];
  private readonly isAgain: boolean;
  private readonly repairs: Tally;
  private readonly ids: ReadonlyMap<string, string>;

  constructor(items: readonly Item[], isAgain: boolean, repairs: Tally) {
    [this.items, this.isAgain, this.repairs] = [items, isAgain, repairs];
    this.ids = new Map([
      ...items.map(({ id }) => [bare(id), id] as const),
      // As it is written goes before any other spelling.
      ...items.map(({ id }) => [`"${id}"`, id] as const),
    ]);
  }
  private idOf(name: string): string | undefined {
    return this.ids.get(`"${name}"`) ?? this.ids.get(bare(name));
  }
  /** Whether a field stands beside the answers and says something of them, which is then taken. */
  private isBeside(name: string, value: JsonValue): boolean {
    const field = ([LEFT_OPEN, KEPT] as const).find((one) => bare(one) === bare(name));
    if (field === undefined) return false;
    const [only] = this.items;
    const said = !isFields(value) && this.items.length === 1 && only !== undefined ? { [only.id]: value } : value;
    if (!this.isAgain || !isFields(said)) {
      if (!isEmpty(said)) count(this.repairs, "field_dropped");
      return true;
    }
    for (const [of, within] of Object.entries(said)) {
      const own = this.idOf(of);
      const words = isList(within) ? within.filter((one) => typeof one === "string").join(", ") : within;
      if (own !== undefined && typeof words === "string" && !isEmpty(words)) this.beside[field].set(own, words.trim());
      else if (!isEmpty(words)) count(this.repairs, "field_dropped");
    }
    return true;
  }
  private shapeOf(id: string): Shape | undefined {
    return this.items.find((one) => one.id === id)?.shape;
  }
  private putFurther(id: string, value: JsonValue): void {
    const before = this.further.get(id);
    if (before === undefined) this.further.set(id, [value]);
    else before.push(value);
  }
  /** Whether an answer stands within a field that is named as one of its parts or as one of its choices, as "against" or
   *  "nothing": what it then says of the other ones, nobody can tell. */
  private isHalf(id: string, within: Around | null): boolean {
    const shape = this.shapeOf(id);
    const names =
      shape?.is === "parts"
        ? Object.keys(shape.parts)
        : shape?.is === "choice"
          ? [...shape.of, ...Object.keys(shape.also ?? {})]
          : [];
    for (let field = within; field !== null; field = field.within) {
      const own = bare(field.name);
      if (names.some((name) => bare(name) === own)) return true;
    }
    return false;
  }
  /** Takes the answers wherever they stand. One that stands further out goes before what stands within a field that nobody asked
   *  for, such as a remark on it, unless that is another whole answer (`isTwofold`). */
  takeAll(whole: JsonValue): void {
    const fields: Around[] = [];
    let level: { readonly value: JsonValue; readonly within: Around | null }[] = [{ value: whole, within: null }];
    for (let deep = 0; deep <= MOST_AROUND; deep++) {
      const before = new Set(this.given.keys());
      const inner: typeof level = [];
      /** Whether a name is that of an element, whose answer is then taken. */
      const put = (name: string, value: JsonValue, within: Around | null): boolean => {
        const id = this.idOf(name);
        if (id === undefined) return false;
        if (before.has(id)) {
          this.putFurther(id, value);
          return true;
        }
        if (this.given.has(id) && !isAlike(this.given.get(id), value)) this.unclear.add(id);
        if (this.isHalf(id, within)) this.unclear.add(id);
        if (id !== name) this.spelled.add(id);
        this.given.set(id, value);
        for (let field = within; field !== null; field = field.within) field.holds = true;
        return true;
      };
      /** A field that names one element beside other words, if it does, may be another answer to it. */
      const putBeside = (name: string, value: JsonValue): void => {
        if (name.length > LONGEST_NUMBER || typeof value === "boolean") return;
        const ids = new Set(name.split(/[^\p{L}\p{N}.]+/u).flatMap((word) => this.idOf(word) ?? []));
        const [id] = ids;
        if (id !== undefined && ids.size === 1) this.putFurther(id, value);
      };
      for (const { value, within } of level) {
        if (isList(value)) {
          // A list of answers, each with its element's id beside it.
          for (const one of value) {
            if (!isFields(one)) continue;
            const key = ["id", "item", "row", "passage"].find(
              (each) => typeof one[each] === "string" && this.idOf(one[each]) !== undefined,
            );
            const rest = Object.entries(one).filter(([name]) => name !== key);
            const [only, ...others] = rest;
            const name = key === undefined ? undefined : one[key];
            if (typeof name !== "string" || only === undefined) {
              inner.push({ value: one, within });
              continue;
            }
            // One field beside the id is the answer itself, unless it is a part of it.
            const shape = this.shapeOf(this.idOf(name) ?? "");
            const isPart =
              shape?.is === "parts" && Object.keys(shape.parts).some((part) => bare(part) === bare(only[0]));
            const isAnswer = others.length === 0 && !isPart && ANSWER.test(bare(only[0]));
            put(name, isAnswer ? only[1] : Object.fromEntries(rest), within);
            count(this.repairs, "list_as_object");
          }
        } else if (isFields(value))
          for (const [name, one] of Object.entries(value)) {
            if (this.isBeside(name, one) || put(name, one, within)) continue;
            putBeside(name, one);
            const field: Around = { name, value: one, within, holds: false };
            fields.push(field);
            if (typeof one === "object") inner.push({ value: one, within: field });
          }
      }
      level = inner;
    }
    for (const { name, value, within, holds } of fields) {
      count(this.repairs, holds ? "unwrapped" : "field_dropped");
      if (within?.holds !== false) this.strays.push({ name, value, holds });
    }
  }
  /** Takes the one element's answer that came without its id. */
  takeOnly({ id }: Item, whole: JsonValue): void {
    count(this.repairs, "unwrapped");
    this.given.set(
      id,
      isFields(whole)
        ? Object.fromEntries(Object.entries(whole).filter(([name, value]) => !this.isBeside(name, value)))
        : whole,
    );
  }
  /** Whether what stands further in under an element's name is another answer to it, as whole as the one that was read, and no
   *  remark. Of texts nobody can tell. */
  private isTwofold({ id, shape }: Item, read: JsonValue): boolean {
    if (read === null || shape.is === "text") return false;
    return (this.further.get(id) ?? []).some((one) => {
      if (isTooDeep(one) || (shape.is === "parts" && !isFields(one))) return false;
      const { value, findings } = partOf(shape, one, {});
      return value !== null && findings.length === 0 && !isAlike(value, read);
    });
  }
  itemOf({ id, shape }: Item): ReadItem {
    const [open, named] = [this.beside[LEFT_OPEN].get(id) ?? null, this.beside[KEPT].get(id)];
    const kept = named === undefined ? [] : [...new Set([named, ...(named.match(/[\p{L}\d]+(?:\.\d+)*/gu) ?? [])])];
    const value = this.given.get(id);
    const repairs: Tally = this.spelled.has(id) ? { spelling: 1 } : {};
    const isSaid = value !== undefined && value !== null && value !== "";
    const none = { ...bad(null, { code: "left_out" }), repairs, open, kept, isSaid };
    if (value === undefined || this.unclear.has(id) || isTooDeep(value)) return none;
    const first = isFields(value) && shape.is === "parts" ? value[Object.keys(shape.parts)[0] ?? ""] : value;
    if (this.isAgain && typeof first === "string" && NOT_SETTLED.test(bare(first)))
      return { ...none, open: open ?? first };
    // A text without a word is no answer, where the whole answer is a text.
    if (shape.is === "text" && (value === null || (typeof value === "string" && value.trim() === ""))) return none;
    const read = partOf(shape, value, repairs);
    if (this.isTwofold({ id, shape }, read.value)) return none;
    const isUsable = shape.is !== "text" || read.findings.length === 0;
    return { ...read, value: isUsable ? read.value : null, repairs, open, kept, isSaid };
  }
}

/** Whether a reply is the answer to one element, without its id. */
const isOnly = ({ id, shape }: Item, whole: JsonValue): boolean =>
  typeof whole === "string" ||
  (isFields(whole) &&
    shape.is === "parts" &&
    !Object.keys(whole).some((name) => bare(name) === bare(id)) &&
    Object.keys(shape.parts).some((name) => Object.hasOwn(whole, name)));

/** Reads a reply that is to answer these elements. One that it doesn't answer is there with `left_out`. `isAgain`: it was asked
 *  what the sources leave open, and may hold to an answer. */
// canon:bgsqf1 — An AI's reply is taken in any form whose meaning is plain, and nothing in it is guessed
export function readReply(
  reply: string,
  items: readonly Item[],
  isAgain: boolean,
): { readonly items: ReadonlyMap<string, ReadItem>; readonly strays: readonly Stray[]; readonly repairs: Repairs } {
  const repairs: Tally = {};
  const read = new Reply(items, isAgain, repairs);
  const whole = jsonOf(reply, repairs);
  const [only, ...others] = items;
  if (whole !== undefined) {
    if (only !== undefined && others.length === 0 && isOnly(only, whole)) read.takeOnly(only, whole);
    else read.takeAll(whole);
  }
  return { items: new Map(items.map((item) => [item.id, read.itemOf(item)])), strays: read.strays, repairs };
}
