// Declaring credentials' ops: the handle each contract item binds, the weights its acts carry, and their provision.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallContext,
  type CallerClass,
  declareOp,
  type Handler,
  type LookNature,
  type ModelUse,
  type Nature,
  type Op,
  type OpSpec,
  type PackageOps,
  type ProposeNature,
  provideOp,
  type Weight,
} from "@civicsmith/kernel-ops";
import { PACKAGE_NAME } from "./tables.ts";

type Spec<A, C extends string> = {
  readonly name: string;
  readonly classes: readonly CallerClass[];
  readonly parse: (input: unknown) => Outcome<A, C>;
  readonly model?: ModelUse;
};

/** Declares an op through `declareOp`; a declaration a fence refuses is a defect in this package and throws at load. */
function declared<A, T extends JsonValue, C extends string, N extends Nature>(
  spec: OpSpec<A, C, N, "one">,
): Op<A, T, C, N> {
  const op = declareOp<A, "one", T, C, N>(spec);
  if (!op.ok) throw new TypeError(`credentials: the op ${spec.name} breaks a fence (${op.code})`);
  return op.value;
}

/** What every one of credentials' declarations states alike: its owner, and that it acts on no object of a kind, with
 *  no dry run. */
const common = <A, C extends string>(spec: Spec<A, C>) => ({
  owner: PACKAGE_NAME,
  name: spec.name,
  classes: spec.classes,
  applies: "one" as const,
  target: null,
  dryRun: false,
  parse: spec.parse,
  model: spec.model,
});

export const authoredOp = <A, T extends JsonValue, C extends string>(
  spec: Spec<A, C> & Pick<OpSpec<A, C, AuthoredNature, "one">, "weight" | "asksPassword">,
): Op<A, T, C, AuthoredNature> =>
  declared<A, T, C, AuthoredNature>({
    ...common(spec),
    nature: "authored",
    weight: spec.weight,
    ...(spec.asksPassword !== undefined && { asksPassword: spec.asksPassword }),
  });

export const lookOp = <A, T extends JsonValue, C extends string>(spec: Spec<A, C>): Op<A, T, C, LookNature> =>
  declared<A, T, C, LookNature>({ ...common(spec), nature: "look" });

export const proposeOp = <A, T extends JsonValue, C extends string>(spec: Spec<A, C>): Op<A, T, C, ProposeNature> =>
  declared<A, T, C, ProposeNature>({ ...common(spec), nature: "propose" });

/** The act changes who can act: a key, an AI credential, or another member's way back in. */
export const WHO_MAY_ACT: Weight = { rung: null, ground: "who_may_act", neverUndone: false, effectOutside: false };
/** The act changes only the caller's own way in: a session, a password, recovery codes. */
export const OWN_SETTINGS: Weight = { rung: null, ground: "own_settings", neverUndone: false, effectOutside: false };

/** A provision `provideOp` refused. */
export type Unprovided = Exclude<ReturnType<typeof provideOp>, { readonly ok: true }>;

/** Provides one op: its handler runs the op's own parser on the arguments first, as the door does, so a package's call
 *  is held to the same checks as a request from outside. Returns the refusal, or `null`. */
export function provide<A, T extends JsonValue, C extends string, N extends Nature>(
  pkg: PackageOps,
  op: Op<A, T, C, N>,
  parse: (input: unknown) => Outcome<A, C>,
  body: (ctx: CallContext, args: A) => Outcome<T, C> | Promise<Outcome<T, C>>,
): Unprovided | null {
  const handler: Handler<A, T, C> = async (ctx, args) => {
    const parsed = parse(args);
    if (!parsed.ok) return parsed;
    return body(ctx, parsed.value);
  };
  const provided = provideOp(pkg, op, handler, null, null);
  return provided.ok ? null : provided;
}
