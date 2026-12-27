// Helpers shared by the tests: package names, a call's context made through ops as the door makes one, a sample
// dimension's relationships, and a registry with that dimension registered.
import assert from "node:assert/strict";
import type { Id, Instant, ObjectTypeName, Outcome } from "@civicsmith/kernel-grammar";
import {
  admitCaller,
  type CallContext,
  createOps,
  registerClassResolver,
  registerSightProducer,
} from "@civicsmith/kernel-ops";
import { type PackageDeclaration, type PackageName, parseActor, parsePackageName } from "@civicsmith/kernel-store";
import {
  bindDimensionPackage,
  createDimensions,
  type DimensionDeclaration,
  type Dimensions,
  type DimensionsReader,
  dimensionsReader,
  type Grounds,
  type NeighboursAsk,
  type NeighboursPage,
  type NeighboursRead,
  type RelationshipId,
  type RelationshipKind,
  type RelationshipKindName,
  registerDimension,
} from "../contract.ts";

export function value<T, C extends string, D extends object>(outcome: Outcome<T, C, D>): T {
  if (!outcome.ok) assert.fail(`refused with ${outcome.code}`);
  return outcome.value;
}

/** Asserts a refusal's code and its detail, and nothing else. */
export function refusedWith<T, C extends string, D extends object>(
  outcome: Outcome<T, C, D>,
  expected: { readonly code: C } & Partial<D>,
  label?: string,
): void {
  assert.deepEqual(outcome.ok ? { ok: true } : outcome, { ok: false, ...expected }, label);
}

export const pkg = (name: string): PackageName => value(parsePackageName(`@civicsmith/${name}`));
export const id = (text: string) => text as Id<string>;
export const type = (name: string) => name as ObjectTypeName;
export const at = (text: string) => text as Instant;

export const declaration = (name: string): PackageDeclaration => ({
  name: pkg(name),
  scope: "meaning",
  tables: [],
  idKinds: [],
  dependsOn: [],
});

/** A call's context, admitted by an ops kernel whose resolver names every caller `ann`. */
export async function context(): Promise<CallContext> {
  const ops = createOps<never, never>({ now: () => Date.UTC(2026, 11, 21, 9, 30) });
  const ann = value(parseActor("ann"));
  value(
    registerClassResolver(ops, async () => ({
      ok: true,
      value: { caller: ann, class: "interface", actsFor: ann, session: null },
    })),
  );
  value(registerSightProducer(ops, () => ({ ok: true, value: { projects: [], skeleton: [], administers: false } })));
  return value(await admitCaller(ops, "session-ann"));
}

export const NODE = id("ENT-2026-0001");
export const OTHER = id("ENT-2026-0002");
export const AT = at("2026-06-01T12:00:00Z");

/** The sample dimension's kinds: a graded seat, a graded meeting attended (bound 3), and an ungraded hunch. */
export const KINDS: readonly RelationshipKind[] = [
  { name: "holds_seat", graded: true, hubBound: 1000 },
  { name: "attended", graded: true, hubBound: 3 },
  { name: "suspected_tie", graded: false, hubBound: 1000 },
];

/** The inquiry the sample's hunches are held in. */
export const INQUIRY = id("INQ-2026-0001");

export const GRADED: Grounds = { basis: { cites: [id("CAP-2026-0001")] }, grade: { scale: "connection", letter: "B" } };
export const HUNCH: Grounds = { basis: { cites: [] }, grade: null };

/** A relationship of the sample dimension, from the node to another, held through 2026 in UTC, as a read gives it; a
 *  hunch, in the sample's inquiry. */
export function relationship(
  relationshipId: string,
  kind: string,
  overrides: Record<string, unknown> = {},
): NeighboursPage["items"][number] {
  return {
    id: relationshipId as RelationshipId,
    from: NODE,
    to: OTHER,
    kind: kind as RelationshipKindName,
    owner: pkg("sample"),
    valid: { valid: { from: "2026-01-01", to: "2026-12-31", precision: "day", zone: "UTC" } },
    grounds: kind === "suspected_tie" ? HUNCH : GRADED,
    undeterminedAt: false,
    ...(kind === "suspected_tie" ? { inquiry: INQUIRY } : {}),
    ...overrides,
  } as NeighboursPage["items"][number];
}

export const page = (items: readonly unknown[], extra: Partial<NeighboursPage> = {}): NeighboursPage =>
  ({ items, next: null, hub: null, ...extra }) as NeighboursPage;

export const ask = (extra: Partial<NeighboursAsk> = {}): NeighboursAsk => ({
  node: NODE,
  kinds: null,
  at: AT,
  after: null,
  limit: 100,
  ...extra,
});

/** A registry with the sample dimension registered with the given read, and its reader. */
export function registryWith(
  read: NeighboursRead,
  extra: Partial<DimensionDeclaration> = {},
): {
  readonly registry: Dimensions;
  readonly reader: DimensionsReader;
} {
  const registry = createDimensions();
  const hold = value(bindDimensionPackage(registry, declaration("sample")));
  value(
    registerDimension(hold, {
      recordTypes: [type("seat")],
      relationshipKinds: KINDS,
      neighbours: read,
      removed: () => [],
      ...extra,
    }),
  );
  return { registry, reader: dimensionsReader(registry) };
}

/** A read that answers the one page given, whatever is asked. */
export const answering =
  (answer: NeighboursPage): NeighboursRead =>
  () => ({ ok: true, value: answer });
