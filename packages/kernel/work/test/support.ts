// Helpers shared by the tests: unwrapping outcomes, an ops kernel that admits the callers a route is handed, the
// receiving ops asking packages declare, and routes that record what they take.
import assert from "node:assert/strict";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  admitCaller,
  type CallContext,
  type CallerClass,
  createOps,
  declareOp,
  type ForeignCode,
  type Op,
  type OpDescription,
  type ResolvedCaller,
  registerAssistantGate,
  registerClassResolver,
  registerSightProducer,
  shapes,
} from "@civicsmith/kernel-ops";
import {
  createWork,
  declareWorkKind,
  type HandOver,
  type ProposalHeld,
  type Proposed,
  parseProposed,
  type Route,
  type WorkKernel,
  type WorkKind,
  type WorkRequest,
} from "../contract.ts";

export function value<T, C extends string, D extends object>(outcome: Outcome<T, C, D>): T {
  if (!outcome.ok) assert.fail(`refused with ${outcome.code}`);
  return outcome.value;
}

export function refusedWith<T, C extends string, D extends object>(
  outcome: Outcome<T, C, D>,
  code: C,
  label?: string,
): void {
  assert.deepEqual(outcome.ok ? { ok: true } : { ok: false, code: outcome.code }, { ok: false, code }, label);
}

export type Owner = OpDescription["owner"];
export const pkg = (name: string): Owner => `@civicsmith/${name}` as Owner;

// ---- callers ----

const CLASSES: readonly CallerClass[] = ["interface", "assistant", "stranger", "scheduler", "operator"];

/** A context of each class, and a member's who is away, admitted by an ops kernel whose resolver reads the class from
 *  what is presented. */
export async function contexts(): Promise<Readonly<Record<CallerClass | "away", CallContext>>> {
  const ops = createOps<never, never>({ now: () => Date.UTC(2026, 11, 21) });
  value(
    registerClassResolver(ops, async (presented) => {
      const resolved = {
        caller: String(presented) as ResolvedCaller["caller"],
        class: (presented === "away" ? "interface" : presented) as CallerClass,
        actsFor: null,
        session: null,
        away: presented === "away",
      };
      return { ok: true, value: resolved };
    }),
  );
  value(registerAssistantGate(ops, () => ({ ok: true, value: true })));
  value(registerSightProducer(ops, () => ({ ok: true, value: { projects: [], skeleton: [], administers: false } })));
  const made: Partial<Record<CallerClass | "away", CallContext>> = {};
  for (const callerClass of [...CLASSES, "away"] as const)
    made[callerClass] = value(await admitCaller(ops, callerClass));
  return made as Record<CallerClass | "away", CallContext>;
}

// ---- kinds ----

/** What the test kinds propose: a candidate's text. */
export type Candidate = { readonly text: string };
/** What the test kinds ask: a question. */
export type Question = { readonly question: string };

/** What the test receivers tell a model. */
export const RECEIVES = { purpose: "Propose a candidate.", args: shapes.record("The proposal.", {}) };

/** Declares a receiving op of the owner's: one that proposes, admitting the member's and the assistant's classes. */
export function receiver(
  owner: Owner,
  name: string,
): Op<Proposed<Candidate>, JsonValue & ProposalHeld, string, "propose"> {
  return value(
    declareOp<Proposed<Candidate>, "one", JsonValue & ProposalHeld, string, "propose">({
      owner,
      name,
      nature: "propose",
      classes: ["interface", "assistant"],
      applies: "one",
      target: null,
      dryRun: false,
      parse: parseProposed,
      model: RECEIVES,
    }),
  );
}

/** Declares a kind of the owner's, received by an op named after it. */
export function kindOf(owner: Owner, name: string, vouches = false): WorkKind<Question, Candidate> {
  return value(declareWorkKind<Question, Candidate>(name, receiver(owner, `${name}_receive`), vouches));
}

// ---- randomness ----

/** Randomness that fills each byte with the next number of a counter, so ids follow one another predictably. */
export function countingRandomness() {
  let next = 0;
  return {
    fill(bytes: Uint8Array) {
      for (let i = 0; i < bytes.length; i++) bytes[i] = next++ % 256;
    },
  };
}

/** A work kernel with counting randomness. */
export const kernel = (): WorkKernel => createWork(countingRandomness());

// ---- routes ----

/** What a test route was given, call by call. */
export type Taken = { readonly ctx: CallContext; readonly request: WorkRequest };

/** A member's route that keeps what it takes, or refuses with the code given, and every hand-over it was given. */
export function memberRoute(refusal: string | null = null) {
  const taken: Taken[] = [];
  const handOvers: HandOver[] = [];
  const route: Route = {
    route: "member",
    registered: (handOver) => void handOvers.push(handOver),
    take: async (ctx, request) => {
      taken.push({ ctx, request });
      return refusal === null ? { ok: true, value: true } : { ok: false, code: refusal as ForeignCode };
    },
  };
  return { route, taken, handOvers };
}

/** An assistant's route that keeps what it takes while enabled, and refuses with its own code while disabled. */
export function assistantRoute(enabled = true) {
  const taken: Taken[] = [];
  const route: Route = {
    route: "assistant",
    take: async (ctx, request) => {
      if (!enabled) return { ok: false, code: "assistant_disabled" as ForeignCode };
      taken.push({ ctx, request });
      return { ok: true, value: true };
    },
  };
  return { route, taken };
}
