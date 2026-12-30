// The form of a list: whether a value has it, field by field. What the parts say of each other is `list.ts`'s.
import { figureReading } from "@civicsmith/found-calc";
import { isCalendarDate } from "@civicsmith/found-civil-time";
import type { JsonValue } from "@civicsmith/found-jurisdictions";
import type { ListFault, ListForm } from "../contract.ts";

export const LIST_FORMS: readonly ListForm[] = Object.freeze(["civicsmith-rule-list/1"] as const);
export const LIST_MAX = Object.freeze({
  questions: 16,
  laws: 10,
  exceptions: 12,
  settling: 8,
  text: 20_000,
  words: 2_000,
} as const);
/** How many entries any other array of a list holds at most, and how deep a turn or a day goes. */
const MANY = 200;
const DEEP = 8;

type Say = (path: string) => void;
/** Tells of a value whether it has a form, and says where it hasn't. */
type Check = (value: JsonValue | undefined, path: string, say: Say) => void;

const when =
  (so: (v: JsonValue | undefined) => boolean): Check =>
  (v, path, say) => {
    if (!so(v)) say(path);
  };
const string = (most: number) => when((v) => typeof v === "string" && v.trim() !== "" && v.length <= most);
const words = string(LIST_MAX.words);
const text = string(LIST_MAX.text);
const flag = when((v) => typeof v === "boolean");
const day = when(isCalendarDate);
const count = when((v) => Number.isSafeInteger(v) && (v as number) >= 1);
const oneOf = (...all: readonly JsonValue[]) => when((v) => v !== undefined && all.includes(v));
const orNull =
  (check: Check): Check =>
  (v, path, say) => {
    if (v !== null) check(v, path, say);
  };
const list =
  (check: Check, least = 0, most = MANY): Check =>
  (v, path, say) => {
    if (!Array.isArray(v) || v.length < least || v.length > most) say(path);
    else for (const [i, x] of v.entries()) check(x, `${path}[${i}]`, say);
  };
const isObject = (v: JsonValue | undefined): v is { readonly [key: string]: JsonValue } =>
  typeof v === "object" && v !== null && !Array.isArray(v);
/** An object with these fields and no other; those in `may` can be left out. */
const object =
  (fields: Readonly<Record<string, Check>>, may: readonly string[] = []): Check =>
  (v, path, say) => {
    if (!isObject(v)) return say(path);
    const at = (key: string) => (path === "" ? key : `${path}.${key}`);
    for (const key of Object.keys(v)) if (!Object.hasOwn(fields, key)) say(at(key));
    for (const [key, check] of Object.entries(fields)) {
      if (Object.hasOwn(v, key)) check(v[key], at(key), say);
      else if (!may.includes(key)) say(at(key));
    }
  };
/** One of several objects, told apart by a field. */
const apart =
  (field: string, forms: Readonly<Record<string, Readonly<Record<string, Check>>>>): Check =>
  (v, path, say) => {
    const key = isObject(v) ? v[field] : undefined;
    const form = typeof key === "string" && Object.hasOwn(forms, key) ? forms[key] : undefined;
    if (form) object({ [field]: () => {}, ...form })(v, path, say);
    else say(path);
  };

const law = {
  citation: words,
  title: words,
  text,
  printings: list(text),
  stood: object({ from: orNull(day), to: orNull(day) }),
  basis: words,
};
const ofLaw: Check = (v, path, say) => {
  if (v !== "rule") object({ law: words })(v, path, say);
};
const quotes = list(object({ of: ofLaw, words: text }), 1);

const plainDay = apart("the", { act: {}, question: { question: words } });
const dayFrom =
  (deep: number): Check =>
  (v, path, say) =>
    deep > DEEP
      ? say(path)
      : apart("the", {
          act: {},
          question: { question: words },
          deadline: { rule: when(isObject), from: plainDay },
          before: { count, unit: oneOf("days", "months", "years"), of: plainDay },
          either: { of: list(dayFrom(deep + 1), 2, DEEP) },
        })(v, path, say);
const test = object({ stands: oneOf("before", "on_or_before", "on_or_after", "after"), than: dayFrom(0) });

