// Paths into a case document's facts, written as `CaseMalformed`'s detail writes one: names joined by periods, a place
// in a list in brackets, from zero.
import type { JsonValue } from "@civicsmith/kernel-grammar";

const STEP = /(?:^|\.)([A-Za-z0-9_]+)|\[(0|[1-9][0-9]{0,8})\]/y;

/** The steps of a path, or `null` for a text that is not one. */
function stepsOf(path: string): readonly (string | number)[] | null {
  const steps: (string | number)[] = [];
  STEP.lastIndex = 0;
  while (STEP.lastIndex < path.length) {
    const found = STEP.exec(path);
    if (found === null) return null;
    steps.push(found[1] ?? Number(found[2]));
  }
  // A path begins with a name and never with a period or a place.
  return typeof steps[0] === "string" && !path.startsWith(".") ? steps : null;
}

const stepInto = (value: unknown, step: string | number): unknown =>
  typeof value === "object" && value !== null && Array.isArray(value) === (typeof step === "number")
    ? Object.hasOwn(value, step)
      ? (value as Readonly<Record<string | number, unknown>>)[step]
      : undefined
    : undefined;

/** What stands at a path, or `undefined` where nothing does. */
export const valueAt = (facts: unknown, path: string): unknown =>
  (stepsOf(path) ?? [null]).reduce<unknown>((at, step) => (step === null ? undefined : stepInto(at, step)), facts);

/** Whether a path is another, or stands beneath it. */
export const covers = (above: string, path: string): boolean =>
  path.startsWith(above) && (path.length === above.length || path[above.length] === "." || path[above.length] === "[");

/** The facts with what stands at each path replaced; a path beneath one replaced already has nothing left there. */
export function replacedAt(
  facts: unknown,
  by: readonly { readonly at: string; readonly with: JsonValue }[],
): JsonValue {
  const copy = JSON.parse(JSON.stringify(facts)) as JsonValue;
  const outermost = by.filter((one, i) => !by.some((other, j) => i !== j && hides(other.at, j, one.at, i)));
  for (const { at, with: given } of outermost) {
    const steps = stepsOf(at) ?? [];
    const last = steps.at(-1);
    const holder = steps.slice(0, -1).reduce<unknown>(stepInto, copy);
    if (last === undefined || typeof holder !== "object" || holder === null) continue;
    (holder as Record<string | number, JsonValue>)[last] = given;
  }
  return copy;
}

// Of two at one path the first given is the one shown.
const hides = (at: string, i: number, other: string, j: number): boolean =>
  covers(at, other) && (at.length < other.length || i < j);

/** Every string of the facts, with its path and that path without its places, in the facts' own order. */
export function* stringsOf(
  facts: unknown,
  path = "",
  pattern = "",
): Generator<{ readonly at: string; readonly pattern: string; readonly text: string }> {
  if (typeof facts === "string") yield { at: path, pattern, text: facts };
  else if (Array.isArray(facts)) {
    for (const [i, one] of facts.entries()) yield* stringsOf(one, `${path}[${i}]`, `${pattern}[]`);
  } else if (typeof facts === "object" && facts !== null) {
    const under = (at: string, name: string): string => (at === "" ? name : `${at}.${name}`);
    for (const [name, one] of Object.entries(facts)) yield* stringsOf(one, under(path, name), under(pattern, name));
  }
}
