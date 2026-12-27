// Helpers shared by the tests: small fake owners registered with `kernel/dimension` through its contract, a world
// where traverse is started over them with a package that calls its ops, and makers of relationships.
import assert from "node:assert/strict";
import { type Validity, validAt } from "@civicsmith/found-civil-time";
import {
  bindDimensionPackage,
  createDimensions,
  type Derivation,
  type DimensionsReader,
  derivedRelationshipId,
  dimensionsReader,
  type EndGrades,
  type Grade,
  type GradeLetter,
  type NeighboursAsk,
  type NeighboursCursor,
  type RederiveAsk,
  type Relationship,
  type RelationshipId,
  type RelationshipKind,
  type RelationshipKindName,
  type RelationshipsRemovedRead,
  registerDimension,
} from "@civicsmith/kernel-dimension";
import type { Id, Instant, JsonValue, ObjectTypeName, Outcome } from "@civicsmith/kernel-grammar";
import {
  admitCaller,
  bindOpsPackage,
  type CallContext,
  type CallerClass,
  call,
  createOps,
  type Nature,
  type Op,
  registerAssistantGate,
  registerClassResolver,
  registerSightProducer,
} from "@civicsmith/kernel-ops";
import { type PackageDeclaration, type PackageName, parseActor, parsePackageName } from "@civicsmith/kernel-store";
import { startTraverse, TRAVERSE_PACKAGE, type Traverse } from "../contract.ts";

export function value<T, C extends string, D extends object>(outcome: Outcome<T, C, D>): T {
  if (!outcome.ok) assert.fail(`refused with ${outcome.code}`);
  return outcome.value;
}

export const pkg = (name: string): PackageName => value(parsePackageName(`@civicsmith/${name}`));
export const id = (text: string) => text as Id<string>;
export const at = (text: string) => text as Instant;
export const kind = (name: string) => name as RelationshipKindName;

/** The moment every walk is asked at unless a test says otherwise. */
export const AT = at("2026-06-01T12:00:00Z");

/** A validity from one day to another, inclusive, in UTC; `null` leaves an end unstated. */
export const days = (from: string | null, to: string | null): Validity => ({
  valid: { from, to, precision: "day", zone: "UTC" },
});

/** A relationship as a fake owner holds it, before it is answered: its id, kind, ends, validity, grade letter (for a
 *  graded kind), ends' letters, citations, the project it is seen in (absent: seen by every caller) and derivation. */
export type Held = {
  readonly id: string;
  readonly kind: string;
  readonly from: string;
  readonly to: string;
  readonly valid?: Validity;
  readonly letter?: GradeLetter | null;
  readonly ends?: readonly [GradeLetter, GradeLetter];
  readonly cites?: readonly string[];
  readonly project?: string;
  readonly derivation?: Derivation;
  /** The inquiry that holds a hunch, in which alone it is answered. */
  readonly inquiry?: string;
  /** Held at all times: answered timeless, its validity stating no bound. */
  readonly timeless?: boolean;
};

/** A relationship of a fake owner's kind between two nodes. */
export const held = (
  relationshipId: string,
  kindName: string,
  from: string,
  to: string,
  extra: Partial<Held> = {},
) => ({
  id: relationshipId,
  kind: kindName,
  from,
  to,
  ...extra,
});

const connection = (letter: GradeLetter | null): Grade => ({ scale: "connection", letter });

/** A fake owner: its kinds, what it holds, the most it answers in one page, and what it was asked. */
export type Owner = {
  /** What it tells went of the relationships at a node; absent where it tells nothing. */
  readonly removed?: RelationshipsRemovedRead;
  readonly name: string;
  readonly kinds: readonly RelationshipKind[];
  readonly holds: readonly Held[];
  readonly pageSize?: number;
  /** Answers a refusal with this code instead of a page. */
  readonly refuses?: string;
  /** Replaces the owner's page answer, given the ask. */
  readonly answer?: (ask: NeighboursAsk) => unknown;
  /** What its re-derivation answers, given the ask; absent, it derives what it holds. */
  readonly rederives?: (ask: RederiveAsk) => Outcome<Relationship | null, string>;
};

