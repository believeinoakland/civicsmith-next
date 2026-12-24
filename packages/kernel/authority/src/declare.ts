// Declaring authority's ops: the handle each contract item binds, and the weights its acts carry.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type Handler,
  type LookNature,
  type ModelUse,
  type Nature,
  type Op,
  type OpSpec,
  type PackageOps,
  provideOp,
  type StandingCheck,
  type Weight,
} from "@civicsmith/kernel-ops";
import { PACKAGE_NAME } from "./tables.ts";

type Spec<A, C extends string> = {
  readonly name: string;
  readonly classes: readonly CallerClass[];
  readonly target?: "project";
  readonly parse: (input: unknown) => Outcome<A, C>;
  readonly model?: ModelUse;
};

/** Declares an op through `declareOp`; a declaration a fence refuses is a defect in this package and throws at load. */
function declared<A, T extends JsonValue, C extends string, N extends Nature>(
  spec: OpSpec<A, C, N, "one">,
): Op<A, T, C, N> {
  const op = declareOp<A, "one", T, C, N>(spec);
  if (!op.ok) throw new TypeError(`authority: the op ${spec.name} breaks a fence (${op.code})`);
  return op.value;
}

/** What every one of authority's declarations states alike: its owner, and that it acts on one object with no dry
 *  run. */
const common = <A, C extends string>(spec: Spec<A, C>) => ({
  owner: PACKAGE_NAME,
  name: spec.name,
  classes: spec.classes,
  applies: "one" as const,
  target: spec.target ?? null,
  dryRun: false,
  parse: spec.parse,
  model: spec.model,
});

/** Declares one of authority's authored ops, with its weight and whether it asks for the member's password. */
export const authoredOp = <A, T extends JsonValue, C extends string>(
  spec: Spec<A, C> & Pick<OpSpec<A, C, AuthoredNature, "one">, "weight" | "asksPassword">,
): Op<A, T, C, AuthoredNature> =>
  declared<A, T, C, AuthoredNature>({
    ...common(spec),
    nature: "authored",
    weight: spec.weight,
    ...(spec.asksPassword !== undefined && { asksPassword: spec.asksPassword }),
  });

/** Declares one of authority's looks. */
export const lookOp = <A, T extends JsonValue, C extends string>(spec: Spec<A, C>): Op<A, T, C, LookNature> =>
  declared<A, T, C, LookNature>({ ...common(spec), nature: "look" });

/** The act changes who can write or see: a member, an administrator, a participant or an owner. */
export const WHO_MAY_ACT: Weight = { rung: null, ground: "who_may_act", neverUndone: false, effectOutside: false };
/** The act changes only the caller's own settings. */
export const OWN_SETTINGS: Weight = { rung: null, ground: "own_settings", neverUndone: false, effectOutside: false };
/** The act records what was observed. */
export const OBSERVATION: Weight = { rung: null, ground: "observation", neverUndone: false, effectOutside: false };
/** Another act of authority's, or the same one again, takes the result back. */
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
// canon:2044b9 — A rung is read off what the system enforces, and the system assigns and publishes it
export const REVERSIBLE: Weight = { rung: "reversible", neverUndone: false, effectOutside: false };
/** The act has no way back within the record, though it destroys nothing. */
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
export const TERMINAL: Weight = { rung: "terminal", neverUndone: false, effectOutside: false };
/** The act destroys something for good. */
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
export const FOR_GOOD: Weight = { rung: "terminal", neverUndone: true, effectOutside: false };
/** An act whose rung is not yet assigned, which is treated as reasoned; each takes a reason. */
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
