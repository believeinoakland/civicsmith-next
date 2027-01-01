// Reads a measure that comes from outside.

import type { Ability, AiPart, Measure, MeasureMalformed, PartMeasure, Span } from "../contract.ts";
import { figure } from "./measure.ts";
import { ABILITIES, AI_PARTS } from "./needs.ts";

type Fields = { readonly [name: string]: unknown };

/** The most of anything counted, so that what any number of measures add up to stays a whole number. */
const COUNT_MOST = 1_000_000_000;
const NAME_MOST = 200;
const SETS_MOST = 1000;

/** Where a value first differs. Thrown and caught here. */
class Off extends Error {
  readonly at: string;
  constructor(at: string) {
    super(at);
    this.at = at;
  }
}

/** The fields of an object that has these and no others. */
function fieldsAt<N extends string>(value: unknown, at: string, names: readonly N[]): { readonly [K in N]: unknown } {
  const held = objectAt(value, at);
  const place = (name: string) => (at === "" ? name : `${at}.${name}`);
  const strange = Object.keys(held).find((name) => !(names as readonly string[]).includes(name));
  if (strange !== undefined) throw new Off(place(strange));
  const missing = names.find((name) => !Object.hasOwn(held, name));
  if (missing !== undefined) throw new Off(place(missing));
  return held as { readonly [K in N]: unknown };
}
function objectAt(value: unknown, at: string): Fields {
  if (typeof value !== "object" || value === null || Array.isArray(value)) throw new Off(at);
  return value as Fields;
}
/** Reads each field of an object whose names are all of a closed list. */
function eachAt<N extends string, T>(
  value: unknown,
  at: string,
  names: readonly N[],
  read: (held: unknown, place: string) => T,
): { readonly [K in N]?: T } {
  const held = objectAt(value, at);
  return Object.fromEntries(
    Object.keys(held).map((name) => {
      const place = `${at}.${name}`;
      if (!(names as readonly string[]).includes(name)) throw new Off(place);
      return [name, read(held[name], place)];
    }),
  ) as { [K in N]?: T };
}
const countAt = (value: unknown, at: string, most = COUNT_MOST): number => {
  if (!Number.isSafeInteger(value) || (value as number) < 0 || (value as number) > most) throw new Off(at);
  return value as number;
};
const nameAt = (value: unknown, at: string): string => {
  if (typeof value !== "string" || value.trim() === "" || value.length > NAME_MOST) throw new Off(at);
  return value;
};
const spanAt = (value: unknown, at: string): Span | null => {
  if (value === null) return null;
  const { low, high } = fieldsAt(value, at, ["low", "high"]);
  const span = { low: countAt(low, `${at}.low`), high: countAt(high, `${at}.high`) };
  if (span.low > span.high) throw new Off(at);
  return span;
};

function setsAt(value: unknown, at: string): PartMeasure["sets"] {
  if (!Array.isArray(value) || value.length === 0 || value.length > SETS_MOST) throw new Off(at);
  const sets = value.map((one: unknown, index) => {
    const place = `${at}[${index}]`;
    const { name, each } = fieldsAt(one, place, ["name", "each"]);
    return { name: nameAt(name, `${place}.name`), each: countAt(each, `${place}.each`) };
  });
  if (new Set(sets.map(({ name }) => name)).size < sets.length) throw new Off(at);
  return sets;
}

/** `asked`: how many askings the part had. */
function throughAt(value: unknown, at: string, asked: number): NonNullable<PartMeasure["throughExchange"]> {
  const { of, form, source } = fieldsAt(value, at, ["of", "form", "source"]);
  const all = countAt(of, `${at}.of`, asked);
  return { of: all, form: countAt(form, `${at}.form`, all), source: countAt(source, `${at}.source`, all) };
}

function partAt(value: unknown, at: string): PartMeasure {
  const isThrough = Object.hasOwn(objectAt(value, at), "throughExchange");
  const part = fieldsAt(value, at, [
    ...(["sets", "figures", "asked", "unfinished", "otherModel", "handedBack", "took"] as const),
    ...(isThrough ? (["throughExchange"] as const) : []),
  ]);
  const asked = countAt(part.asked, `${at}.asked`);
  const took = fieldsAt(part.took, `${at}.took`, ["over", "calls", "tokens", "ms"]);
  return {
    sets: setsAt(part.sets, `${at}.sets`),
    figures: eachAt<Ability, PartMeasure["figures"][Ability] & object>(
      part.figures,
      `${at}.figures`,
      ABILITIES,
      (held, place) => {
        const { met, of } = fieldsAt(held, place, ["met", "of", "low", "high"]);
        const tried = countAt(of, `${place}.of`);
        return figure(countAt(met, `${place}.met`, tried), tried);
      },
    ),
    asked,
    unfinished: countAt(part.unfinished, `${at}.unfinished`),
    otherModel: countAt(part.otherModel, `${at}.otherModel`),
    handedBack: countAt(part.handedBack, `${at}.handedBack`),
    took: {
      over: countAt(took.over, `${at}.took.over`),
      calls: spanAt(took.calls, `${at}.took.calls`),
      tokens: spanAt(took.tokens, `${at}.took.tokens`),
      ms: spanAt(took.ms, `${at}.took.ms`),
    },
    ...(isThrough ? { throughExchange: throughAt(part.throughExchange, `${at}.throughExchange`, asked) } : {}),
  };
}

export function readMeasure(
  value: unknown,
):
  | { readonly ok: true; readonly measure: Measure }
  | { readonly ok: false; readonly code: MeasureMalformed; readonly at: string } {
  try {
    const { version, source, partial, parts } = fieldsAt(value, "", ["version", "source", "partial", "parts"]);
    if (source !== "invented" && source !== "public_matters") throw new Off("source");
    if (typeof partial !== "boolean") throw new Off("partial");
    return {
      ok: true,
      measure: {
        version: nameAt(version, "version"),
        source,
        partial,
        parts: eachAt<AiPart, PartMeasure>(parts, "parts", AI_PARTS, partAt),
      },
    };
  } catch (error) {
    if (error instanceof Off) return { ok: false, code: "measure_malformed", at: error.at };
    throw error;
  }
}
