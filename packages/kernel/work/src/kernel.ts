// The work kernel: the asking packages bound to it with their kinds, the two routes, asking for work, and the
// hand-over by which a member gives a request to the assistant.
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OpDescription } from "@civicsmith/kernel-ops";
import type {
  AssistantAbsent,
  HandOver,
  KindNotAsked,
  LeftWordsRegistered,
  LeftWordsTaker,
  Route,
  RouteAbsent,
  RouteRegistered,
  RunNotMembers,
  RunQuestions,
  RunQuestionsRegistered,
  RunReads,
  RunReadsRegistered,
  WordsForgetter,
  WordsForgetterRegistered,
  WorkHold,
  WorkKernel,
  WorkKind,
  WorkKindName,
  WorkKindNotOwned,
  WorkKindTaken,
  WorkPackageBound,
  WorkProposalId,
  WorkRequest,
  WorkRequestId,
} from "../contract.ts";
import { drawProposalId, drawRequestId, parseWorkRequestId } from "./ids.ts";
import { DeclaredKind } from "./kinds.ts";
import { accept, refuse } from "./outcome.ts";

type Owner = OpDescription["owner"];
type Made = { readonly by: string; readonly project: string | null };
type MemberRouteOffered = Extract<Route, { readonly route: "member" }>;
type AssistantRouteOffered = Extract<Route, { readonly route: "assistant" }>;

/** The work kernel at run time. What it holds is set at startup and lives as long as the composition root holds it;
 *  it keeps no request. Every field is private, so a package holding a hold cannot reach the routes or the registry. */
export class Kernel {
  readonly #randomness: { fill(bytes: Uint8Array): void };
  readonly #packages: Set<Owner> = new Set();
  /** Every bound kind, by its name. */
  readonly #kinds: Map<WorkKindName, DeclaredKind> = new Map();
  #member: MemberRouteOffered | null = null;
  #assistant: AssistantRouteOffered | null = null;
  #questions: RunQuestions | null = null;
  #reads: RunReads | null = null;
  readonly #forgetters: Map<Owner, WordsForgetter> = new Map();
  readonly #takers: Map<Owner, LeftWordsTaker> = new Map();
  // Set at the first request, id drawn or hand-over, whatever its outcome: from then on the packages and routes are
  // fixed for the kernel's life. After a restart a hand-over or a proposal may well come before any request.
  #closed = false;

  constructor(randomness: { fill(bytes: Uint8Array): void }) {
    this.#randomness = randomness;
    Object.freeze(this);
  }

