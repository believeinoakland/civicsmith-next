// What the contract's types must hold, against the packages whose values pass here or are given on from here. The
// compiler is the test: a line below that starts to compile fails the type-check, and so does one that must compile and
// stops to.

import type { Message } from "@civicsmith/found-ai-gate";
import type { Adapter, Held, instructionsFor, Next, Presents, StepName, StepOrder } from "../contract.ts";

type Yes<T extends true> = T;
type No<T extends false> = T;
type Takes<T, V> = [V] extends [T] ? true : false;
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;

export type Fences = [
  // canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
  Yes<Same<Presents["by"], "gateway" | "keyholder" | "program" | "federated" | "reference" | "built_in">>,
  No<Takes<Presents, { readonly by: "gateway"; readonly key: string }>>,
  // canon:8yk35n — Control flow is code; judgment is inside a step
  Yes<Same<Extract<Next, { readonly step: StepName }>["step"], StepName>>,
  Yes<Same<Parameters<typeof instructionsFor>[1], StepOrder["name"]>>,
  // canon:8nygg5 — The assistant never travels on a member's token
  Yes<Same<keyof Held, "run" | "segment" | "bearer">>,
];

/** The gate's own turns pass an adapter as they are, so that an AI is tested by the form members meet. */
type OurTurn = Extract<Parameters<Adapter["write"]>[0]["turns"][number], { readonly from: "us" }>;
export type Tested = Yes<Takes<OurTurn["messages"], readonly Message[]>>;
