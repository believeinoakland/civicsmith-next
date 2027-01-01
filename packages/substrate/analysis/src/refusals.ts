// What a refusal tells beyond its code, in `facts` as `kernel/ops` passes it on, so whoever reads it learns what is
// wrong. Each code states whose it is, since another package's op may pass the refusal on.
import type { RecipeFault, UnitAndCurrency } from "@civicsmith/found-calc";
import type { Refused } from "@civicsmith/kernel-grammar";
import type { OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import { type PackageName, parsePackageName } from "@civicsmith/kernel-store";
import type { FigureInText } from "@civicsmith/substrate-money";
import type { FigureLeftOutWhy, RefusedPart } from "../contract.ts";
import { must, refuse } from "./outcome.ts";
import { PROSE_MAX } from "./shapes.ts";

const owner = (name: string): PackageName => must(parsePackageName(name), `the package name ${name}`);
const OWN = owner("@civicsmith/substrate-analysis");
/** Whose codes a refusal passes on: what reads and writes formats, what evaluates, what reads a capture for use, and
 *  what answers for a norm. */
export const CODES_OF = {
  formats: owner("@civicsmith/found-formats"),
  calc: owner("@civicsmith/found-calc"),
  captures: owner("@civicsmith/intake-file-safety"),
  norms: owner("@civicsmith/substrate-norms"),
} as const;

/** What is wrong, by its own code here. */
export const part = (
  name: "field" | "result" | "reason" | "why" | "not_in_text" | "not_in_text_beneath",
  code: RefusedPart | FigureLeftOutWhy | keyof FigureInText,
): RefusalFact => ({
  name,
  code,
  owner: OWN,
});

/** Refuses, naming what is wrong. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export const about = <C extends string>(
  code: C,
  name: "field" | "result" | "reason",
  what: RefusedPart,
): Refused<C, OffendingItems> => refuse<C, OffendingItems>(code, { facts: [part(name, what)] });

/** Refuses a text; of one past its limit it tells the size and the limit, in characters, and never the text. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export function textRefused(field: RefusedPart, given: unknown): Refused<"text_malformed", OffendingItems> {
  const size = typeof given === "string" ? given.trim().length : 0;
  return refuse<"text_malformed", OffendingItems>("text_malformed", {
    facts: [part("field", field), ...(size > PROSE_MAX ? sized(size, PROSE_MAX) : [])],
  });
}

/** How large what was given is, where that is known, and the most it may be. */
export const sized = (size: number | null, bound: number): readonly RefusalFact[] => [
  ...(size === null ? [] : [{ name: "size", value: size }]),
  { name: "bound", value: bound },
];

/** Refuses what is over a bound, naming its size, where it is known, and the bound. */
export const over = <C extends string>(code: C, size: number | null, bound: number): Refused<C, OffendingItems> =>
  refuse<C, OffendingItems>(code, { facts: sized(size, bound) });

/** The code of what refused beneath, as the reason. */
export const reasonOf = (code: string, of: PackageName): RefusalFact => ({ name: "reason", code, owner: of });

/** Refuses with the code of what refused beneath. */
export const passedOn = <C extends string>(code: C, reason: string, of: PackageName): Refused<C, OffendingItems> =>
  refuse<C, OffendingItems>(code, { facts: [reasonOf(reason, of)] });

/** Which input is meant, by its name in the recipe. */
export const inputNamed = (name: string): RefusalFact => ({ name: "input", value: name });

/** The step of a recipe, by its name, or by its place where it has none; nothing for the recipe itself. */
export const stepNamed = (step: string | number | null): readonly RefusalFact[] =>
  step === null ? [] : [{ name: "step", value: step }];

/** A recipe's faults: each its code, its step and which part of the step, in the order found. */
// canon:0fw818 — The grammar is closed, and any other step is refused by name
export const faultsOf = (faults: readonly RecipeFault[]): readonly RefusalFact[] =>
  faults.flatMap(({ code, step, field }) => [
    reasonOf(code, CODES_OF.calc),
    ...stepNamed(step),
    ...(field === null ? [] : [{ name: "step_part", value: field }]),
  ]);

/** The unit and currency of each of two operands that differ, `null` for one with neither. */
// canon:cmyks7 — Operands of different currencies, or of different units where the step needs one, are refused, naming both
export const operandsOf = (operands: readonly UnitAndCurrency[]): readonly RefusalFact[] =>
  operands.map(({ currency, unit }) => ({
    name: "operand",
    value: [currency, unit].filter((one) => one !== undefined).join(" ") || null,
  }));
