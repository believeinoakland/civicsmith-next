// Providing an op's handler, admission, dispatch, and what is published to a caller: the ops its class may take, and
// for an object what each act would refuse.
import { type Id, instantAt, type JsonValue, type Outcome, type Refused } from "@civicsmith/kernel-grammar";
import type { PackageName } from "@civicsmith/kernel-store";
import type {
  ActNeeds,
  AdmissionCode,
  Answer,
  Applies,
  AssistantGateRefused,
  AssistantGateUnready,
  CallContext,
  DryRun,
  DryRunAbsent,
  DryRunMismatch,
  ForeignCode,
  Handler,
  ItemOutcome,
  Nature,
  NotADependency,
  OffendingItems,
  Op,
  OpDescription,
  OpNameTaken,
  OpNotOwned,
  Ops,
  OutsideBound,
  PackageOps,
  RefusalFact,
  RefusedClass,
  RefusedWhy,
  StandingCheck,
  StandingCheckMismatch,
  Target,
  WouldRefuse,
} from "../contract.ts";
import { DeclaredOp, WORDS } from "./declare.ts";
import { Hold, Kernel, type Provided } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";

type ProvideRefusal = OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch;

export function provideOp<A, T extends JsonValue, C extends string, N extends Nature>(
  pkg: PackageOps,
  op: Op<A, T, C, N>,
  handler: Handler<A, T, C>,
  dryRun: DryRun<A, C> | null,
  standing: StandingCheck<C> | null,
): Outcome<true, ProvideRefusal, { readonly heldBy?: PackageName }> {
  const hold = Hold.of(pkg);
  hold.kernel.assertOpen();
  const declared = DeclaredOp.of(op);
  const { name, owner, target } = declared.description;
  if (owner !== hold.name) return refuse("op_not_owned");
  const held = hold.kernel.provided.get(name);
  if (held !== undefined) return refuse("op_name_taken", { heldBy: held.op.description.owner });
  if ((dryRun !== null) !== declared.description.dryRun) return refuse("dry_run_mismatch");
  if ((standing !== null) !== (target !== null)) return refuse("standing_check_mismatch");
  hold.kernel.provided.set(
    name,
    Object.freeze({
      op: declared,
      handler: handler as unknown as Provided["handler"],
      dryRun: dryRun as unknown as Provided["dryRun"],
      standing,
    }),
  );
  return accept(true);
}

/** Admits a context to an op as described: never a member away, then the assistant's fence, the attested act's fence,
 *  the op's class list, then the assistant's gate unless the call was `judged` by it already. `null` when admitted. The
 *  class is asked of how the caller arrived, never of a list of classes to refuse, so a class added later meets the
 *  fences too. */
export function admitClass(
  kernel: Kernel,
  ctx: CallContext,
  op: OpDescription,
  judged = false,
): Refused<AdmissionCode, RefusedClass> | null {
  const refusedClass = ctx.class;
  // canon:xrdpye — A member's standing question that runs without a member's act only reads
  // canon:ync1qf — No bearer token in a member's name reaches the ops; a member acts through their own signed-in session
  if (ctx.away) return refuse("session_required", { refusedClass });
  // canon:1jm62j — The assistant never accepts; every write it makes is a proposal
  if (refusedClass === "assistant" && op.nature === "authored") return refuse("assistant_fenced", { refusedClass });
  // canon:9exrp4 — An attested act is delivered only by a person's own signed-in session
  // canon:xtkpkf — The operator's bearer token reaches the ops as the operator's class
  if (op.weight?.rung === "attested" && (refusedClass !== "interface" || ctx.session === null))
    return refuse("session_required", { refusedClass });
  // canon:r615w4 — An op declares which classes of caller may call it; the assistant's class reaches only ops that look or propose
  // canon:ecaq42 — No operator bearer token delivers an authored act
  if (!op.classes.includes(refusedClass)) return refuse("class_refused", { refusedClass });
  return refusedClass === "assistant" && !judged ? askGate(kernel, ctx, op) : null;
}

// Asks the assistant's gate of one op; with none registered the class is refused.
// canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
function askGate(
  kernel: Kernel,
  ctx: CallContext,
  op: OpDescription,
): Refused<AssistantGateUnready | AssistantGateRefused, RefusedClass> | null {
  const refusedClass = ctx.class;
  if (kernel.gate === null) return refuse("assistant_gate_unready", { refusedClass });
  const judged = kernel.gate(ctx, op);
  return judged.ok ? null : refuse("assistant_gate_refused", { refusedClass, gateCode: judged.code as ForeignCode });
}

/** The op's registration, when this very handle was provided; `null` when it was not. */
export function providedFor(kernel: Kernel, op: DeclaredOp): Provided | null {
  const provided = kernel.provided.get(op.description.name);
  return provided !== undefined && provided.op === op ? provided : null;
}

// What an outside bound is told by, copied field by field.
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
const boundOf = ({ code, field, value, figure }: OutsideBound): OutsideBound =>
  Object.freeze({
    code,
    ...(field === undefined ? {} : { field }),
    ...(value === undefined ? {} : { value }),
    ...(figure === undefined ? {} : { figure }),
  });

