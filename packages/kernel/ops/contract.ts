// The contract of `kernel/ops`: how a package declares an act, who is asking, admission and dispatch, and the door.
// Ops imports no package that declares ops: `kernel/credentials` registers the resolver from a credential to a caller,
// and `kernel/authority` the producer of sight, through the seam below.

import type { Branded, Id, Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { Actor, Clock, PackageDeclaration, PackageName } from "@civicsmith/kernel-store";

// ---- caller classes ----

/** A person's own signed-in session, through the interface. The only class an attested act is delivered by. */
// canon:9exrp4 — An attested act is delivered only by a person's own signed-in session
export type InterfaceClass = "interface";
/** The assistant: a named non-member with a credential of its own, never a member's token. Reaches only ops that look
 *  or propose. */
// canon:15nf6d — The assistant is a named non-member, and its credential holds no capabilities
// canon:8nygg5 — The assistant never travels on a member's token
export type AssistantClass = "assistant";
/** A caller who presents no credential. */
export type StrangerClass = "stranger";
/** The scheduler, calling on its own alarm. */
export type SchedulerClass = "scheduler";

/** The class a caller reaches the ops as. Every op lists the classes it admits. */
export type CallerClass = InterfaceClass | AssistantClass | StrangerClass | SchedulerClass;

// ---- who is asking, and what they may see ----

/** Every project, as a caller who sees the whole record sees it. */
export type AllProjects = "all";

/** What a caller may see: the projects they participate in (or every project), and whether they administer. Computed
 *  once at the start of a call and carried with it; each scope applies it in its own statements against the project
 *  recorded on each bundle. */
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
export type Sight = {
  readonly projects: AllProjects | readonly Id<string>[];
  readonly administers: boolean;
};

/** Who is asking: the named caller whose act the call is, its class, and the sight it carries. Made only by
 *  `admitCaller`, so a package holding one holds an admitted caller; a package acting for a call passes it on as it is.
 *  An assistant's context names the assistant's own credential as the caller and carries the sight of the one it acts
 *  for, never more. */
// canon:m167ak — Every call starts at the head, and carries the head's answer on to the scope that owns the data
// canon:86wenk — An AI credential sees no more than the one it acts for
// canon:ca16ch — The credential that delivers an act decides when the record changes
export type CallContext = Branded<
  { readonly caller: Actor; readonly class: CallerClass; readonly sight: Sight },
  "CallContext"
>;

/** A refusal code another package's contract declares, carried where ops cannot name that contract's codes: an op's
 *  own code at the door, and the resolver's or producer's code when a package, not the composition root, admits a
 *  caller. Branded, so a union with ops' own codes keeps them listed and checked. */
export type ForeignCode = Branded<string, "ForeignCode">;

/** What the class resolver makes of a presented credential: the named caller, its class, and the actor whose sight it
 *  carries (itself for a session, its principal for an assistant's credential), or `null` when it carries no member's
 *  sight. */
export type ResolvedCaller = {
  readonly caller: Actor;
  readonly class: CallerClass;
  readonly actsFor: Actor | null;
};

/** Takes a credential as presented, from outside (absent when `undefined`), and returns the caller it names, or one of
 *  its owner's refusal codes `R`. A credential is resolved to its own class: a member's credential never resolves to
 *  the assistant's class, nor the assistant's to a member. No credential resolves to the stranger's class. */
export type ClassResolver<R extends string> = (presented: unknown) => Promise<Outcome<ResolvedCaller, R>>;

/** Takes a resolved caller and returns its sight, as the record stands at the start of the call, or one of its owner's
 *  refusal codes `P`. */
export type SightProducer<P extends string> = (caller: ResolvedCaller) => Outcome<Sight, P>;

// ---- the ops kernel ----

declare const sealCodes: unique symbol;

/** The ops kernel: every package's ops, the registered resolver and producer, and the door. `R` and `P` are the
 *  refusal codes of the resolver and the producer it takes, which the composition root, importing both owners'
 *  contracts, names. Held by the composition root alone. */
export type Ops<R extends string, P extends string> = Branded<
  { readonly [sealCodes]: { readonly resolver: R; readonly producer: P } },
  "Ops"
>;

/** Takes the clock receipts are stamped by, and returns an empty ops kernel, which refuses every call until both the
 *  class resolver and the sight producer are registered. */
export declare function createOps<R extends string, P extends string>(clock: Clock): Ops<R, P>;

/** A class resolver is already registered. */
export type ResolverRegistered = "resolver_registered";
/** A sight producer is already registered. */
export type ProducerRegistered = "producer_registered";

/** Takes the ops kernel and the resolver from a credential to its caller, and registers it; there is one. */
export declare function registerClassResolver<R extends string, P extends string>(
  ops: Ops<R, P>,
  resolver: ClassResolver<R>,
): Outcome<true, ResolverRegistered>;

/** Takes the ops kernel and the producer of sight, and registers it; there is one. */
export declare function registerSightProducer<R extends string, P extends string>(
  ops: Ops<R, P>,
  producer: SightProducer<P>,
): Outcome<true, ProducerRegistered>;

/** The class resolver or the sight producer is not registered yet; nothing was asked. */
export type AdmissionUnready = "admission_unready";

/** Takes the ops kernel and a credential as presented, and returns the call's context: the resolver names the caller
 *  and its class, then the producer gives its sight. Or refuses, with ops' code or the resolver's or producer's own,
 *  typed. The door and every other entry of the composition root make a context here. */
// canon:m167ak — Every call starts at the head, and carries the head's answer on to the scope that owns the data
export declare function admitCaller<R extends string, P extends string>(
  ops: Ops<R, P>,
  presented: unknown,
): Promise<Outcome<CallContext, AdmissionUnready | R | P>>;

/** Takes a package's hold and a credential that package holds, as presented, and returns the call's context by the
 *  same resolver and producer as `admitCaller`, or refuses with ops' code or theirs, carried as foreign codes since a
 *  package does not import their owners. The scheduler makes its context here from its own credential, calling on its
 *  own alarm. A context is made nowhere else. */
// canon:m167ak — Every call starts at the head, and carries the head's answer on to the scope that owns the data
export declare function admitPackageCaller(
  pkg: PackageOps,
  presented: unknown,
): Promise<Outcome<CallContext, AdmissionUnready | ForeignCode>>;

// ---- declaring an op ----

/** An op's name: lower-case words of `[a-z0-9]` joined by underscores, unique among every package's ops. */
export type OpName = Branded<string, "OpName">;

/** The op only reads; it changes nothing. */
export type LookNature = "look";
/** The op receives a proposal, held apart from the record until a member acts. */
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export type ProposeNature = "propose";
/** The op is an act a caller authors: it changes the record. */
// canon:rq7hww — Act
export type AuthoredNature = "authored";

/** What an op does: looks, proposes or is authored. */
export type Nature = LookNature | ProposeNature | AuthoredNature;

/** The rungs, from lightest to heaviest. */
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
export type Rung = "reversible" | "reasoned" | "terminal" | "attested" | "irreversible";

/** An authored op's rung, or the ground, a lower-case code the declaring package states, on which it has none. */
// canon:15d877 — Every act that changes the record carries a rung, or states the ground on which it has none
export type RungOrGround = { readonly rung: Rung } | { readonly rung: null; readonly ground: string };

/** What an authored op weighs, as the system publishes it: its rung or ground; whether it can never be undone,
 *  whatever its rung; and whether its effect cannot be taken back outside the record. */
// canon:2044b9 — A rung is read off what the system enforces, and the system assigns and publishes it
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
export type Weight = RungOrGround & { readonly neverUndone: boolean; readonly effectOutside: boolean };

/** The op acts on one object, or on nothing in particular. */
export type OneTarget = "one";
/** How an act applies to a set: all or nothing; proceed and report; or item by item. */
// canon:61z1nq — Application mode
export type ApplicationMode = "all_or_nothing" | "proceed_and_report" | "item_by_item";

/** What an op applies to: one target, or a set in an application mode. */
// canon:my39fm — A member can tell, before acting, which application mode an act has
// canon:kp10sn — Bulk is the same act scoped to a selection
export type Applies = OneTarget | ApplicationMode;

/** The modes whose answer is given item by item. */
export type ItemModes = "proceed_and_report" | "item_by_item";

/** One item's outcome in a set act's answer. A set act answering in proceed-and-report or item-by-item mode gives one
 *  for every item of the set it was given. */
// canon:c9w4tj — A refused item never silently drops out, and nothing in a set half-runs without saying so
export type ItemOutcome<T extends JsonValue, C extends string> = {
  readonly item: Id<string>;
  readonly outcome: Outcome<T, C>;
};

/** The answer an op's handler gives for each mode: any JSON value, or, item by item, one outcome per item. */
export type AnswerFor<M extends Applies> = M extends ItemModes ? readonly ItemOutcome<JsonValue, string>[] : JsonValue;

/** What a declaration states, whatever its nature: its owner and name; the classes it admits; what it applies to;
 *  whether it has a dry run; and the parser its arguments enter by, from outside, giving their type or one of the op's
 *  own codes. */
type SpecBase<A, C extends string, M extends Applies> = {
  readonly owner: PackageName;
  readonly name: string;
  readonly classes: readonly CallerClass[];
  readonly applies: M;
  readonly dryRun: boolean;
  readonly parse: (input: unknown) => Outcome<A, C>;
};

/** A declaration of an op of nature `N`: an authored op also states its weight. */
export type OpSpec<A, C extends string, N extends Nature, M extends Applies> = SpecBase<A, C, M> &
  (N extends AuthoredNature ? { readonly nature: N; readonly weight: Weight } : { readonly nature: N });

/** An op as every client and package reads it: what its declaration states, short of its parser. */
export type OpDescription = {
  readonly name: OpName;
  readonly owner: PackageName;
  readonly classes: readonly CallerClass[];
  readonly nature: Nature;
  readonly weight: Weight | null;
  readonly applies: Applies;
  readonly dryRun: boolean;
};

declare const opTypes: unique symbol;

/** An op's handle: its declaration, and the types of its arguments, its answer, its refusal codes and its nature. A
 *  package calls another's op only by holding this handle, which the owner declares as an item of its contract. */
// canon:rzqj80 — Every use of another package names an item of its contract
export type Op<A, T extends JsonValue, C extends string, N extends Nature> = Branded<
  {
    readonly description: OpDescription;
    readonly [opTypes]: { readonly args: A; readonly answer: T; readonly codes: C; readonly nature: N };
  },
  "Op"
>;

/** The name is not lower-case words of `[a-z0-9]` joined by underscores. */
export type OpNameMalformed = "op_name_malformed";
/** The op admits no class. */
export type ClassesEmpty = "classes_empty";
/** The op admits the assistant's class and is authored: the assistant holds no op that accepts. */
// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
export type AssistantCannotAuthor = "assistant_cannot_author";
/** The op's rung is attested and it admits a class other than the interface's. */
// canon:9exrp4 — An attested act is delivered only by a person's own signed-in session
export type AttestedNeedsSession = "attested_needs_session";

/** Takes a declaration and returns the op's handle, or refuses a declaration that breaks a fence. Pure: it registers
 *  nothing. A package declares each op once, in its contract; `provideOp` registers its handler at startup. */
export declare function declareOp<A, M extends Applies, T extends AnswerFor<M>, C extends string, N extends Nature>(
  spec: OpSpec<A, C, N, M>,
): Outcome<Op<A, T, C, N>, OpNameMalformed | ClassesEmpty | AssistantCannotAuthor | AttestedNeedsSession>;

/** Takes an op's handle and returns its description. */
export declare function describeOp<A, T extends JsonValue, C extends string, N extends Nature>(
  op: Op<A, T, C, N>,
): OpDescription;

// ---- binding a package and providing its ops ----

/** A package's hold on the ops kernel: it provides that package's own ops, and calls the ops of the packages it
 *  depends on and no others. Held by that package alone. */
// canon:rzqj80 — Every use of another package names an item of its contract
export type PackageOps = Branded<object, "PackageOps">;

/** A package of that name is already bound. */
export type PackageBound = "package_bound";

/** Takes the ops kernel and the package's declaration, the same value the store binds (`bindPackage`), and returns the
 *  package's hold, or refuses. The ops are dispatched to the declaration's scope, and the package may call the ops of
 *  the packages it names as dependencies and no others. Called once per package by the composition root, at startup. */
// canon:rzqj80 — Every use of another package names an item of its contract
export declare function bindOpsPackage<R extends string, P extends string>(
  ops: Ops<R, P>,
  declaration: PackageDeclaration,
): Outcome<PackageOps, PackageBound>;

/** A refusal's detail: the items of the set it was given that the refusal concerns, named so none is left unsaid. */
// canon:bva8mf — A refusal is shown in the system's own words, naming the offending items, and nothing is written
export type OffendingItems = { readonly items?: readonly Id<string>[] };

/** Runs an op: takes the call's context and the arguments, and returns the op's answer or one of its own codes. Writes
 *  only through the owning package's own handles. */
export type Handler<A, T extends JsonValue, C extends string> = (
  ctx: CallContext,
  args: A,
) => Promise<Outcome<T, C, OffendingItems>>;

/** One refusal a preview foresees: the op's own code, and the items of the set it would refuse, named. */
// canon:bva8mf — A refusal is shown in the system's own words, naming the offending items, and nothing is written
export type WouldRefuse<C extends string> = { readonly code: C } & OffendingItems;

/** Previews an op: takes the call's context and the arguments, performs the op's real checks against the record as it
 *  stands, writes nothing, and returns the refusals the op would meet, in the order it would meet them, each naming
 *  the items it concerns; none when it would be accepted. */
// canon:26aehp — The system publishes what each act needs; where a refusal turns on unseen state, the act has a dry run
// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
// canon:ne7r9a — The receipt says what was written, by whom and when; a preview writes nothing
export type DryRun<A, C extends string> = (ctx: CallContext, args: A) => Promise<readonly WouldRefuse<C>[]>;

/** The op is another package's. */
export type OpNotOwned = "op_not_owned";
/** Another op already registered holds the name; the detail names its owner. */
export type OpNameTaken = "op_name_taken";
/** A dry run was given for an op declared without one, or none for an op declared with one. */
export type DryRunMismatch = "dry_run_mismatch";

/** Takes a package's hold, one of its own ops, the op's handler and its dry run (or `null`), and registers them, or
 *  refuses. Called once per op at startup, before the first call. */
export declare function provideOp<A, T extends JsonValue, C extends string, N extends Nature>(
  pkg: PackageOps,
  op: Op<A, T, C, N>,
  handler: Handler<A, T, C>,
  dryRun: DryRun<A, C> | null,
): Outcome<true, OpNotOwned | OpNameTaken | DryRunMismatch, { readonly heldBy?: PackageName }>;

// ---- admission and dispatch ----

/** What an authored op answers: what it wrote, who wrote it and when. */
// canon:ne7r9a — The receipt says what was written, by whom and when; a preview writes nothing
export type Receipt<T extends JsonValue> = { readonly written: T; readonly by: Actor; readonly at: Instant };

/** What an op of nature `N` answers: an authored op's receipt, or a look's or a proposal's value. */
export type Answer<T extends JsonValue, N extends Nature> = N extends AuthoredNature ? Receipt<T> : T;

/** The op's owner is not a package the calling package declared it depends on. */
// canon:rzqj80 — Every use of another package names an item of its contract
export type NotADependency = "not_a_dependency";
/** No handler is registered for the op. */
export type OpUnprovided = "op_unprovided";
/** The caller is the assistant and the op is authored. */
// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
export type AssistantFenced = "assistant_fenced";
/** The op is attested and the caller is not a person's own signed-in session. */
// canon:9exrp4 — An attested act is delivered only by a person's own signed-in session
export type SessionRequired = "session_required";
/** The op does not admit the caller's class. */
export type ClassRefused = "class_refused";

/** What admission refuses with, before an op runs. */
export type AdmissionCode = OpUnprovided | AssistantFenced | SessionRequired | ClassRefused;

/** Takes the calling package's hold, the call's context, an op of a package it depends on and the arguments; admits
 *  the context's class to the op, the fences first, then runs the op's handler in its owner's scope; and returns the
 *  answer, an authored op's with its receipt stamped by the context's caller and the clock, or a refusal. Nothing runs
 *  when admission refuses. The door and a package's call reach the same ops through the same admission. */
// canon:m167ak — Every call starts at the head, and carries the head's answer on to the scope that owns the data
export declare function call<A, T extends JsonValue, C extends string, N extends Nature>(
  pkg: PackageOps,
  ctx: CallContext,
  op: Op<A, T, C, N>,
  args: A,
): Promise<Outcome<Answer<T, N>, C | NotADependency | AdmissionCode, OffendingItems>>;

/** The op has no dry run. */
export type DryRunAbsent = "dry_run_absent";

/** Takes the calling package's hold, the call's context, an op of a package it depends on and the arguments; admits
 *  the context's class as `call` does; and returns the refusals the op would meet, in order, each naming its items,
 *  having written nothing. */
// canon:26aehp — The system publishes what each act needs; where a refusal turns on unseen state, the act has a dry run
export declare function dryRun<A, T extends JsonValue, C extends string, N extends Nature>(
  pkg: PackageOps,
  ctx: CallContext,
  op: Op<A, T, C, N>,
  args: A,
): Promise<Outcome<readonly WouldRefuse<C>[], NotADependency | AdmissionCode | DryRunAbsent>>;

/** Takes the ops kernel and a call's context, and returns every op the context's class would be admitted to, with
 *  what each publishes: its nature, its weight, what it applies to and whether it has a dry run. An op the class would
 *  be refused is not listed. */
// canon:74nses — An act the caller's class would be refused is not offered to that class
// canon:2044b9 — A rung is read off what the system enforces, and the system assigns and publishes it
export declare function offered<R extends string, P extends string>(
  ops: Ops<R, P>,
  ctx: CallContext,
): readonly OpDescription[];

// ---- the door ----

/** A request as the door receives it, every part from outside: the op's name, its arguments, the credential
 *  presented, and whether a dry run is asked. */
export type DoorRequest = {
  readonly op: unknown;
  readonly args: unknown;
  readonly credential: unknown;
  readonly dryRun: unknown;
};

/** The request's op name or dry-run flag is not of its type. */
export type DoorMalformed = "door_malformed";
/** No op of that name is registered. */
export type OpUnknown = "op_unknown";

/** What the door answers: the op's answer (a receipt, a value or a dry run's foreseen refusals) as JSON, or a refusal
 *  carrying a code of ops', of the resolver's (`R`) or the producer's (`P`), or of the op's own contract (foreign, as
 *  the op is found by name), with the offending items where the op names them. One shape serves every op. */
export type DoorAnswer<R extends string, P extends string> = Outcome<
  JsonValue,
  DoorMalformed | OpUnknown | AdmissionUnready | R | P | AdmissionCode | DryRunAbsent | ForeignCode,
  OffendingItems
>;

/** Takes the ops kernel and a request; makes the call's context from its credential (`admitCaller`), finds the op by
 *  name, parses the arguments by the op's parser, admits and runs it as `call` (or `dryRun`) does, and returns the
 *  answer. The interface and the assistant reach the ops only through here, by the same path. */
// canon:m167ak — Every call starts at the head, and carries the head's answer on to the scope that owns the data
export declare function serve<R extends string, P extends string>(
  ops: Ops<R, P>,
  request: DoorRequest,
): Promise<DoorAnswer<R, P>>;