/** The relationship a fake owner answers for what it holds. */
function answered(owner: Owner, item: Held, undetermined: boolean): Relationship {
  const declared = owner.kinds.find((k) => k.name === item.kind);
  const graded = declared?.graded ?? true;
  const grade = graded ? connection(item.letter === undefined ? "B" : item.letter) : null;
  let ends: EndGrades | undefined;
  if (graded && item.ends !== undefined) {
    const [from, to] = [connection(item.ends[0]), connection(item.ends[1])];
    ends = { from, to, weaker: item.ends[0] <= item.ends[1] ? to : from };
  }
  return {
    id: item.id as RelationshipId,
    from: id(item.from),
    to: id(item.to),
    kind: kind(item.kind),
    owner: pkg(owner.name),
    valid: item.timeless === true ? days(null, null) : (item.valid ?? days("2026-01-01", "2026-12-31")),
    ...(item.timeless === true ? { timeless: true as const } : {}),
    grounds: { basis: { cites: (item.cites ?? []).map(id) }, grade, ...(ends === undefined ? {} : { ends }) },
    undeterminedAt: undetermined,
    ...(item.derivation === undefined ? {} : { derivation: item.derivation }),
    ...(item.inquiry === undefined ? {} : { inquiry: id(item.inquiry) }),
  };
}

/** A fake owner's read: the relationships it holds at the node, of the kinds asked, holding or undetermined at the
 *  moment, that the call's sight allows, hunches only of the inquiry asked; a hub where a kind's set passes its bound; pages of at most its page size. */
function readOf(owner: Owner, log: NeighboursAsk[]) {
  return (ctx: CallContext, ask: NeighboursAsk): Outcome<unknown, never> => {
    log.push(ask);
    if (owner.refuses !== undefined) return { ok: false, code: owner.refuses as never };
    if (owner.answer !== undefined) return { ok: true, value: owner.answer(ask) };
    const sight = ctx.sight.projects;
    const asked = ask.kinds ?? owner.kinds.map((k) => kind(k.name));
    const matching: Relationship[] = [];
    for (const item of owner.holds) {
      if (!asked.includes(kind(item.kind)) || (item.from !== ask.node && item.to !== ask.node)) continue;
      if (item.inquiry !== undefined && item.inquiry !== ask.inquiry) continue;
      if (item.project !== undefined && sight !== "all" && !sight.includes(id(item.project))) continue;
      const holds =
        ask.at === null || item.timeless === true
          ? "in"
          : validAt(item.valid ?? days("2026-01-01", "2026-12-31"), ask.at);
      if (holds === "out") continue;
      matching.push(answered(owner, item, holds !== "in"));
    }
    for (const name of asked) {
      const bound = owner.kinds.find((k) => k.name === name)?.hubBound ?? 0;
      if (matching.filter((item) => item.kind === name).length > bound)
        return { ok: true, value: { items: [], next: null, hub: { setSize: matching.length } } };
    }
    matching.sort((a, b) => (a.id < b.id ? -1 : 1));
    const start = ask.after === null ? 0 : Number(ask.after);
    const size = Math.min(ask.limit, owner.pageSize ?? ask.limit);
    const end = start + size;
    const next = end < matching.length ? (String(end) as NeighboursCursor) : null;
    return { ok: true, value: { items: matching.slice(start, end), next, hub: null } };
  };
}

/** A derived relationship a fake owner holds: its id made from its kind, ends and derivation. */
export function derived(kindName: string, from: string, to: string, derivation: Derivation, extra: Partial<Held> = {}) {
  return held(derivedRelationshipId(kind(kindName), id(from), id(to), derivation), kindName, from, to, {
    derivation,
    ...extra,
  });
}