export const REFUSAL_FACTS = Object.freeze({ most: 20, nameChars: 40, textChars: 200 });

// How long a value of a refusal's fact is turns on what was given, not on the op, so a long one is cut and not a defect.
// The cut never leaves half of a character that takes two units.
const cut = (text: string): string =>
  text.length <= REFUSAL_FACTS.textChars
    ? text
    : `${text.slice(0, REFUSAL_FACTS.textChars - 1).replace(/[\uD800-\uDBFF]$/, "")}\u2026`;

// One fact copied to the contract's shape, without anything else it carries.
function factOf(fact: RefusalFact): RefusalFact {
  const { name } = fact;
  if (typeof name !== "string" || name.length > REFUSAL_FACTS.nameChars || !WORDS.test(name))
    throw new TypeError("ops: a refusal's fact is named by lower-case words");
  if ("code" in fact) {
    const { code } = fact;
    if (typeof code !== "string" || code.trim() === "" || code.length > REFUSAL_FACTS.textChars)
      throw new TypeError("ops: a refusal's fact carries no code");
    return Object.freeze({ name, code });
  }
  const { value } = fact;
  if (typeof value === "string") return Object.freeze({ name, value: cut(value) });
  if (value !== null && !Number.isFinite(value))
    throw new TypeError("ops: a refusal's fact is a text, a finite number or null");
  return Object.freeze({ name, value });
}

function factsOf(facts: readonly RefusalFact[]): readonly RefusalFact[] {
  if (!Array.isArray(facts) || facts.length > REFUSAL_FACTS.most)
    throw new TypeError("ops: a refusal tells its facts in a list, within its bound");
  return Object.freeze(facts.map(factOf));
}

// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
const whyOf = ({ heldFor, outside, browser, askAgain, facts }: RefusedWhy): RefusedWhy => ({
  ...(heldFor === undefined ? {} : { heldFor }),
  ...(outside === undefined ? {} : { outside: boundOf(outside) }),
  ...(browser === undefined ? {} : { browser }),
  ...(askAgain === undefined ? {} : { askAgain }),
  ...(facts === undefined ? {} : { facts: factsOf(facts) }),
});

/** A refusal's detail as the contract states it, without anything else the handler's refusal carries. */
const detailOf = (refusal: OffendingItems): OffendingItems => ({
  ...(refusal.items === undefined ? {} : { items: Object.freeze([...refusal.items]) }),
  ...whyOf(refusal),
});

const foreseen = <C extends string>(refusals: readonly WouldRefuse<C>[]): readonly WouldRefuse<C>[] =>
  Object.freeze(refusals.map((refusal) => Object.freeze({ code: refusal.code, ...detailOf(refusal) })));

const ITEM_MODES: ReadonlySet<Applies> = new Set<Applies>(["proceed_and_report", "item_by_item"]);

// One item's outcome copied to the contract's shape: its item, and its value, or its code and why. An answer not of that
// shape is the handler's defect and throws.
function itemOutcome(entry: unknown): ItemOutcome<JsonValue, string> {
  const { item, outcome } = (typeof entry === "object" && entry !== null ? entry : {}) as Record<string, unknown>;
  const read = (typeof outcome === "object" && outcome !== null ? outcome : {}) as Record<string, unknown>;
  if (typeof item === "string" && read.ok === true && "value" in read)
    return Object.freeze({ item: item as Id<string>, outcome: accept(read.value as JsonValue) });
  if (typeof item === "string" && read.ok === false && typeof read.code === "string")
    return Object.freeze({ item: item as Id<string>, outcome: refuse(read.code, whyOf(read)) });
  throw new TypeError("ops: an item-wise op answers one outcome per item");
}

// An item-wise op's answer, each item's refusal cut to what the contract states, as a whole refusal is.
// canon:c9w4tj — A refused item never silently drops out, and nothing in a set half-runs without saying so
function itemsAnswer(answer: JsonValue): JsonValue {
  if (!Array.isArray(answer)) throw new TypeError("ops: an item-wise op answers one outcome per item");
  return Object.freeze(answer.map(itemOutcome)) as unknown as JsonValue;
}

/** Runs an admitted op's handler and returns its answer, an authored op's as its receipt, or its refusal with the items
 *  it names and why. */
// canon:ne7r9a — The receipt says what was written, by whom and when; a preview writes nothing
export async function dispatch(
  kernel: Kernel,
  provided: Provided,
  ctx: CallContext,
  args: unknown,
): Promise<Outcome<JsonValue, string, OffendingItems>> {
  const answer = await provided.handler(kernel.within(ctx), args);
  if (!answer.ok) return refuse(answer.code, detailOf(answer));
  const { nature, applies } = provided.op.description;
  const written = ITEM_MODES.has(applies) ? itemsAnswer(answer.value) : answer.value;
  if (nature !== "authored") return accept(written);
  return accept({ written, by: ctx.caller, at: instantAt(kernel.clock.now(), "millisecond") });
}