const settling = { document: words, calls: words, holds: list(words), fromBody: flag };
const absence = object({
  record: words,
  calls: words,
  listed: orNull(object(settling)),
  yearly: flag,
  each: object(settling),
  from: dayFrom(0),
  elsewise: list(words),
  terms: list(
    (v, path, say) =>
      object(
        isObject(v) && Object.hasOwn(v, "words")
          ? { term: words, calls: words, words: list(words, 1) }
          : { term: words, calls: words, needed: flag, most: count },
      )(v, path, say),
    1,
  ),
  samples: list(object({ term: words, words, as: words })),
  keeper: orNull(object({ by: object(settling), words: list(words, 1) })),
});
const share = object({
  of: (v, path, say) => {
    if (v !== "voting" && v !== "present") object({ seats: count })(v, path, say);
  },
  stands: oneOf("more_than", "at_least"),
  part: when(
    (v) =>
      Array.isArray(v) && v.length === 2 && v.every((n) => Number.isSafeInteger(n) && n > 0 && n < 1e6) && v[0] <= v[1],
  ),
});
const figure = when((v) => {
  if (!isObject(v)) return false;
  const read = figureReading(v as never);
  return read.ok && read.precision === "exact" && read.currency !== undefined;
});
const takes = apart("kind", {
  figure: {
    stands: oneOf("over", "at_least", "under", "at_most"),
    limits: list(object({ from: orNull(day), limit: figure }), 1),
    called: list(words),
  },
  day: { test: orNull(test), called: list(words) },
  done: { words: list(words, 1), undoneBy: list(words), once: flag, test: orNull(test), absence: orNull(absence) },
  vote: {
    carried: list(words, 1),
    lost: list(words),
    once: flag,
    share: orNull(share),
    test: orNull(test),
    absence: orNull(absence),
  },
  named: { yes: list(words), no: list(words) },
  judgment: { beside: list(words), span: orNull(object({ from: words, to: words })) },
  open: { because: oneOf("readings", "form"), ways: list(words, 1) },
});
const sample: Check = (v, path, say) => {
  if (v === null || v === "yes" || v === "no") return;
  if (isObject(v) && Object.hasOwn(v, "figure"))
    object({ figure: when((f) => isObject(f) && figureReading(f as never).ok) })(v, path, say);
  else object({ day })(v, path, say);
};
const question = object({
  question: words,
  asks: words,
  quotes,
  takes,
  settledBy: list(
    object({ ...settling, alone: flag, ofOneAct: flag, gives: oneOf("day", "by_then") }),
    0,
    LIST_MAX.settling,
  ),
  several: oneOf("each", "last"),
  says: object({ yes: words, no: words, notKnown: words }),
  samples: list(object({ words, reads: sample })),
});

const turn =
  (deep: number): Check =>
  (v, path, say) => {
    const [key, ...more] = isObject(v) ? Object.keys(v) : [];
    if (!isObject(v) || !key || more.length > 0 || deep > DEEP) return say(path);
    const at = `${path}.${key}`;
    if (key === "question") words(v[key], at, say);
    else if (key === "not") turn(deep + 1)(v[key], at, say);
    else if (key === "all" || key === "any") list(turn(deep + 1), 1, LIST_MAX.questions)(v[key], at, say);
    else say(path);
  };
/** A stretch of a law that no question asks about. That it says why is held with what the stretch holds. */
const unasked = {
  of: ofLaw,
  words: when((v) => typeof v === "string" && v !== "" && v.length <= LIST_MAX.text),
  why: when((v) => typeof v === "string" && v.length <= LIST_MAX.words),
};
const outcomes = ["followed", "not_followed", "asked_nothing", "undetermined", "no_measure"];
const stand = oneOf("no", "not_known");

const whole = object({
  form: words,
  list: when((v) => typeof v === "string" && /^[a-z0-9][a-z0-9-]{0,99}$/.test(v)),
  version: count,
  place: words,
  rule: object(law),
  part: orNull(object({ key: words, speaksOf: words, notLookedAt: list(words, 1) })),
  laws: list(object({ law: words, ...law }), 0, LIST_MAX.laws),
  questions: list(question, 1, LIST_MAX.questions),
  covers: orNull(turn(0)),
  kept: turn(0),
  excepted: list(object({ exception: words, quotes, when: turn(0), by: orNull(words) }), 0, LIST_MAX.exceptions),
  parts: list(
    apart("is", {
      asked: {
        of: ofLaw,
        words: when((v) => typeof v === "string" && v !== "" && v.length <= LIST_MAX.text),
        by: list(words, 1),
      },
      judgment: {
        of: ofLaw,
        words: when((v) => typeof v === "string" && v !== "" && v.length <= LIST_MAX.text),
        by: words,
      },
      asks_nothing: unasked,
      not_looked_at: unasked,
    }),
    1,
    1_000,
  ),
  examples: list(
    object(
      {
        says: words,
        reads: (v, path, say) => {
          if (!isObject(v)) return say(path);
          for (const [key, x] of Object.entries(v)) if (x !== "yes" && x !== "no") say(`${path}.${key}`);
        },
        stands: object({ in_force: stand, binds: stand }, ["in_force", "binds"]),
        comes: oneOf(...outcomes),
      },
      ["stands"],
    ),
  ),
  writtenBy: words,
  readings: list(
    object({
      reader: words,
      as: oneOf("member", "professional", "lawyer"),
      organisation: orNull(words),
      on: day,
      version: count,
    }),
  ),
  disputed: orNull(words),
  corrects: orNull(object({ version: count, why: words, changed: list(words, 1) })),
});

/** Where a value isn't of the form of a list. */
export function formFaults(value: JsonValue): readonly ListFault[] {
  if (isObject(value) && typeof value.form === "string" && !LIST_FORMS.some((f) => f === value.form))
    return [{ path: "form", code: "form_unknown" }];
  const faults: ListFault[] = [];
  whole(value, "", (path) => faults.push({ path, code: "field_invalid" }));
  return faults;
}