const declaration = (name: string, dependsOn: readonly PackageName[] = []): PackageDeclaration => ({
  name: pkg(name),
  scope: "meaning",
  tables: [],
  idKinds: [],
  dependsOn,
});

/** A world: the fake owners registered, traverse started over them, and a package that depends on traverse; every
 *  caller admitted as `ann` with the class and projects given. */
export function world(owners: readonly Owner[]) {
  const registry = createDimensions();
  const asked = new Map<string, NeighboursAsk[]>();
  /** Registers one fake owner with the registry, at any time. */
  function register(owner: Owner): void {
    const log: NeighboursAsk[] = [];
    asked.set(owner.name, log);
    const derives = owner.kinds.some((k) => k.class === "derived");
    value(
      registerDimension(value(bindDimensionPackage(registry, declaration(owner.name))), {
        recordTypes: [`${owner.name.replaceAll("-", "_")}_record` as ObjectTypeName],
        relationshipKinds: owner.kinds,
        neighbours: readOf(owner, log) as never,
        rederive: derives ? (rederiveOf(owner) as never) : null,
        removed: owner.removed ?? (() => []),
      }),
    );
  }
  for (const owner of owners) register(owner);
  const reader: DimensionsReader = dimensionsReader(registry);
  const ops = createOps<never, never>({ now: () => Date.UTC(2026, 11, 21, 9, 30) });
  const held = value(bindOpsPackage(ops, TRAVERSE_PACKAGE));
  const desk = value(bindOpsPackage(ops, declaration("desk", [TRAVERSE_PACKAGE.name])));
  const traverse: Traverse = value(startTraverse(held, reader));
  let admitted: { readonly class: CallerClass; readonly projects: readonly string[] } = {
    class: "interface",
    projects: [],
  };
  const ann = value(parseActor("ann"));
  value(
    registerClassResolver(ops, async () => ({
      ok: true,
      value: { caller: ann, class: admitted.class, actsFor: ann, session: null },
    })),
  );
  value(registerAssistantGate(ops, () => ({ ok: true, value: true })));
  value(
    registerSightProducer(ops, () => ({
      ok: true,
      value: { projects: admitted.projects.map(id), skeleton: [], administers: false },
    })),
  );

  /** A call's context for `ann`, as the class and seeing the projects given. */
  async function context(caller: CallerClass = "interface", projects: readonly string[] = []): Promise<CallContext> {
    admitted = { class: caller, projects };
    return value(await admitCaller(ops, "session-ann"));
  }

  /** Calls one of traverse's ops through `call`, as a dependent package does. */
  async function act<A, T extends JsonValue, C extends string, N extends Nature>(
    ctx: CallContext,
    op: Op<A, T, C, N>,
    args: unknown,
  ) {
    return call(desk, ctx, op, args as A);
  }

  return { reader, traverse, held, ops, asked, register, context, act };
}

/** A fake owner's re-derivation: what it holds of the kind between the ends with the derivation, or none. */
function rederiveOf(owner: Owner) {
  return (_ctx: CallContext, ask: RederiveAsk): Outcome<Relationship | null, string> => {
    if (owner.rederives !== undefined) return owner.rederives(ask);
    const found = owner.holds.find(
      (item) =>
        item.kind === ask.kind &&
        item.from === ask.from &&
        item.to === ask.to &&
        item.derivation?.method === ask.derivation.method &&
        item.derivation?.asOf === ask.derivation.asOf,
    );
    return { ok: true, value: found === undefined ? null : answered(owner, found, false) };
  };
}

/** The hops' ids of a path, joined. */
export const ids = (path: { readonly hops: readonly { readonly id: string }[] }) =>
  path.hops.map((hop) => hop.id).join(">");

/** Asserts a refusal's code and its detail, and nothing else. */
export function refusedWith<T, C extends string, D extends object>(
  outcome: Outcome<T, C, D>,
  expected: { readonly code: string } & Partial<D>,
  label?: string,
): void {
  assert.deepEqual(outcome.ok ? { ok: true } : outcome, { ok: false, ...expected }, label);
}
