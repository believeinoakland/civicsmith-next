// Helpers shared by the tests: unwrapping outcomes, callers admitted by an ops kernel, ops, kinds, a whole item of each
// class, and a catalog of one package.
import assert from "node:assert/strict";
import { type Id, type Instant, type Outcome, parseInstant } from "@civicsmith/kernel-grammar";
import {
  admitCaller,
  type CallContext,
  type CallerClass,
  createOps,
  declareOp,
  type Nature,
  type Op,
  type OpDescription,
  type ResolvedCaller,
  registerClassResolver,
  registerSightProducer,
  type Sight,
} from "@civicsmith/kernel-ops";
import {
  type AnyOp,
  bindItemPackage,
  createItemCatalog,
  declareItemKind,
  type Item,
  type ItemKind,
  type ItemKindSpec,
  type ItemPage,
  type ItemReader,
  type ItemsPatience,
  type ItemsRead,
  itemReader,
  type ProducerReading,
  type ReadItem,
  readItems,
  registerItemProducer,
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

export type Owner = OpDescription["owner"];
export const pkg = (name: string): Owner => `@civicsmith/${name}` as Owner;
export const OWNER: Owner = pkg("slice-action");
export const id = (text: string): Id<string> => text as Id<string>;
export const instant = (text: string): Instant => value(parseInstant(text));

// ---- callers ----

export const PROJECT = id("PRJ-2026-0001");
export const INVITED = id("PRJ-2026-0002");
export const HIDDEN = id("PRJ-2026-0003");

/** The context of a member's call: by default one who takes part in one project and is invited to another. */
export async function caller(
  name = "ada",
  sight: Sight = { projects: [PROJECT], skeleton: [INVITED], administers: false },
): Promise<CallContext> {
  const ops = createOps<never, never>({ now: () => Date.UTC(2026, 11, 22) });
  const resolved = {
    caller: name as ResolvedCaller["caller"],
    class: "interface" as const,
    actsFor: null,
    session: null,
  };
  value(registerClassResolver(ops, async () => ({ ok: true, value: resolved })));
  value(registerSightProducer(ops, () => ({ ok: true, value: sight })));
  return value(await admitCaller(ops, name));
}

// ---- ops ----

/** An op of the owner's: by default an act a member's session authors, which declares no kind of object. */
export function op(
  name: string,
  nature: Nature = "authored",
  classes: readonly CallerClass[] = ["interface"],
  target: string | null = null,
): AnyOp {
  const base = { owner: OWNER, name, classes, applies: "one" as const, target, dryRun: false };
  const parse = () => ({ ok: true as const, value: null });
  if (nature === "authored") {
    const weight = { rung: "reasoned" as const, neverUndone: false, effectOutside: false };
    return value(declareOp<null, "one", null, never, "authored">({ ...base, nature, weight, parse }));
  }
  return value(declareOp<null, "one", null, never, typeof nature>({ ...base, nature, parse })) as Op<
    null,
    null,
    never,
    Nature
  >;
}

export const ANSWER = op("reminder_answer");
export const DECLINE = op("reminder_decline");
export const LOOK = op("action_read", "look");

// ---- kinds ----

type Said = "said" | "detail" | "why" | "how";
const BASE = { owner: OWNER, aboutBody: false, machineWork: false, says: ["said", "detail", "why", "how"] as const };

/** The declaration of a To-do kind, with any part changed. */
export const toDoSpec = (changed: object = {}): ItemKindSpec<Said> => ({
  ...BASE,
  name: "reminder_due",
  id: "action-1",
  class: "to_do",
  resolves: [ANSWER, DECLINE],
  ...changed,
});

/** The declaration of a Noticed kind, with any part changed. */
export const noticedSpec = (changed: object = {}): ItemKindSpec<Said> => ({
  ...BASE,
  name: "reply_overdue",
  id: "action-2",
  class: "noticed",
  setAside: true,
  ...changed,
});

/** The declaration of a Status kind, with any part changed. */
export const statusSpec = (changed: object = {}): ItemKindSpec<Said> => ({
  ...BASE,
  name: "source_unreachable",
  id: "action-3",
  class: "status",
  ...changed,
});

export const TO_DO = value(declareItemKind(toDoSpec()));
export const NOTICED = value(declareItemKind(noticedSpec()));
export const STATUS = value(declareItemKind(statusSpec()));

// ---- items ----

const about = { kind: "action", id: "ACT-2026-0001", title: "Records request to the clerk" };

/** A whole item of a kind, addressed as its class may be and a Status item with an act, with any part changed. */
export function item(kind: ItemKind<Said>, changed: object = {}): Item {
  return {
    kind,
    key: "ACT-2026-0001/3",
    subject: about,
    instances: [],
    case: { kind: "project", id: PROJECT },
    summary: { code: "said", values: { day: "2026-12-01", late: 3, known: true, name: null } },
    detail: { code: "detail", values: {} },
    basis: { rests: [{ kind: "action", id: "ACT-2026-0001" }], derivation: null },
    door: null,
    options: kind === STATUS ? [{ op: LOOK, on: null }] : [],
    raised: { at: instant("2026-12-02T08:00:00Z") },
    deadline: null,
    addressed: kind === TO_DO ? "nobody_yet" : "all_who_see",
    ...changed,
  };
}

// ---- producers ----

export const page = (items: readonly Item[], next: string | null = null): { ok: true; value: ItemPage } => ({
  ok: true,
  value: { items, next },
});

/** The patience of a caller who waits for as long as a producer takes. */
export const PATIENT: ItemsPatience = new Promise(() => {});

/** A producer's read that always answers what is given, whatever its type. */
export const answering =
  (answer: unknown): ItemsRead =>
  async () =>
    answer as Awaited<ReturnType<ItemsRead>>;

/** A reader of a catalog with one package, its kinds, and one producer for each read given. */
export function readerOf(
  kinds: readonly ItemKind<string>[],
  producers: Readonly<Record<string, { raises: readonly ItemKind<string>[]; read: ItemsRead }>>,
): ItemReader {
  const catalog = createItemCatalog();
  const hold = value(bindItemPackage(catalog, OWNER, kinds));
  for (const [name, producer] of Object.entries(producers)) value(registerItemProducer(hold, { name, ...producer }));
  return itemReader(catalog);
}

/** The reading of one producer that raises a kind and gives an answer. */
export async function readingOf(kind: ItemKind<string>, answer: unknown, ctx?: CallContext): Promise<ProducerReading> {
  const reader = readerOf([kind], { only: { raises: [kind], read: answering(answer) } });
  const { producers } = value(await readItems(reader, ctx ?? (await caller()), 10, PATIENT));
  assert.ok(producers[0]);
  return producers[0];
}

/** One item as the feed reads it, or the failure its producer is named with. */
export async function read(kind: ItemKind<Said>, changed: object = {}, ctx?: CallContext): Promise<ReadItem | string> {
  const reading = await readingOf(kind, page([item(kind, changed)]), ctx);
  if (!reading.answered) return reading.failure;
  assert.ok(reading.items[0]);
  return reading.items[0];
}

/** One item as the feed reads it, where it must be answered. */
export async function readOne(kind: ItemKind<Said>, changed: object = {}, ctx?: CallContext): Promise<ReadItem> {
  const answered = await read(kind, changed, ctx);
  if (typeof answered === "string") assert.fail(`the producer failed with ${answered}`);
  return answered;
}
