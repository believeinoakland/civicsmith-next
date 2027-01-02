// The ops kernel's state, the seam the class resolver and the sight producer are registered through, the making of a
// call's context, and each package's hold.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { Clock, PackageDeclaration, PackageName } from "@civicsmith/kernel-store";
import type {
  AdmissionUnready,
  AssistantGate,
  BrowserHint,
  BrowserIdentification,
  CallContext,
  CallerCountry,
  CallerRun,
  CallerSource,
  ClassResolver,
  DryRun,
  ForeignCode,
  GateRegistered,
  Handler,
  Ops,
  PackageBound,
  PackageOps,
  PasswordCheck,
  PasswordCheckRegistered,
  PasswordRequired,
  ProducerRegistered,
  ResolvedCaller,
  ResolverRegistered,
  RunSubject,
  Sight,
  SightProducer,
  SourceKeyMalformed,
  SourceKeyRegistered,
  StandingCheck,
  WriteCountRegistered,
} from "../contract.ts";
import type { DeclaredOp } from "./declare.ts";
import { Call, Keeping } from "./kept.ts";
import { accept, refuse } from "./outcome.ts";

/** What the door read from the request itself, beside the credential: where it came from, the browser it names and
 *  what that browser sends beside its name, and the country the platform says it came from. */
export type Arrival = {
  readonly source: CallerSource | null;
  readonly browser: BrowserIdentification | null;
  readonly browserHints: readonly BrowserHint[];
  readonly country: CallerCountry | null;
};

const NO_HINTS: readonly BrowserHint[] = Object.freeze([]);
const NO_ARRIVAL: Arrival = Object.freeze({ source: null, browser: null, browserHints: NO_HINTS, country: null });

/** What an owner provided for one op: the op's handle, its handler, its dry run and its standing check. */
export type Provided = {
  readonly op: DeclaredOp;
  readonly handler: Handler<unknown, JsonValue, string>;
  readonly dryRun: DryRun<unknown, string> | null;
  readonly standing: StandingCheck<string> | null;
};

/** The ops kernel at run time. Everything it holds lives as long as the composition root holds it. */
export class Kernel {
  readonly clock: Clock;
  resolver: ClassResolver<string> | null = null;
  producer: SightProducer<string> | null = null;
  gate: AssistantGate<string> | null = null;
  passwords: PasswordCheck<string> | null = null;
  /** The secret the door digests a request's address under; never answered. */
  sourceKey: string | null = null;
  /** What tells whether anything was written: a number that has grown wherever something was. */
  writeCount: (() => number) | null = null;
  readonly packages = new Map<string, Hold>();
  /** Every provided op by name, in the order provided. */
  readonly provided = new Map<string, Provided>();
  // The contexts this kernel made, so a context it did not make is told apart at once.
  readonly #contexts = new WeakSet<object>();
  // What is kept for the call each context is of. The scheduler's has none: its one context serves many runs. It goes
  // with the context, and nothing else holds it.
  // canon:jc5qp7 — What a call has worked out is kept for that call, and worked out anew only after a write
  readonly #calls = new WeakMap<object, Call>();
  readonly #keeping = new Keeping();
  // The assistant's contexts handed to a handler once its gate has passed the call, so what the handler calls is not
  // judged as calls of their own.
  readonly #judged = new WeakSet<object>();
  // The contexts of members' own requests for which no password was given and accepted, so that an act that asks for one
  // is refused whichever op's handler calls it.
  readonly #unconfirmed = new WeakSet<object>();
  // Set at the first admission: from then on the packages and their ops are fixed for the kernel's life.
  #closed = false;

  constructor(clock: Clock) {
    this.clock = clock;
  }

  /** Returns the value as an ops kernel, or throws: one not made by `createOps` is a defect. */
  static of(value: unknown): Kernel {
    if (value instanceof Kernel) return value;
    throw new TypeError("ops: an ops kernel is made only by createOps");
  }