  /** Returns the value as a work kernel, or throws: one not made by `createWork` is a defect. */
  static of(value: unknown): Kernel {
    if (typeof value === "object" && value !== null && #randomness in value) return value;
    throw new TypeError("work: a work kernel is made only by createWork");
  }

  /** Throws once the kernel is in use: a package bound or a route registered after that is a defect, as
   *  the kernel outlives the request that would change it. */
  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  #assertOpen(): void {
    if (this.#closed)
      throw new TypeError("work: packages are bound and routes registered only before the kernel is used");
  }

  // Every check runs before anything is registered, so a refused binding leaves the kernel as it was.
  bind(
    owner: Owner,
    kinds: readonly WorkKind<JsonValue, JsonValue>[],
  ): Outcome<Hold, WorkPackageBound | WorkKindNotOwned | WorkKindTaken, { readonly heldBy?: Owner }> {
    this.#assertOpen();
    if (this.#packages.has(owner)) return refuse("work_package_bound");
    const own = new Map<WorkKindName, DeclaredKind>();
    for (const given of kinds) {
      const kind = DeclaredKind.of(given);
      if (kind.receiver.owner !== owner) return refuse("work_kind_not_owned");
      const heldBy = own.has(kind.name) ? owner : this.#kinds.get(kind.name)?.receiver.owner;
      if (heldBy !== undefined) return refuse("work_kind_taken", { heldBy });
      own.set(kind.name, kind);
    }
    this.#packages.add(owner);
    for (const [name, kind] of own) this.#kinds.set(name, kind);
    return accept(new Hold(this, owner, own));
  }

  // The hand-over is given at registration and never with a request, since the member's route keeps its requests
  // durably and could keep no function beside them. The hand-over works only for the route that holds the
  // registration, so one given to a route whose registration then failed hands nothing over.
  register(route: Route): Outcome<true, RouteRegistered> {
    this.#assertOpen();
    if (route.route === "member") {
      if (this.#member !== null) return refuse("route_registered");
      if (typeof route.registered !== "function")
        throw new TypeError("work: the member's route takes the hand-over as it is registered");
      assertTakes(route);
      const handOver: HandOver = async (ctx, request) => {
        if (this.#member !== route)
          throw new TypeError("work: only the registered member's route hands a request over");
        return await this.#handOverTo(ctx, request);
      };
      assertNoPromise(route.registered(handOver));
      this.#member = route;
    } else if (route.route === "assistant") {
      if (this.#assistant !== null) return refuse("route_registered");
      assertTakes(route);
      this.#assistant = route;
    } else {
      throw new TypeError("work: a route is the member's or the assistant's");
    }
    return accept(true);
  }

  registerQuestions(questions: RunQuestions): Outcome<true, RunQuestionsRegistered> {
    this.#assertOpen();
    if (this.#questions !== null) return refuse("run_questions_registered");
    this.#questions = questions;
    return accept(true);
  }

  registerReads(reads: RunReads): Outcome<true, RunReadsRegistered> {
    this.#assertOpen();
    if (this.#reads !== null) return refuse("run_reads_registered");
    this.#reads = reads;
    return accept(true);
  }

  registerForgetter(owner: Owner, forget: WordsForgetter): Outcome<true, WordsForgetterRegistered> {
    this.#assertOpen();
    if (this.#forgetters.has(owner)) return refuse("words_forgetter_registered");
    this.#forgetters.set(owner, forget);
    return accept(true);
  }

  forgetters(): readonly { readonly owner: Owner; readonly forget: WordsForgetter }[] {
    return [...this.#forgetters].map(([owner, forget]) => ({ owner, forget }));
  }

  registerTaker(owner: Owner, take: LeftWordsTaker): Outcome<true, LeftWordsRegistered> {
    this.#assertOpen();
    if (this.#takers.has(owner)) return refuse("left_words_registered");
    this.#takers.set(owner, take);
    return accept(true);
  }

  takers(): readonly { readonly owner: Owner; readonly take: LeftWordsTaker }[] {
    return [...this.#takers].map(([owner, take]) => ({ owner, take }));
  }

  /** How what runs read stands to a call: as of runs of which nothing is known, while nobody says. */
  readsSeen(ctx: CallContext): ReturnType<RunReads["seen"]> {
    return this.#reads?.seen(ctx) ?? (() => false);
  }
  overSeen(ctx: CallContext): (by: string) => boolean {
    return this.#reads?.overSeen?.(ctx) ?? (() => false);
  }

  // The call's sight is asked last, of a question it named itself, so it learns of no other.
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  isMadeAbout(ctx: CallContext, { by, project }: Made, about: readonly string[] | null): boolean {
    if (about === null) return true;
    const { projects } = ctx.sight;
    const isSeen = project !== null && (projects === "all" || (projects as readonly string[]).includes(project));
    if (isSeen && about.includes(project)) return true;
    const question = this.#questions?.over(by) ?? null;
    return question !== null && about.includes(question) && this.#questions?.sees(ctx, question) === true;
  }

  /** Closes the kernel: called as it is first used, before anything about the use is checked. */
  close(): void {
    this.#closed = true;
  }

  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  async ask(
    ctx: CallContext,
    request: Omit<WorkRequest, "id">,
    drawn: WorkRequestId | undefined,
  ): Promise<Outcome<WorkRequestId, RouteAbsent | ForeignCode>> {
    const member = this.#member;
    if (member === null) return refuse("route_absent");
    const made: WorkRequest = Object.freeze({ id: drawn ?? drawRequestId(this.#randomness), ...request });
    const taken = await member.take(ctx, made);
    if (!taken.ok) return refuse(taken.code);
    return accept(made.id);
  }

  /** Draws a new proposal's id. */
  proposalId(): WorkProposalId {
    this.close();
    return drawProposalId(this.#randomness);
  }

  /** Draws a new request's id. */
  requestId(): WorkRequestId {
    this.close();
    return drawRequestId(this.#randomness);
  }

  // The hand-over is not tied to one request: the member's route keeps a request durably and hands it over in a later
  // call, after a restart too. So it checks that the request is in the form work makes, of a bound kind and for that
  // kind's receiving op; any other is a defect of the member's route.
  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  // canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
  async #handOverTo(
    ctx: CallContext,
    request: WorkRequest,
  ): Promise<Outcome<true, RunNotMembers | AssistantAbsent | ForeignCode>> {
    this.close();
    const handed = this.#made(request);
    // canon:xrdpye — A member's standing question that runs without a member's act only reads
    if (ctx.class !== "interface" || ctx.away) return refuse("run_not_members");
    const assistant = this.#assistant;
    if (assistant === null) return refuse("assistant_absent");
    const taken = await assistant.take(ctx, handed);
    return taken.ok ? accept(true) : refuse(taken.code);
  }

  /** Returns a frozen copy of a request work made, or throws: any other is a defect. */
  #made(request: unknown): WorkRequest {
    if (typeof request !== "object" || request === null) throw new TypeError("work: a request is made by askForWork");
    const { id, kind, receiver, ask, subject } = request as Partial<Record<keyof WorkRequest, unknown>>;
    const declared = typeof kind === "string" ? this.#kinds.get(kind as WorkKindName) : undefined;
    if (
      !parseWorkRequestId(id).ok ||
      declared === undefined ||
      receiver !== declared.receiver.name ||
      ask === undefined ||
      (subject !== null && typeof subject !== "string")
    )
      throw new TypeError("work: a request is made by askForWork, of a bound kind, for its receiving op");
    return Object.freeze({
      id: id as WorkRequestId,
      kind: declared.name,
      receiver: declared.receiver.name,
      ask: frozenCopy(ask as JsonValue),
      subject: subject as Id<string> | null,
    });
  }
}

/** Throws unless the route takes requests. */
function assertTakes(route: Route): void {
  if (typeof route.take !== "function") throw new TypeError("work: a route takes the requests it is given");
}

/** Throws where a route answered its hand-over with a promise: registration is synchronous, so nothing would await it.
 *  The promise's own failure is taken here, or it would be left unhandled beside the defect thrown. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
function assertNoPromise(answered: unknown): void {
  if (typeof answered !== "object" || answered === null || !("then" in answered)) return;
  Promise.resolve(answered).catch(() => undefined);
  throw new TypeError("work: the member's route keeps its hand-over at once, and answers no promise");
}

/** A package's hold at run time: the kernel and the package's kinds by name, both private. */
export class Hold {
  readonly #kernel: Kernel;
  readonly #owner: Owner;
  readonly #kinds: ReadonlyMap<WorkKindName, DeclaredKind>;

  constructor(kernel: Kernel, owner: Owner, kinds: ReadonlyMap<WorkKindName, DeclaredKind>) {
    this.#kernel = kernel;
    this.#owner = owner;
    this.#kinds = kinds;
    Object.freeze(this);
  }

  /** Returns the value as a package's hold, or throws: one not made by `bindWorkPackage` is a defect. */
  static of(value: unknown): Hold {
    if (typeof value === "object" && value !== null && #kernel in value) return value;
    throw new TypeError("work: a package's hold is made only by bindWorkPackage");
  }

  proposalId(): WorkProposalId {
    return this.#kernel.proposalId();
  }

  requestId(): WorkRequestId {
    return this.#kernel.requestId();
  }

  isMadeAbout(ctx: CallContext, made: Made, about: readonly string[] | null): boolean {
    return this.#kernel.isMadeAbout(ctx, made, about);
  }

  readsSeen(ctx: CallContext): ReturnType<RunReads["seen"]> {
    return this.#kernel.readsSeen(ctx);
  }
  overSeen(ctx: CallContext): (by: string) => boolean {
    return this.#kernel.overSeen(ctx);
  }

  registerForgetter(forget: WordsForgetter): Outcome<true, WordsForgetterRegistered> {
    return this.#kernel.registerForgetter(this.#owner, forget);
  }

  registerTaker(take: LeftWordsTaker): Outcome<true, LeftWordsRegistered> {
    return this.#kernel.registerTaker(this.#owner, take);
  }

  // The kernel closes at the first request, even one refused: startup ends when asking begins.
  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  async ask(
    ctx: CallContext,
    kind: DeclaredKind,
    ask: JsonValue,
    subject: Id<string> | null,
    drawn: WorkRequestId | undefined,
  ): Promise<Outcome<{ readonly request: WorkRequestId }, KindNotAsked | RouteAbsent | ForeignCode>> {
    this.#kernel.close();
    // canon:xrdpye — A member's standing question that runs without a member's act only reads
    if (ctx.away) throw new TypeError("work: nothing is asked for in a call made for a member who is away");
    if (drawn !== undefined && !parseWorkRequestId(drawn).ok)
      throw new TypeError("work: a request is asked for under an id that newRequestId drew");
    const own = this.#kinds.get(kind.name);
    if (own === undefined || !own.same(kind)) return refuse("kind_not_asked");
    const request = { kind: own.name, receiver: own.receiver.name, ask: frozenCopy(ask), subject };
    const made = await this.#kernel.ask(ctx, request, drawn);
    if (!made.ok) return refuse(made.code);
    return accept({ request: made.value });
  }
}

export function createWork(randomness: { fill(bytes: Uint8Array): void }): WorkKernel {
  return new Kernel(randomness) as unknown as WorkKernel;
}

export function bindWorkPackage(
  work: WorkKernel,
  owner: Owner,
  kinds: readonly WorkKind<JsonValue, JsonValue>[],
): Outcome<WorkHold, WorkPackageBound | WorkKindNotOwned | WorkKindTaken, { readonly heldBy?: Owner }> {
  const bound = Kernel.of(work).bind(owner, kinds);
  return bound.ok ? accept(bound.value as unknown as WorkHold) : bound;
}

export function newProposalId(hold: WorkHold): WorkProposalId {
  return Hold.of(hold).proposalId();
}

export function newRequestId(hold: WorkHold): WorkRequestId {
  return Hold.of(hold).requestId();
}

export function registerRoute(work: WorkKernel, route: Route): Outcome<true, RouteRegistered> {
  return Kernel.of(work).register(route);
}

export function registerRunQuestions(work: WorkKernel, questions: RunQuestions): Outcome<true, RunQuestionsRegistered> {
  return Kernel.of(work).registerQuestions(questions);
}

export function registerRunReads(work: WorkKernel, reads: RunReads): Outcome<true, RunReadsRegistered> {
  return Kernel.of(work).registerReads(reads);
}

export function registerWordsForgetter(
  hold: WorkHold,
  forget: WordsForgetter,
): Outcome<true, WordsForgetterRegistered> {
  return Hold.of(hold).registerForgetter(forget);
}

export const wordsForgetters = (work: WorkKernel): ReturnType<Kernel["forgetters"]> => Kernel.of(work).forgetters();

export const registerLeftWords = (hold: WorkHold, take: LeftWordsTaker): Outcome<true, LeftWordsRegistered> =>
  Hold.of(hold).registerTaker(take);

export const leftWordsTakers = (work: WorkKernel): ReturnType<Kernel["takers"]> => Kernel.of(work).takers();

export function isMadeAbout(hold: WorkHold, ctx: CallContext, made: Made, about: readonly string[] | null): boolean {
  return Hold.of(hold).isMadeAbout(ctx, made, about);
}

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export async function askForWork<Q extends JsonValue, P extends JsonValue>(
  hold: WorkHold,
  ctx: CallContext,
  kind: WorkKind<Q, P>,
  ask: Q,
  subject: Id<string> | null,
  request?: WorkRequestId,
): Promise<Outcome<{ readonly request: WorkRequestId }, KindNotAsked | RouteAbsent | ForeignCode>> {
  return await Hold.of(hold).ask(ctx, DeclaredKind.of(kind), ask, subject, request);
}

// A frozen copy of what is asked, so the request a route keeps does not change when the asking package changes what it
// asked, and the route cannot change it under another holder.
function frozenCopy(value: JsonValue): JsonValue {
  if (value === null || typeof value !== "object") return value;
  if (Array.isArray(value)) return Object.freeze(value.map(frozenCopy));
  const copy: { [key: string]: JsonValue } = {};
  // Defined, not assigned, so an own key `__proto__` stays a key and never sets the copy's prototype.
  for (const [key, item] of Object.entries(value))
    Object.defineProperty(copy, key, { value: frozenCopy(item), enumerable: true, writable: true, configurable: true });
  return Object.freeze(copy);
}
