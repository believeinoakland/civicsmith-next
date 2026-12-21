// Declaring authority's ops: the handle each contract item binds, and the weights its acts carry.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type CallerClass,
  declareOp,
  type Handler,
  type Nature,
  type Op,
  type OpSpec,
  type PackageOps,
  provideOp,
  type StandingCheck,
  type Weight,
} from "@civicsmith/kernel-ops";
import { PACKAGE_NAME } from "./tables.ts";

type Spec<A, C extends string, N extends Nature> = {
  readonly name: string;
  readonly classes: readonly CallerClass[];
  readonly nature: N;
  readonly weight?: Weight;
  readonly target?: "project";
  readonly parse: (input: unknown) => Outcome<A, C>;
};

/** Declares one of authority's ops, acting on one object, with no dry run. A declaration a fence refuses is a defect
 *  in this package and throws at load. */
export function opOf<A, T extends JsonValue, C extends string, N extends Nature>(spec: Spec<A, C, N>): Op<A, T, C, N> {
  const declared = declareOp<A, "one", T, C, N>({
    owner: PACKAGE_NAME,
    name: spec.name,
    classes: spec.classes,
    nature: spec.nature,
    ...(spec.weight === undefined ? {} : { weight: spec.weight }),
    applies: "one",
    target: spec.target ?? null,
    dryRun: false,
    parse: spec.parse,
  } as unknown as OpSpec<A, C, N, "one">);
  if (!declared.ok) throw new TypeError(`authority: the op ${spec.name} breaks a fence (${declared.code})`);
  return declared.value;
}

/** The act changes who can write or see: a member, an administrator, a participant or an owner. */
export const WHO_MAY_ACT: Weight = { rung: null, ground: "who_may_act", neverUndone: false, effectOutside: false };
/** The act changes only the caller's own settings. */
export const OWN_SETTINGS: Weight = { rung: null, ground: "own_settings", neverUndone: false, effectOutside: false };
/** The act records what was observed. */
export const OBSERVATION: Weight = { rung: null, ground: "observation", neverUndone: false, effectOutside: false };
/** An act whose rung is not yet assigned, which is treated as reasoned. */
// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
export const REASONED: Weight = { rung: "reasoned", neverUndone: false, effectOutside: false };

/** A provision `provideOp` refused. */
export type Unprovided = Exclude<ReturnType<typeof provideOp>, { readonly ok: true }>;

/** Provides one op: its handler runs the op's own parser on the arguments first, as the door does, so a package's call
 *  is held to the same checks as a request from outside. Returns the refusal, or `null`. */
export function provide<A, T extends JsonValue, C extends string, N extends Nature, P extends C>(
  pkg: PackageOps,
  op: Op<A, T, C, N>,
  parse: (input: unknown) => Outcome<A, P>,
  body: (ctx: Parameters<Handler<A, T, C>>[0], args: A) => Outcome<T, C> | Promise<Outcome<T, C>>,
  standing: StandingCheck<C> | null = null,
): Unprovided | null {
  const handler: Handler<A, T, C> = async (ctx, args) => {
    const parsed = parse(args);
    if (!parsed.ok) return parsed;
    return body(ctx, parsed.value);
  };
  const provided = provideOp(pkg, op, handler, null, standing);
  return provided.ok ? null : provided;
}
