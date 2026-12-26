// What the contract's types must refuse. The compiler is the test: a line below that stops to compile fails the
// type-check.

import type { Op } from "@civicsmith/kernel-ops";
import type { addFile, putPiece } from "../contract.ts";

type Refused<O> = O extends Op<infer _In, infer _Out, infer Code, infer _Kind> ? Code : never;
type Yes<T extends true> = T;
type Takes<T, V> = [V] extends [T] ? true : false;

export type Refusals = [
  // canon:xh1y8s — Every contract item has a doc comment with its promise; its refusal codes are listed once, in its type
  Yes<Takes<Refused<typeof addFile>, "capability_missing">>,
  Yes<Takes<Refused<typeof putPiece>, "capability_missing">>,
];
