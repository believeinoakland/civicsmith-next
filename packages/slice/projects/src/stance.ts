// A project's relationship with one question, folded from the acts on it. Pure.
import type * as C from "../contract.ts";
import { type Act, isAct, type StanceDid } from "./acts.ts";

export type StanceAct<N extends StanceDid["did"]> = Act<Extract<StanceDid, { readonly did: N }>>;

export type Stance = {
  readonly question: C.StanceListed["question"];
  readonly state: C.StanceState;
  readonly last: Act;
  readonly drawn: StanceAct<"drawn_on">;
  /** The version stood on, with the act by which it came to be. */
  readonly stands: {
    readonly version: string;
    readonly digest: NonNullable<StanceAct<"stood_on">["digest"]>;
    readonly by: StanceAct<"stood_on"> | StanceAct<"concluded">;
  } | null;
  readonly conclusion: StanceAct<"concluded"> | null;
  readonly aside: StanceAct<"set"> | null;
  readonly applied: readonly StanceAct<"applied">[];
  /** What was looked at since it last moved, by the name of each cause. */
  readonly closed: ReadonlySet<string>;
};

// canon:sbm7k6 — A project's record of conclusions and withdrawals is append-only, and the latest entry is its stance
export function foldStance(acts: readonly Act[]): Stance {
  const drawn = acts[0];
  if (drawn === undefined || !isAct(drawn, "drawn_on"))
    throw new TypeError("projects: a stance does not begin by drawing on its question");
  let state: C.StanceState = "open";
  let stands = null as Stance["stands"];
  let conclusion: Stance["conclusion"] = null;
  let aside: Stance["aside"] = null;
  let closed: readonly string[] = [];
  let applied = new Map<string, StanceAct<"applied">>();
  let last: Act = drawn;
  let since: StanceAct<"drawn_on"> = drawn;
  for (const act of acts) {
    if (isAct(act, "drawn_on")) {
      since = act;
      state = "open";
      aside = null;
    } else if (isAct(act, "set")) {
      state = act.to;
      aside = act.to === "open" ? null : act;
    } else if (isAct(act, "stood_on")) {
      stands =
        act.version === null || act.digest === null ? null : { version: act.version, digest: act.digest, by: act };
      closed = [];
    } else if (isAct(act, "concluded")) {
      // What was applied to a claim was applied to the one then adopted; a leg is the same in whatever account has it.
      applied = new Map([...applied].filter(([, one]) => one.leg !== null));
      stands = {
        version: act.version,
        digest: act.digest,
        by: stands?.version === act.version && stands.digest === act.digest ? stands.by : act,
      };
      state = "concluded";
      conclusion = act;
      closed = act.closes;
    } else if (isAct(act, "looked_again")) closed = act.closes;
    else if (act.did === "withdrawn") {
      state = "open";
      conclusion = null;
      applied = new Map([...applied].filter(([, one]) => one.leg !== null));
    } else if (isAct(act, "applied")) {
      const key = `${act.leg ?? ""} ${act.statement.set}:${act.statement.statement}`;
      if (act.effect === null) applied.delete(key);
      else applied.set(key, act);
    }
    last = act;
  }
  return {
    question: drawn.question,
    state,
    last,
    drawn: since,
    stands,
    conclusion,
    aside,
    applied: [...applied.values()],
    closed: new Set(closed),
  };
}
export const stanceState = (acts: readonly Act[]): C.StanceState => foldStance(acts).state;
