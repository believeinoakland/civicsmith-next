// What the contract's types must refuse. The compiler is the test: a line below that stops to compile fails the
// type-check.

import type { AnswerGiven, Laid, Stated } from "../contract.ts";

type HasNone<T, K extends PropertyKey> = Extract<keyof T, K> extends never ? true : false;

/** Whoever lays a passage says no yes and no no, and an outcome names nobody who made it. */
export const nobodySaysWhichWay: readonly [
  HasNone<Laid, "reads" | "answer" | "outcome" | "yes" | "no">,
  HasNone<AnswerGiven, "reads" | "answer" | "outcome" | "yes" | "no">,
  HasNone<Stated, "by" | "member" | "author">,
] = [true, true, true];
