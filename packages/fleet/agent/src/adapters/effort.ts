// How hard an AI is told to think, where the settings that its list states say so, in the words of each form.
import type { JsonValue } from "@civicsmith/found-ai-gate";
import { type Fields, isFields, isText } from "../values.ts";

/** What comes below each degree. Every form that has an effort takes these three. */
const LESS: ReadonlyMap<string, string> = new Map([
  ["max", "medium"],
  ["xhigh", "medium"],
  ["high", "medium"],
  ["medium", "low"],
]);
/** The field that holds it within another, and the one that holds it by itself. */
const WITHIN = ["output_config", "reasoning"] as const;
const ALONE = "reasoning_effort";

export function withLessEffort(settings: JsonValue): JsonValue | null {
  if (!isFields(settings)) return null;
  const lessIn = (fields: Fields, name: string): JsonValue | null => {
    const less = isText(fields[name]) ? LESS.get(fields[name]) : undefined;
    return less === undefined ? null : ({ ...fields, [name]: less } as JsonValue);
  };
  for (const name of WITHIN) {
    const held = settings[name];
    const less = isFields(held) ? lessIn(held, "effort") : null;
    if (less !== null) return { ...settings, [name]: less } as JsonValue;
  }
  return lessIn(settings, ALONE);
}
