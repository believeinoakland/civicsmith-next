// The format's tokens and bounds: a text from outside is held to them before anything of it is built.

import { methodVersions } from "@civicsmith/found-calc";
import { OUTCOME_METHODS } from "@civicsmith/found-rule-questions";
import { GRADING_VERSIONS } from "@civicsmith/slice-basis";
import { DATA_NESTING } from "@civicsmith/slice-case-facts";
import type { CaseFormat, ChecksVersion } from "../contract.ts";
import { pastNesting } from "./json.ts";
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

export const caseFormatOf = (name: unknown): CaseFormat | null => CASE_FORMATS.find((one) => one === name) ?? null;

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

export const pastCaseLimits = (text: string, json: string): "documentBytes" | "nesting" | null =>
  pastBytes(text, CASE_LIMITS.documentBytes)
    ? "documentBytes"
    : pastNesting(json, CASE_LIMITS.nesting)
      ? "nesting"
      : null;

const VERSION = /^[a-z0-9.-]{1,64}\/[0-9]{1,9}$/;

const rowsAt = (facts: Readonly<Record<string, unknown>>, name: string): readonly unknown[] =>
  Array.isArray(facts[name]) ? (facts[name] as readonly unknown[]) : [];

/** The method each rule's outcome names, with its path. */
const outcomeMethods = (facts: Readonly<Record<string, unknown>>): readonly (readonly [string, unknown])[] =>
  rowsAt(facts, "determinations").flatMap((one, item) =>
    (isRow(one) ? rowsAt(one, "rules") : []).flatMap((rule, place) =>
      isRow(rule) && isRow(rule["worked"])
        ? [[`determinations[${item}].rules[${place}].worked.method`, rule["worked"]["method"]] as const]
        : [],
    ),
  );

/** The first version a case's facts name that is not held here, and the path of the field that names it, or `null`. What
 *  is of no version's form is left to the shape of the facts. */
// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
export function versionNotHeld(facts: unknown): { readonly at: string; readonly version: string } | null {
  if (!isRow(facts)) return null;
  const method = isRow(facts["method"]) ? facts["method"] : {};
  const named: readonly (readonly [string, unknown, readonly string[]])[] = [
    ["method.grading", method["grading"], GRADING_VERSIONS],
    ["method.checks", method["checks"], [CHECKS_VERSION]],
    ...rowsAt(facts, "calculations").map(
      (one, place) => [`calculations[${place}].method`, isRow(one) ? one["method"] : null, methodVersions] as const,
    ),
    ...outcomeMethods(facts).map(([at, version]) => [at, version, OUTCOME_METHODS] as const),
  ];
  for (const [at, version, held] of named)
    if (typeof version === "string" && VERSION.test(version) && !held.includes(version)) return { at, version };
  return null;
}
