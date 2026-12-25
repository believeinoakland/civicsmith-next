// The format's tokens and bounds, and the one door by which a text from outside comes in: bounded before anything of it
// is built, and parsed once.

import { methodVersion } from "@civicsmith/found-calc";
import { GRADING_VERSIONS } from "@civicsmith/slice-basis";
import { DATA_NESTING } from "@civicsmith/slice-case-facts";
import type { CaseFormat, ChecksVersion } from "../contract.ts";
import { isRow } from "./shape.ts";

export const CASE_FORMAT: CaseFormat = "civicsmith-case/1";
const CASE_FORMATS: readonly CaseFormat[] = [CASE_FORMAT];

// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
export const CHECKS_VERSION: ChecksVersion = "civicsmith-checks/1";

// A Worker has 128 MB for the text, what is parsed from it and the text written again to compare, and a text with one
// letter outside Latin-1 takes two bytes a character. Eight megabytes of case, its facts held twice, leaves room for
// all three; a manifest of twenty thousand files is within it.
export const CASE_LIMITS = Object.freeze({
  documentBytes: 8 * 1024 * 1024,
  manifestFiles: 20_000,
  nesting: DATA_NESTING,
});

/** The format a name given in a text is, or `null` for one this package does not read. */
export const formatOf = (name: unknown): CaseFormat | null => CASE_FORMATS.find((one) => one === name) ?? null;

/** Whether a text is longer in UTF-8 than the bound, without making its bytes. */
function pastBytes(text: string, bound: number): boolean {
  if (text.length > bound) return true;
  if (text.length * 3 <= bound) return false;
  let bytes = 0;
  for (let i = 0; i < text.length; i++) {
    const unit = text.charCodeAt(i);
    // Half of a surrogate pair is two of its four bytes.
    bytes += unit < 0x80 ? 1 : unit < 0x800 || (unit >= 0xd800 && unit <= 0xdfff) ? 2 : 3;
  }
  return bytes > bound;
}

/** Whether JSON nests deeper than the bound, read from its brackets before anything is built. */
export function pastNesting(json: string, bound: number): boolean {
  let depth = 0;
  for (let i = 0; i < json.length; i++) {
    const unit = json.charCodeAt(i);
    if (unit === 0x22) {
      for (i++; i < json.length && json.charCodeAt(i) !== 0x22; i++) if (json.charCodeAt(i) === 0x5c) i++;
    } else if (unit === 0x7b || unit === 0x5b) {
      if (++depth > bound) return true;
    } else if (unit === 0x7d || unit === 0x5d) depth--;
  }
  return false;
}

export type Bound = "documentBytes" | "nesting" | "manifestFiles";

/** The bound a text is past, or `null`. `json` is the part of the text that is JSON. */
export const pastBound = (text: string, json: string): Bound | null =>
  pastBytes(text, CASE_LIMITS.documentBytes)
    ? "documentBytes"
    : pastNesting(json, CASE_LIMITS.nesting)
      ? "nesting"
      : null;

/** JSON read from outside, or `undefined` where it is none. */
export function parseJson(json: string): unknown {
  try {
    return JSON.parse(json);
  } catch {
    return undefined;
  }
}

const VERSION = /^[a-z0-9.-]{1,64}\/[0-9]{1,9}$/;

/** The first version a case's facts name that is not held here, and the path of the field that names it, or `null`. What
 *  is of no version's form is left to the shape of the facts. */
// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
export function versionNotHeld(facts: unknown): { readonly at: string; readonly version: string } | null {
  if (!isRow(facts)) return null;
  const method = isRow(facts["method"]) ? facts["method"] : {};
  const calculations = Array.isArray(facts["calculations"]) ? (facts["calculations"] as readonly unknown[]) : [];
  const named: readonly (readonly [string, unknown, readonly string[]])[] = [
    ["method.grading", method["grading"], GRADING_VERSIONS],
    ["method.checks", method["checks"], [CHECKS_VERSION]],
    ...calculations.map(
      (one, place) => [`calculations[${place}].method`, isRow(one) ? one["method"] : null, [methodVersion]] as const,
    ),
  ];
  for (const [at, version, held] of named)
    if (typeof version === "string" && VERSION.test(version) && !held.includes(version)) return { at, version };
  return null;
}