  /** Throws once the first caller has been admitted: a package bound or an op provided after that is a defect, as
   *  the kernel outlives the request that would change it. */
  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  assertOpen(): void {
    if (this.#closed) throw new TypeError("ops: packages are bound and ops provided only before the first call");
  }

  /** Throws unless the context was made by this kernel: a context made anywhere else is a defect. */
  vouch(ctx: CallContext): void {
    if (!this.#contexts.has(ctx)) throw new TypeError("ops: a call's context is made only by admitCaller");
  }

  /** The call a context is of, or `null` for one nothing is kept under. A context made elsewhere is a defect. */
  callOf(ctx: CallContext): Call | null {
    this.vouch(ctx);
    return this.#calls.get(ctx) ?? null;
  }

  /** Whether the context is one a handler was given for a call the assistant's gate passed. */
  judged(ctx: CallContext): boolean {
    return this.#judged.has(ctx);
  }

  /** The context an admitted call's handler is given: a caller's own, or, for the assistant, a copy that says its gate
   *  passed this call. The context presented is never marked, so the next op called under it is judged afresh. */
  within(ctx: CallContext): CallContext {
    if (ctx.class !== "assistant" || this.#judged.has(ctx)) return ctx;
    const inner = Object.freeze({ ...ctx }) as unknown as CallContext;
    this.#contexts.add(inner);
    const call = this.#calls.get(ctx);
    if (call !== undefined) this.#calls.set(inner, call);
    this.#judged.add(inner);
    return inner;
  }

  /** Notes a context made at the door, for which no password is confirmed yet. */
  atDoor(ctx: CallContext): void {
    if (ctx.session !== null) this.#unconfirmed.add(ctx);
  }

  /** Whether the context is a member's own request whose password was not confirmed. */
  unconfirmed(ctx: CallContext): boolean {
    return this.#unconfirmed.has(ctx);
  }

  /** Has the password given with a request judged, and notes it as confirmed for this request alone. */
  // canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
  async confirm(ctx: CallContext, password: unknown): Promise<Outcome<true, string>> {
    if (this.passwords === null) return refuse<AdmissionUnready>("admission_unready");
    if (password === undefined) return refuse<PasswordRequired>("password_required");
    const judged = await this.passwords(ctx, password);
    if (judged.ok) this.#unconfirmed.delete(ctx);
    return judged;
  }

  // canon:m167ak — Every call starts at the head, and carries the head's answer on to the scope that owns the data
  async admit(presented: unknown, arrival: Arrival = NO_ARRIVAL): Promise<Outcome<CallContext, string>> {
    const { resolver, producer } = this;
    if (resolver === null || producer === null) return refuse<AdmissionUnready>("admission_unready");
    this.#closed = true;
    const resolved = await resolver(presented);
    if (!resolved.ok) return refuse(resolved.code);
    const sight = producer(resolved.value);
    if (!sight.ok) return refuse(sight.code);
    const { caller, class: callerClass, session } = resolved.value;
    const away = awayIn(resolved.value);
    const ctx = Object.freeze({
      caller,
      class: callerClass,
      sight: frozenSight(sight.value),
      session,
      source: arrival.source,
      run: runOf(resolved.value),
      // canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
      browser: callerClass === "interface" ? arrival.browser : null,
      browserHints: callerClass === "interface" ? arrival.browserHints : NO_HINTS,
      // canon:a48ekq — The security screen: a period, the level in a word, an hour grid, and counts by country
      country: callerClass === "stranger" ? arrival.country : null,
      away,
    });
    this.#contexts.add(ctx);
    if (callerClass !== "scheduler") this.#calls.set(ctx, new Call(this.#keeping));
    return accept(ctx as unknown as CallContext);
  }
}

// Whether the caller resolved is a member away. One said to be signed in too, or of a class that is no member's, is the
// resolver's defect.
// canon:xrdpye — A member's standing question that runs without a member's act only reads
function awayIn({ class: callerClass, session, away }: ResolvedCaller): boolean {
  if (away !== true) return false;
  if (callerClass !== "interface" || session !== null)
    throw new TypeError("ops: a member away has no session, and is of the interface's class");
  return true;
}

// The run an assistant's credential is for, copied; `null` for one that has none, and for every other class.
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
function runOf({ class: callerClass, run }: ResolvedCaller): CallerRun | null {
  if (callerClass !== "assistant" || run === undefined || run === null) return null;
  const { context } = run;
  const over: RunSubject = context.kind === "record" ? { kind: "record" } : { kind: context.kind, item: context.item };
  return Object.freeze({ id: run.id, context: Object.freeze(over), ...(run.of !== undefined && { of: run.of }) });
}

// A copy of the producer's sight that no package holding the context can change. A sight that breaks its type's
// promises is the producer's defect and throws, so no context carries a skeleton project as one in full sight.
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
function frozenSight(sight: Sight): Sight {
  const skeleton = Object.freeze([...sight.skeleton]);
  const projects = sight.projects === "all" ? "all" : Object.freeze([...sight.projects]);
  const overlaps = projects === "all" ? skeleton.length > 0 : skeleton.some((project) => projects.includes(project));
  if (overlaps) throw new TypeError("ops: a sight's skeleton shares a project with the projects it sees");
  const kept = sight.keptAway ?? [];
  if (kept.length > 0 && (projects === "all" || kept.some((project) => projects.includes(project))))
    throw new TypeError("ops: a sight sees a project whose material is kept from its caller");
  const readsOnly = sight.readsOnly ?? [];
  if (readsOnly.length > 0 && (projects === "all" || readsOnly.some((project) => !projects.includes(project))))
    throw new TypeError("ops: a sight only reads a project that it doesn't see, or one of every project");
  return Object.freeze({
    projects,
    skeleton,
    administers: sight.administers,
    ...(kept.length > 0 && { keptAway: Object.freeze([...kept]) }),
    ...(readsOnly.length > 0 && { readsOnly: Object.freeze([...readsOnly]) }),
  });
}

/** A package's hold at run time: the kernel, the package's name and the packages it depends on. */
export class Hold {
  readonly kernel: Kernel;
  readonly name: PackageName;
  readonly dependsOn: ReadonlySet<PackageName>;

  constructor(kernel: Kernel, declaration: PackageDeclaration) {
    this.kernel = kernel;
    this.name = declaration.name;
    this.dependsOn = new Set(declaration.dependsOn);
    Object.freeze(this);
  }

  /** Returns the value as a package's hold, or throws: one not made by `bindOpsPackage` is a defect. */
  static of(value: unknown): Hold {
    if (value instanceof Hold) return value;
    throw new TypeError("ops: a package's hold is made only by bindOpsPackage");
  }
}

export function createOps<R extends string, P extends string>(clock: Clock): Ops<R, P> {
  return new Kernel(clock) as unknown as Ops<R, P>;
}

export function registerClassResolver<R extends string, P extends string>(
  ops: Ops<R, P>,
  resolver: ClassResolver<R>,
): Outcome<true, ResolverRegistered> {
  const kernel = Kernel.of(ops);
  if (kernel.resolver !== null) return refuse("resolver_registered");
  kernel.resolver = resolver;
  return accept(true);
}

export function registerSightProducer<R extends string, P extends string>(
  ops: Ops<R, P>,
  producer: SightProducer<P>,
): Outcome<true, ProducerRegistered> {
  const kernel = Kernel.of(ops);
  if (kernel.producer !== null) return refuse("producer_registered");
  kernel.producer = producer;
  return accept(true);
}

export function registerAssistantGate<R extends string, P extends string, G extends string>(
  ops: Ops<R, P>,
  gate: AssistantGate<G>,
): Outcome<true, GateRegistered> {
  const kernel = Kernel.of(ops);
  if (kernel.gate !== null) return refuse("gate_registered");
  kernel.gate = gate;
  return accept(true);
}

export function registerPasswordCheck<R extends string, P extends string, K extends string>(
  ops: Ops<R, P>,
  check: PasswordCheck<K>,
): Outcome<true, PasswordCheckRegistered> {
  const kernel = Kernel.of(ops);
  if (kernel.passwords !== null) return refuse("password_check_registered");
  kernel.passwords = check;
  return accept(true);
}

export function registerWriteCount<R extends string, P extends string>(
  ops: Ops<R, P>,
  count: () => number,
): Outcome<true, WriteCountRegistered> {
  const kernel = Kernel.of(ops);
  if (kernel.writeCount !== null) return refuse("write_count_registered");
  kernel.writeCount = count;
  return accept(true);
}

/** The fewest characters a key of caller sources may have. */
export const SOURCE_KEY_LEAST = 32;

export function registerSourceKey<R extends string, P extends string>(
  ops: Ops<R, P>,
  key: unknown,
): Outcome<true, SourceKeyRegistered | SourceKeyMalformed> {
  const kernel = Kernel.of(ops);
  if (kernel.sourceKey !== null) return refuse("source_key_registered");
  if (typeof key !== "string" || key.length < SOURCE_KEY_LEAST) return refuse("source_key_malformed");
  kernel.sourceKey = key;
  return accept(true);
}

export function admitCaller<R extends string, P extends string>(
  ops: Ops<R, P>,
  presented: unknown,
): Promise<Outcome<CallContext, AdmissionUnready | R | P>> {
  return Kernel.of(ops).admit(presented) as Promise<Outcome<CallContext, AdmissionUnready | R | P>>;
}

export async function admitPackageCaller(
  pkg: PackageOps,
  presented: unknown,
): Promise<Outcome<CallContext, AdmissionUnready | ForeignCode>> {
  const admitted = await Hold.of(pkg).kernel.admit(presented);
  if (admitted.ok || admitted.code === "admission_unready") return admitted as Outcome<CallContext, AdmissionUnready>;
  return refuse(admitted.code as ForeignCode);
}

export function bindOpsPackage<R extends string, P extends string>(
  ops: Ops<R, P>,
  declaration: PackageDeclaration,
): Outcome<PackageOps, PackageBound> {
  const kernel = Kernel.of(ops);
  kernel.assertOpen();
  if (kernel.packages.has(declaration.name)) return refuse("package_bound");
  const hold = new Hold(kernel, declaration);
  kernel.packages.set(declaration.name, hold);
  return accept(hold as unknown as PackageOps);
}