/** Runs an admitted op's dry run, or refuses an op that has none. */
// canon:26aehp — The system publishes what each act needs; where a refusal turns on unseen state, the act has a dry run
export async function preview(
  kernel: Kernel,
  provided: Provided,
  ctx: CallContext,
  args: unknown,
): Promise<Outcome<readonly WouldRefuse<string>[], DryRunAbsent>> {
  if (provided.dryRun === null) return refuse("dry_run_absent");
  return accept(foreseen(await provided.dryRun(kernel.within(ctx), args)));
}

// Admits a package's call: the op must be one of a package it depends on, then provided, then the class admitted.
// canon:rzqj80 — Every use of another package names an item of its contract
function admitPackageCall(
  pkg: PackageOps,
  ctx: CallContext,
  op: unknown,
): { readonly refused: Refused<NotADependency | AdmissionCode, RefusedClass> } | { readonly provided: Provided } {
  const hold = Hold.of(pkg);
  const declared = DeclaredOp.of(op);
  hold.kernel.vouch(ctx);
  if (!hold.dependsOn.has(declared.description.owner)) return { refused: refuse("not_a_dependency") };
  const provided = providedFor(hold.kernel, declared);
  if (provided === null) return { refused: refuse("op_unprovided") };
  // A call made to answer one the assistant's gate already passed meets the fences and the class list, not the gate.
  const refused = admitClass(hold.kernel, ctx, declared.description, hold.kernel.judged(ctx));
  return refused === null ? { provided } : { refused };
}

export async function call<A, T extends JsonValue, C extends string, N extends Nature>(
  pkg: PackageOps,
  ctx: CallContext,
  op: Op<A, T, C, N>,
  args: A,
): Promise<Outcome<Answer<T, N>, C | NotADependency | AdmissionCode, OffendingItems & RefusedClass>> {
  const admitted = admitPackageCall(pkg, ctx, op);
  if ("refused" in admitted) return admitted.refused;
  const { kernel } = Hold.of(pkg);
  // canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
  if (kernel.unconfirmed(ctx) && DeclaredOp.asksPassword(admitted.provided.op, args))
    return refuse("password_required");
  const answer = await dispatch(kernel, admitted.provided, ctx, args);
  return answer as Outcome<Answer<T, N>, C, OffendingItems>;
}

export async function dryRun<A, T extends JsonValue, C extends string, N extends Nature>(
  pkg: PackageOps,
  ctx: CallContext,
  op: Op<A, T, C, N>,
  args: A,
): Promise<Outcome<readonly WouldRefuse<C>[], NotADependency | AdmissionCode | DryRunAbsent, RefusedClass>> {
  const admitted = admitPackageCall(pkg, ctx, op);
  if ("refused" in admitted) return admitted.refused;
  return (await preview(Hold.of(pkg).kernel, admitted.provided, ctx, args)) as Outcome<
    readonly WouldRefuse<C>[],
    DryRunAbsent
  >;
}

// canon:74nses — An act the caller's class would be refused is not offered to that class
// canon:2044b9 — A rung is read off what the system enforces, and the system assigns and publishes it
export function offered<R extends string, P extends string>(
  ops: Ops<R, P>,
  ctx: CallContext,
): readonly OpDescription[] {
  const kernel = Kernel.of(ops);
  kernel.vouch(ctx);
  const admitted = [...kernel.provided.values()]
    .map((provided) => provided.op.description)
    .filter((description) => admitClass(kernel, ctx, description) === null);
  return Object.freeze(admitted.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0)));
}

/** For an object, each provided op of an owner `reaches` admits that acts on the object's kind and admits the
 *  context's class, with the refusals its standing check finds, the ops in order of name. */
// canon:d4my3b — What an act needs is published as the refusals its own checks find on the object as it stands
// canon:0j14dc — What an act needs is published for who is asking and the object as it stands
// canon:74nses — An act the caller's class would be refused is not offered to that class
export async function needsOver(
  kernel: Kernel,
  ctx: CallContext,
  target: Target,
  reaches: (owner: PackageName) => boolean,
): Promise<readonly ActNeeds[]> {
  const acts = [...kernel.provided.values()]
    .filter(({ op: { description } }) => description.target === target.kind && reaches(description.owner))
    .filter(({ op: { description } }) => admitClass(kernel, ctx, description) === null)
    .sort((a, b) => (a.op.description.name < b.op.description.name ? -1 : 1));
  const needs: ActNeeds[] = [];
  for (const { op, standing } of acts) {
    // Run one at a time: a standing check reads the record as it stands, and the order of the answer is the ops'.
    const refusals = standing === null ? [] : foreseen(await standing(kernel.within(ctx), target.id));
    needs.push(Object.freeze({ op: op.description, refusals: refusals as readonly WouldRefuse<ForeignCode>[] }));
  }
  return Object.freeze(needs);
}

export function needs(pkg: PackageOps, ctx: CallContext, target: Target): Promise<readonly ActNeeds[]> {
  const hold = Hold.of(pkg);
  hold.kernel.vouch(ctx);
  return needsOver(hold.kernel, ctx, target, (owner) => hold.dependsOn.has(owner));
}
