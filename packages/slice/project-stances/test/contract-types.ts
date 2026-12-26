// What the contract's types must refuse, and the shape of each slot this package fills. The compiler is the test: a line
// below that starts to compile fails the type-check, and so does one that must compile and stops to.

import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { Op } from "@civicsmith/kernel-ops";
import type { registerWorkProducts } from "@civicsmith/slice-bias";
import type { registerProjects } from "@civicsmith/slice-import-lens";
import type { Drawing } from "@civicsmith/slice-inquiry";
import type { chainOf } from "@civicsmith/slice-question-reading";
import type {
  ActId,
  FalsifierKept,
  findingsUnderLens,
  importReader,
  StanceListed,
  setStance,
  stancesTaken,
  thinkingOf,
  Written,
} from "../contract.ts";

type Asked<O> = O extends Op<infer In, infer _Out, infer _Code, infer _Kind> ? In : never;
type Refused<O> = O extends Op<infer _In, infer _Out, infer Code, infer _Kind> ? Code : never;
type Yes<T extends true> = T;
type No<T extends false> = T;
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
type Takes<T, V> = [V] extends [T] ? true : false;
type Slot<F, At extends number> = F extends (...args: infer A) => unknown ? A[At] : never;

/** Each reader fits the slot it is for, as the composition root will pass it. */
export type Slots = [
  Yes<Takes<Slot<typeof registerProjects, 1>, ReturnType<typeof importReader>>>,
  Yes<Takes<Slot<typeof registerWorkProducts, 2>, ReturnType<typeof findingsUnderLens>>>,
];

/** What a stance gives is what inquiry is told of it, and what a chain is read by. */
type Taken = Extract<ReturnType<typeof stancesTaken>, { readonly ok: true }>;
export type Feeds = [
  Yes<Takes<NonNullable<Drawing["stands"]>, NonNullable<StanceListed["stands"]>>>,
  Yes<Takes<Slot<typeof chainOf, 2>["stands"], Taken["value"]>>,
];

/** Every op of the contract, with what each is given and refuses, so that an op added later is held to it too. */
type Contract = typeof import("../contract.ts");
type Named = keyof Contract;
type Given<K extends string> = {
  [N in OpsGiven<K>]: Asked<Contract[N]> extends Readonly<Record<K, infer V>> ? V : never;
}[OpsGiven<K>];
type OpsGiven<K extends string> = {
  [N in Named]: [Asked<Contract[N]>] extends [never] ? never : K extends keyof Asked<Contract[N]> ? N : never;
}[Named];
type OpsRefusing<Code extends string> = { [N in Named]: Code extends Refused<Contract[N]> ? N : never }[Named];

export type Acts = [
  // canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
  Yes<Same<Given<"reason">, string>>,
  // canon:343836 — A write over a stale base is never silently applied
  Yes<
    Same<
      OpsGiven<"was">,
      "declareBar" | "setStance" | "standOn" | "conclude" | "withdrawConclusion" | "lookedAgain" | "applyInProject"
    >
  >,
  Yes<Same<OpsRefusing<"moved">, OpsGiven<"was"> | OpsGiven<"seen">>>,
  // A read gives the act each of them asks for, whatever was done last.
  Yes<Same<StanceListed["act"], ActId>>,
  No<Takes<Asked<typeof setStance>["to"], "concluded">>,
  // canon:7zybq2 — An owner of the project declares, changes or withdraws its bar, with a reason
  Yes<Same<OpsRefusing<"not_an_owner">, "declareBar">>,
];

// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export type Published = Yes<Same<Slot<typeof thinkingOf, 2>, readonly Sha256Hex[]>>;

export type Removed = [
  // canon:gwrwm8 — "No falsifier stated" is a first-class value that names who accepted the absence and when
  Yes<Takes<FalsifierKept, { readonly stated: null; readonly gone: "expunged" }>>,
  No<Takes<FalsifierKept, { readonly stated: null }>>,
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  No<Takes<Written, { readonly act: ActId; readonly drafted: null; readonly words: null; readonly gone: null }>>,
];
