// What a refusal tells beyond its code, in `facts` as `kernel/ops` passes it on, so whoever reads it learns what is
// wrong. Each code states whose it is, since another package's op may pass the refusal on.
import type { Refused } from "@civicsmith/kernel-grammar";
import type { OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import { type PackageName, parsePackageName } from "@civicsmith/kernel-store";
import type { RefusedPart } from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { must, refuse } from "./outcome.ts";

const owner = (name: string): PackageName => must(parsePackageName(name), `the package name ${name}`);
/** Whose codes a refusal passes on: what reads formats, what reads dates, what draws, and what reads a capture for use. */
export const CODES_OF = {
  formats: owner("@civicsmith/found-formats"),
  civilTime: owner("@civicsmith/found-civil-time"),
  calc: owner("@civicsmith/found-calc"),
  captures: owner("@civicsmith/intake-file-safety"),
} as const;

/** What is wrong, by its own code here: a field, or a money role. */
const part = (name: "field" | "role", code: RefusedPart): RefusalFact => ({ name, code, owner: PACKAGE_NAME });

/** Refuses, naming what is wrong. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export const about = <C extends string>(code: C, field: RefusedPart): Refused<C, OffendingItems> =>
  refuse<C, OffendingItems>(code, { facts: [part("field", field)] });

/** Refuses a date, naming which it is, and, where civil time says it, what is wrong with it. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export const dateRefused = (
  field: "vintage" | "whole_period" | "source_date",
  reason: string | null = null,
): Refused<"date_malformed", OffendingItems> =>
  refuse<"date_malformed", OffendingItems>("date_malformed", {
    facts: [
      part("field", field),
      ...(reason === null ? [] : [{ name: "reason", code: reason, owner: CODES_OF.civilTime }]),
    ],
  });

/** Refuses one column of a schema, naming what of it is wrong and its place in the header, from 1. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export const aboutColumn = <C extends string>(code: C, field: RefusedPart, index: number): Refused<C, OffendingItems> =>
  refuse<C, OffendingItems>(code, { facts: [part("field", field), { name: "number", value: index + 1 }] });

/** Refuses a text; of one past its limit it tells the size and the limit, in characters, and never the text. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export function textRefused(
  field: "query" | "question" | "reason" | "seed" | "words",
  given: string,
  max: number,
): Refused<"text_malformed", OffendingItems> {
  const size = given.trim().length;
  return refuse<"text_malformed", OffendingItems>("text_malformed", {
    facts: [part("field", field), ...(size > max ? sized(size, max) : [])],
  });
}

const sized = (size: number, bound: number): readonly RefusalFact[] => [
  { name: "size", value: size },
  { name: "bound", value: bound },
];

/** Refuses what is over a bound, naming its size, where it is known, and the bound. */
// canon:h1yv81 — A table over its size bound is refused, naming its size and the bound
export const over = <C extends string>(code: C, size: number | null, bound: number): Refused<C, OffendingItems> =>
  refuse<C, OffendingItems>(code, {
    facts: size === null ? [{ name: "bound", value: bound }] : sized(size, bound),
  });

/** Refuses with the code of what refused beneath. */
export const passedOn = <C extends string>(code: C, reason: string, of: PackageName): Refused<C, OffendingItems> =>
  refuse<C, OffendingItems>(code, { facts: [{ name: "reason", code: reason, owner: of }] });

/** Refuses a money role: one this package knows by its code, and any other word as it was given. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export const roleRefused = (role: string, known: boolean): Refused<"binding_roles_refused", OffendingItems> =>
  refuse<"binding_roles_refused", OffendingItems>("binding_roles_refused", {
    facts: [known ? { name: "role", code: role, owner: PACKAGE_NAME } : { name: "role", value: role }],
  });
