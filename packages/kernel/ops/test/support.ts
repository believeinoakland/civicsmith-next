// Helpers shared by the tests: a kernel with a resolver and a producer that stand for credentials' and authority's, the
// callers they resolve, packages bound to it, and ops declared for them.
import assert from "node:assert/strict";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type Actor, type PackageName, parseActor, parsePackageName } from "@civicsmith/kernel-store";
import {
  type Applies,
  admitCaller,
  bindOpsPackage,
  type CallContext,
  type CallerClass,
  createOps,
  declareOp,
  type ModelUse,
  type Nature,
  type Op,
  type OpSpec,
  type Ops,
  type PackageOps,
  type ResolvedCaller,
  registerAssistantGate,
  registerClassResolver,
  registerSightProducer,
  registerSourceKey,
  type SessionId,
  type Sight,
  shapes,
  type Weight,
} from "../contract.ts";

export function value<T, C extends string, D extends object>(outcome: Outcome<T, C, D>): T {
  if (!outcome.ok) assert.fail(`refused with ${outcome.code}`);
  return outcome.value;
}

export function refusedWith<T, C extends string, D extends object>(
  outcome: Outcome<T, C, D>,
  code: C,
  label?: string,
): void {
  assert.deepEqual(outcome.ok ? { ok: true } : { ok: false, code: outcome.code }, { ok: false, code }, label);
}

export const pkg = (name: string): PackageName => value(parsePackageName(`@civicsmith/${name}`));
export const actor = (name: string): Actor => value(parseActor(name));
export const id = (text: string) => text as Id<string>;

/** The resolver's own codes, as credentials would declare them. */
export type ResolverCode = "credential_unknown";
/** The producer's own codes, as authority would declare them. */
export type ProducerCode = "member_inactive";

/** A clock that stands still until a test moves it. */
export function testClock(start = Date.UTC(2026, 11, 21, 9, 30, 0, 250)) {
  let now = start;
  return {
    now: () => now,
    advance(milliseconds: number) {
      now += milliseconds;
    },
  };
}

/** The credentials the test resolver knows, by what is presented, and the caller each resolves to. `undefined`
 *  resolves to a stranger. */
export const CREDENTIALS: Readonly<Record<string, ResolvedCaller>> = {
  "session-ann": { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: "s-1" as SessionId },
  "session-bo": { caller: actor("bo"), class: "interface", actsFor: actor("bo"), session: "s-2" as SessionId },
  "ai-ann": { caller: actor("ai-1"), class: "assistant", actsFor: actor("ann"), session: null },
  "scheduler-key": { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null },
  "operator-token": { caller: actor("operator"), class: "operator", actsFor: null, session: null },
  "away-ann": { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: null, away: true },
  "sessionless-interface": { caller: actor("cy"), class: "interface", actsFor: actor("cy"), session: null },
  inactive: { caller: actor("dee"), class: "interface", actsFor: actor("dee"), session: "s-3" as SessionId },
  // A class no contract names yet, as one added later would reach the ops.
  "member-token": { caller: actor("eve"), class: "member_token" as CallerClass, actsFor: actor("eve"), session: null },
};

const STRANGER: ResolvedCaller = { caller: actor("stranger"), class: "stranger", actsFor: null, session: null };

/** Each member's sight, as the test producer gives it. */
export const SIGHTS: Readonly<Record<string, Sight>> = {
  ann: { projects: [id("PRJ-2026-0001")], skeleton: [id("PRJ-2026-0002")], administers: false },
  bo: { projects: [id("PRJ-2026-0002")], skeleton: [], administers: true },
};

export async function resolve(presented: unknown): Promise<Outcome<ResolvedCaller, ResolverCode>> {
  if (presented === undefined) return { ok: true, value: STRANGER };
  const found =
    typeof presented === "string" && Object.hasOwn(CREDENTIALS, presented) ? CREDENTIALS[presented] : undefined;
  return found === undefined ? { ok: false, code: "credential_unknown" } : { ok: true, value: found };
}

