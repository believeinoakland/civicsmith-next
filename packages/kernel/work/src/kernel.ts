// The work kernel: the asking packages bound to it with their kinds, the two routes, asking for work, and the
// hand-over by which a member gives a request to the assistant.
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OpDescription } from "@civicsmith/kernel-ops";
import type {
  AssistantAbsent,
  HandOver,
  KindNotAsked,
  Route,
  RouteAbsent,
  RouteRegistered,
  RunNotMembers,
  WorkHold,
  WorkKernel,
  WorkKind,
  WorkKindName,
  WorkKindNotOwned,
  WorkKindTaken,
  WorkPackageBound,
  WorkRequest,
  WorkRequestId,
} from "../contract.ts";
import { DeclaredKind, drawRequestId } from "./kinds.ts";
import { accept, refuse } from "./outcome.ts";

type Owner = OpDescription["owner"];
type MemberRouteOffered = Extract<Route, { readonly route: "member" }>;
type AssistantRouteOffered = Extract<Route, { readonly route: "assistant" }>;

/** The work kernel at run time. What it holds is set at startup and lives as long as the composition root holds it;
 *  it keeps no request. */
export class Kernel {
  readonly #randomness: { fill(bytes: Uint8Array): void };
  readonly packages: Set<Owner> = new Set();
  /** Every bound kind's owner, by the kind's name. */
  readonly kindOwners: Map<WorkKindName, Owner> = new Map();
  member: MemberRouteOffered | null = null;
  assistant: AssistantRouteOffered | null = null;
  /** The one hand-over, given to the member's route with every request. */
  readonly handOver: HandOver;
  // Set at the first request: from then on the packages and routes are fixed for the kernel's life.
  #closed = false;

  constructor(randomness: { fill(bytes: Uint8Array): void }) {
    this.#randomness = randomness;
    this.handOver = (ctx, request) => this.#handOver(ctx, request);
  }

  /** Returns the value as a work kernel, or throws: one not made by `createWork` is a defect. */
  static of(value: unknown): Kernel {
    if (value instanceof Kernel) return value;
    throw new TypeError("work: a work kernel is made only by createWork");
  }

  /** Throws once the first request has been made: a package bound or a route registered after that is a defect, as
   *  the kernel outlives the request that would change it. */
  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  assertOpen(): void {
    if (this.#closed)
      throw new TypeError("work: packages are bound and routes registered only before the first request");
  }

  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  async ask(ctx: CallContext, request: Omit<WorkRequest, "id">): Promise<Outcome<WorkRequestId, string>> {
    const member = this.member;
    if (member === null) return refuse<RouteAbsent>("route_absent");
    this.#closed = true;
    const made: WorkRequest = Object.freeze({ id: drawRequestId(this.#randomness), ...request });
    const taken = await member.take(ctx, made, this.handOver);
    if (!taken.ok) return refuse(taken.code);
    return accept(made.id);
  }

  // The hand-over is not tied to one request: the member's route may keep a request durably and hand it over in a
  // later call, through the hand-over given with any request.
  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  async #handOver(
    ctx: CallContext,
    request: WorkRequest,
  ): Promise<Outcome<true, RunNotMembers | AssistantAbsent | ForeignCode>> {
    if (ctx.class !== "interface") return refuse("run_not_members");
    const assistant = this.assistant;
    if (assistant === null) return refuse("assistant_absent");
    const taken = await assistant.take(ctx, request);
    return taken.ok ? accept(true) : refuse(taken.code);
  }
}

/** A package's hold at run time: the kernel, the package's name and its kinds by name. */
export class Hold {
  readonly kernel: Kernel;
  readonly owner: Owner;
  readonly kinds: ReadonlyMap<WorkKindName, DeclaredKind>;

  constructor(kernel: Kernel, owner: Owner, kinds: ReadonlyMap<WorkKindName, DeclaredKind>) {
    this.kernel = kernel;
    this.owner = owner;
    this.kinds = kinds;
    Object.freeze(this);
  }

  /** Returns the value as a package's hold, or throws: one not made by `bindWorkPackage` is a defect. */
  static of(value: unknown): Hold {
    if (value instanceof Hold) return value;
    throw new TypeError("work: a package's hold is made only by bindWorkPackage");
  }
}

export function createWork(randomness: { fill(bytes: Uint8Array): void }): WorkKernel {
  return new Kernel(randomness) as unknown as WorkKernel;
}

// Every check runs before anything is registered, so a refused binding leaves the kernel as it was.
export function bindWorkPackage(
  work: WorkKernel,
  owner: Owner,
  kinds: readonly WorkKind<JsonValue, JsonValue>[],
): Outcome<WorkHold, WorkPackageBound | WorkKindNotOwned | WorkKindTaken, { readonly heldBy?: Owner }> {
  const kernel = Kernel.of(work);
  kernel.assertOpen();
  if (kernel.packages.has(owner)) return refuse("work_package_bound");
  const own = new Map<WorkKindName, DeclaredKind>();
  for (const given of kinds) {
    const kind = DeclaredKind.of(given);
    if (kind.receiver.owner !== owner) return refuse("work_kind_not_owned");
    const heldBy = own.has(kind.name) ? owner : kernel.kindOwners.get(kind.name);
    if (heldBy !== undefined) return refuse("work_kind_taken", { heldBy });
    own.set(kind.name, kind);
  }
  kernel.packages.add(owner);
  for (const name of own.keys()) kernel.kindOwners.set(name, owner);
  return accept(new Hold(kernel, owner, own) as unknown as WorkHold);
}

export function registerRoute(work: WorkKernel, route: Route): Outcome<true, RouteRegistered> {
  const kernel = Kernel.of(work);
  kernel.assertOpen();
  if (route.route === "member") {
    if (kernel.member !== null) return refuse("route_registered");
    kernel.member = route;
  } else if (route.route === "assistant") {
    if (kernel.assistant !== null) return refuse("route_registered");
    kernel.assistant = route;
  } else {
    throw new TypeError("work: a route is the member's or the assistant's");
  }
  return accept(true);
}

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export async function askForWork<Q extends JsonValue, P extends JsonValue>(
  hold: WorkHold,
  ctx: CallContext,
  kind: WorkKind<Q, P>,
  ask: Q,
  subject: Id<string> | null,
): Promise<Outcome<{ readonly request: WorkRequestId }, KindNotAsked | RouteAbsent | ForeignCode>> {
  const held = Hold.of(hold);
  const asked = DeclaredKind.of(kind);
  const own = held.kinds.get(asked.name);
  if (own === undefined || !own.same(asked)) return refuse("kind_not_asked");
  const request = { kind: own.name, receiver: own.receiver.name, ask: frozenCopy(ask), subject };
  const made = await held.kernel.ask(ctx, request);
  if (!made.ok) return refuse(made.code as RouteAbsent | ForeignCode);
  return accept({ request: made.value });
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
