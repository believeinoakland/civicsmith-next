// Reads askings that come from outside.

import type { JsonValue, Reply, Run, RunsMalformed } from "../contract.ts";

type Fields = { readonly [name: string]: unknown };
const isFields = (value: unknown): value is Fields =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const isCount = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;
const isText = (value: unknown): value is string => typeof value === "string";
const orNull =
  (test: (value: unknown) => boolean) =>
  (value: unknown): boolean =>
    value === null || test(value);
/** How deep a call's arguments may be nested. The tools take plain texts, so what is deeper is no asking of these items. */
const DEEPEST = 32;
const isJson = (value: unknown, depth = 0): value is JsonValue => {
  if (value === null || isText(value) || typeof value === "boolean" || Number.isFinite(value)) return true;
  if (depth >= DEEPEST || typeof value !== "object") return false;
  return (Array.isArray(value) ? value : Object.values(value)).every((within) => isJson(within, depth + 1));
};

const REPLY: { readonly [name in keyof Reply]: (value: unknown) => boolean } = {
  text: isText,
  calls: (value) =>
    Array.isArray(value) &&
    value.every((c) => isFields(c) && isText(c["id"]) && isText(c["tool"]) && isJson(c["takes"])),
  stopped: (value) => isText(value) && ["finished", "calls", "length", "refused"].includes(value),
  model: orNull(isText),
  input: orNull(isCount),
  output: orNull(isCount),
  ms: orNull(isCount),
};
const RUN: { readonly [name in Exclude<keyof Run, "replies">]: (value: unknown) => boolean } = {
  item: isText,
  time: isCount,
  cut: (value) => value === null || value === "unreached" || value === "too_long",
};

function firstOff(value: unknown, tests: { readonly [name: string]: (value: unknown) => boolean }): string | null {
  if (!isFields(value)) return "";
  for (const [name, fits] of Object.entries(tests))
    if (!Object.hasOwn(value, name) || !fits(value[name])) return `.${name}`;
  return null;
}

export function readRuns(
  value: unknown,
):
  | { readonly ok: true; readonly runs: readonly Run[] }
  | { readonly ok: false; readonly code: RunsMalformed; readonly at: string } {
  const off = (at: string) => ({ ok: false, code: "runs_malformed", at }) as const;
  if (!Array.isArray(value)) return off("");
  for (const [n, run] of value.entries()) {
    const wrong = firstOff(run, RUN);
    if (wrong !== null) return off(`[${n}]${wrong}`);
    const { replies } = run as Fields;
    if (!Array.isArray(replies)) return off(`[${n}].replies`);
    for (const [r, reply] of replies.entries()) {
      const bad = firstOff(reply, REPLY);
      if (bad !== null) return off(`[${n}].replies[${r}]${bad}`);
    }
  }
  return { ok: true, runs: value as readonly Run[] };
}