export function produce(caller: ResolvedCaller): Outcome<Sight, ProducerCode> {
  if (caller.caller === "dee") return { ok: false, code: "member_inactive" };
  if (caller.class === "operator" || caller.class === "scheduler")
    return { ok: true, value: { projects: "all", skeleton: [], administers: false } };
  const sight = caller.actsFor === null ? undefined : SIGHTS[caller.actsFor];
  return { ok: true, value: sight ?? { projects: [], skeleton: [], administers: false } };
}

export type TestOps = Ops<ResolverCode, ProducerCode>;

/** The key of caller sources the tests' kernels are given, as the composition root gives its binding's. */
export const SOURCE_KEY = "a test key of caller sources, long enough";

/** A kernel with the test resolver and producer and the key of caller sources registered, and its clock; with a gate
 *  that passes every call of the assistant's unless `gated` is false. */
export function readyOps(gated = true) {
  const clock = testClock();
  const ops = createOps<ResolverCode, ProducerCode>(clock);
  value(registerClassResolver(ops, resolve));
  value(registerSightProducer(ops, produce));
  value(registerSourceKey(ops, SOURCE_KEY));
  if (gated) value(registerAssistantGate(ops, () => ({ ok: true, value: true })));
  return { ops, clock };
}

/** Binds a package of that name in the head, depending on the packages named. */
export function bind(ops: TestOps, name: string, dependsOn: readonly string[] = []): PackageOps {
  return value(
    bindOpsPackage(ops, { name: pkg(name), scope: "head", tables: [], idKinds: [], dependsOn: dependsOn.map(pkg) }),
  );
}

/** The context the credential presented resolves to. */
export async function contextOf(ops: TestOps, presented: unknown): Promise<CallContext> {
  return value(await admitCaller(ops, presented));
}

/** The arguments the test ops take: a note's text. */
export type NoteArgs = { readonly text: string };
/** The test ops' own codes. */
export type NoteCode = "text_missing" | "note_locked" | "text_too_long";

export function parseNote(input: unknown): Outcome<NoteArgs, NoteCode> {
  if (typeof input !== "object" || input === null || typeof (input as { text?: unknown }).text !== "string")
    return { ok: false, code: "text_missing" };
  return { ok: true, value: { text: (input as { text: string }).text } };
}

/** The classes every test op admits unless it says otherwise. */
export const EVERY_CLASS: readonly CallerClass[] = ["interface", "assistant", "stranger", "scheduler", "operator"];

/** What the test ops tell a model. */
export const NOTE_USE: ModelUse = {
  purpose: "Read a note.",
  args: shapes.record("The note.", { text: shapes.text("The note's text.") }),
};

/** What a test may set on an op's declaration; the rest are defaults. */
export type OpOverrides = {
  readonly owner?: PackageName;
  readonly name?: string;
  readonly classes?: readonly CallerClass[];
  readonly weight?: Weight;
  readonly asksPassword?: boolean | ((args: NoteArgs) => boolean) | undefined;
  readonly applies?: Applies;
  readonly target?: string | null;
  readonly dryRun?: boolean;
  readonly parse?: (input: unknown) => Outcome<NoteArgs, NoteCode>;
};

/** Declares an op of the given nature from the defaults a test overrides: `notes`'s `note_read`, admitting every
 *  class, on one target of no kind, with no dry run. */
export function opOf<N extends Nature>(nature: N, overrides: OpOverrides = {}): Op<NoteArgs, JsonValue, NoteCode, N> {
  const spec = {
    owner: pkg("notes"),
    name: "note_read",
    classes: EVERY_CLASS,
    applies: "one",
    target: null,
    dryRun: false,
    parse: parseNote,
    model: NOTE_USE,
    nature,
    ...overrides,
  } as unknown as OpSpec<NoteArgs, NoteCode, N, "one">;
  return value(declareOp<NoteArgs, "one", JsonValue, NoteCode, N>(spec));
}

/** A reasoned weight, the lightest an authored test op takes. */
export const REASONED = { rung: "reasoned", neverUndone: false, effectOutside: false } as const;
/** An attested weight. */
export const ATTESTED = { rung: "attested", neverUndone: false, effectOutside: false } as const;
