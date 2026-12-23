// What registers puts before members, each worked out at each read: a reading or a count that ended, something that
// paused because its member left, new entries an alert service told of, and a service that does not answer.
import { captureAddress } from "@civicsmith/intake-capture";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import {
  type Addressed,
  type AnyOp,
  declareItemKind,
  type Item,
  type ItemAct,
  type ItemKind,
  type ItemKindSpec,
  type ItemPage,
  type ItemProducerSpec,
  type ItemRef,
} from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type {
  AlertCameCode,
  AlertsUnreadCode,
  ImportEndedCode,
  REGISTERS_ITEMS as Kinds,
  ReadingCut,
  StandingPausedCode,
} from "../contract.ts";
import { pageOfDocket, SILENT_MS } from "./alerting.ts";
import {
  connectAlerts,
  importRegister,
  readImportAgain,
  readingRows,
  readPlan,
  searchRegisters,
  setWatched,
  stopAlert,
  stopReading,
  TARGET,
  takeOverStanding,
} from "./declare.ts";
import { describe } from "./describing.ts";
import { isAbandoned, isPausedReading } from "./importing.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { ownSession, seesRow } from "./sight.ts";
import { asked, type RegistersState } from "./state.ts";
import { ALERT, CAME, COUNTING, IMPORT, PLAN, READING, SERVICE } from "./tables.ts";
import { at, jsonOrNull, pageOf, textOrNull, WEEK } from "./values.ts";
import { behindOf, hasEnded } from "./watching.ts";

const kind = <C extends string>(spec: Omit<ItemKindSpec<C>, "owner" | "machineWork">): ItemKind<C> =>
  must(
    declareItemKind<C>({ ...spec, owner: PACKAGE_NAME, machineWork: false } as ItemKindSpec<C>),
    `the kind of item ${spec.name}`,
  );

// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
export const IMPORT_ENDED = kind<ImportEndedCode>({
  name: "register_import_ended",
  id: "registers-1",
  aboutBody: false,
  class: "status",
  says: [
    "ready",
    "counted",
    "cut",
    "source",
    "file_changed",
    "headings_changed",
    "register_changed",
    "source_whole",
    "held_from_use",
    "stopped",
  ],
} as never);
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const STANDING_PAUSED = kind<StandingPausedCode>({
  name: "register_standing_paused",
  id: "registers-2",
  aboutBody: false,
  class: "to_do",
  resolves: [takeOverStanding, stopReading, setWatched, stopAlert],
  says: ["import", "alert", "member_gone"],
} as never);
// canon:k96jgc — Following watches and captures, and never says what a change means
export const ALERT_CAME = kind<AlertCameCode>({
  name: "register_alert_came",
  id: "registers-3",
  aboutBody: false,
  class: "noticed",
  setAside: true,
  says: ["new_entries", "by_the_service"],
} as never);
export const ALERTS_UNREAD = kind<AlertsUnreadCode>({
  name: "register_alerts_unread",
  id: "registers-4",
  aboutBody: false,
  class: "status",
  says: ["key_refused", "unreachable"],
} as never);

export const REGISTERS_ITEMS: typeof Kinds = Object.freeze([
  IMPORT_ENDED,
  STANDING_PAUSED,
  ALERT_CAME,
  ALERTS_UNREAD,
] as const);

// ---- the parts of an item ----

const refOf = (id: string): ItemRef => ({ kind: TARGET, id });
const option = (op: unknown, on: ItemRef | null = null): ItemAct<AnyOp> => ({ op: op as AnyOp, on });
const only = (member: Actor): Addressed => [{ to: "member", member }];

type Values = Readonly<Record<string, string | number | boolean | null>>;
const words = <C extends string>(code: C, values: Values = {}) => ({ code, values });
type Words<C extends string> = ReturnType<typeof words<C>>;

const itemOf = <C extends string>(given: {
  readonly kind: ItemKind<C>;
  readonly key: string;
  readonly on: string;
  readonly title: string | null;
  readonly project: string | null;
  readonly says: Words<C>;
  readonly detail?: Words<C>;
  readonly how?: Words<C>;
  readonly options: readonly ItemAct<AnyOp>[];
  readonly at: string;
  readonly addressed: Addressed;
}): Item =>
  ({
    kind: given.kind,
    key: given.key,
    subject: { ...refOf(given.on), title: given.title },
    instances: [],
    case: given.project === null ? null : { kind: "project", id: given.project as Id<string> },
    summary: given.says,
    detail: given.detail ?? given.says,
    basis: {
      rests: [refOf(given.on)],
      derivation: given.how === undefined ? null : { shown: true, how: given.how },
    },
    door: null,
    options: given.options,
    raised: { at: given.at as Instant },
    deadline: null,
    addressed: given.addressed,
  }) as unknown as Item;

type Maker = (state: RegistersState, ctx: CallContext) => Iterable<Item>;
const nameOf = (state: RegistersState, register: unknown): string | null =>
  describe(state, String(register))?.name ?? null;

// ---- a reading or a count ended ----

// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
function* endedOnes(state: RegistersState, ctx: CallContext): Generator<Item> {
  for (const row of state.rows(
    sql`SELECT r.*, i.project FROM ${READING} r JOIN ${IMPORT} i ON i.import = r.import WHERE r.as_member = ${ctx.caller} AND r.because = 'member_asked' AND r.doing IN ('done', 'cut') ORDER BY r.reading`,
  )) {
    const cut = jsonOrNull<ReadingCut>(row.cut);
    // Who stopped it knows that it ended.
    if (!seesRow(ctx, row) || (cut?.why === "stopped" && cut.by === ctx.caller)) continue;
    const id = String(row.import);
    const counts = jsonOrNull<Values>(row.counts) ?? {};
    yield itemOf<ImportEndedCode>({
      kind: IMPORT_ENDED,
      key: `${id}:${String(row.id)}`,
      on: id,
      title: nameOf(state, row.register),
      project: textOrNull(row.project),
      says: cut === null ? words("ready", { ...counts, bytesKept: null }) : words("cut"),
      ...(cut === null ? {} : { detail: words(cut.why, cut.why === "source" ? { code: cut.code } : {}) }),
      options:
        cut === null
          ? [option(searchRegisters), option(readingRows, refOf(id))]
          : [option(readImportAgain, refOf(id)), option(searchRegisters)],
      at: String(row.ended),
      addressed: only(ctx.caller),
    });
  }
  for (const row of state.rows(
    sql`SELECT r.*, p.plan, p.project FROM ${PLAN} p JOIN ${COUNTING} r ON r.reading = p.reading WHERE p.by = ${ctx.caller} AND p.made_ms > ${state.now() - WEEK} AND r.doing IN ('done', 'cut') ORDER BY r.reading`,
  )) {
    const cut = jsonOrNull<ReadingCut>(row.cut);
    if (!seesRow(ctx, row) || cut?.why === "stopped") continue;
    const plan = String(row.plan);
    yield itemOf<ImportEndedCode>({
      kind: IMPORT_ENDED,
      key: plan,
      on: plan,
      title: nameOf(state, row.register),
      project: textOrNull(row.project),
      says: cut === null ? words("counted") : words("cut"),
      ...(cut === null ? {} : { detail: words(cut.why, cut.why === "source" ? { code: cut.code } : {}) }),
      options: [option(readPlan, refOf(plan)), option(importRegister, refOf(plan))],
      at: String(row.ended),
      addressed: only(ctx.caller),
    });
  }
}

// ---- something paused ----

/** Whom a paused thing of a project is put before: its owners who are active; of no project, nobody yet. */
function ownersOf(state: RegistersState, project: string | null): Addressed {
  const owners = project === null ? null : asked(() => state.given.owners(project as Id<string>));
  return owners === null || owners.active.length === 0
    ? ("nobody_yet" as unknown as Addressed)
    : (owners.active.map((member) => ({ to: "member", member })) as unknown as Addressed);
}

// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
function* pausedOnes(state: RegistersState, ctx: CallContext): Generator<Item> {
  for (const row of state.rows(sql`SELECT * FROM ${IMPORT} ORDER BY seq`)) {
    if (!seesRow(ctx, row) || !isAbandoned(state, ctx, row)) continue;
    const id = String(row.import);
    const on = refOf(id);
    const behind = behindOf(state, row);
    yield itemOf<StandingPausedCode>({
      kind: STANDING_PAUSED,
      key: `${id}:${behind.member}:${behind.since}`,
      on: id,
      title: nameOf(state, row.register),
      project: textOrNull(row.project),
      says: words("import"),
      detail: words("member_gone", { member: behind.member }),
      options: [option(takeOverStanding, on), option(isPausedReading(state, row) ? stopReading : setWatched, on)],
      at: behind.since,
      addressed: ownersOf(state, textOrNull(row.project)),
    });
  }
  for (const row of state.rows(sql`SELECT * FROM ${ALERT} WHERE state = 'standing' ORDER BY seq`)) {
    const behind = behindOf(state, row);
    if (!seesRow(ctx, row) || hasEnded(state, row) || behind.active === true) continue;
    const id = String(row.alert);
    yield itemOf<StandingPausedCode>({
      kind: STANDING_PAUSED,
      key: `${id}:${behind.member}:${behind.since}`,
      on: id,
      title: String(row.identifier),
      project: textOrNull(row.project),
      says: words("alert"),
      detail: words("member_gone", { member: behind.member }),
      options: [option(takeOverStanding, refOf(id)), option(stopAlert, refOf(id))],
      at: behind.since,
      addressed: ownersOf(state, textOrNull(row.project)),
    });
  }
}

// ---- alerts ----

// canon:yhdy2t — One check across many instances is one item with many instances
function* cameOnes(state: RegistersState, ctx: CallContext): Generator<Item> {
  for (const row of state.rows(
    sql`SELECT c.*, a.project, a.behind, a.service, a.identifier FROM ${CAME} c JOIN ${ALERT} a ON a.alert = c.alert ORDER BY c.came`,
  )) {
    const isTeams = row.project !== null;
    if (!seesRow(ctx, row) || (!isTeams && row.behind !== ctx.caller)) continue;
    const id = String(row.alert);
    yield itemOf<AlertCameCode>({
      kind: ALERT_CAME,
      key: `${id}:${row.came}`,
      on: id,
      title: String(row.identifier),
      project: textOrNull(row.project),
      says: words("new_entries", {
        entries: Number(row.entries),
        newest: textOrNull(row.newest),
        address: pageOfDocket(row),
      }),
      how: words("by_the_service", { service: String(row.service) }),
      options: [option(captureAddress)],
      at: String(row.at),
      addressed: isTeams ? "all_who_see" : only(ctx.caller),
    });
  }
}

// canon:m3nb22 — A count is a disclosure
function* unreadOnes(state: RegistersState, ctx: CallContext): Generator<Item> {
  for (const service of state.rows(sql`SELECT * FROM ${SERVICE}`)) {
    const isSilent = service.silent_ms !== null && Number(service.silent_ms) + SILENT_MS <= state.now();
    const code = service.refused_at !== null ? "key_refused" : isSilent ? "unreachable" : null;
    if (code === null) continue;
    const since = code === "key_refused" ? String(service.refused_at) : at(Number(service.silent_ms));
    for (const row of state.rows(
      sql`SELECT * FROM ${ALERT} WHERE service = ${service.service ?? null} AND state = 'standing' AND behind = ${ctx.caller} ORDER BY seq`,
    )) {
      if (!seesRow(ctx, row) || hasEnded(state, row)) continue;
      const id = String(row.alert);
      yield itemOf<AlertsUnreadCode>({
        kind: ALERTS_UNREAD,
        key: `${id}:${code}:${since}`,
        on: id,
        title: String(row.identifier),
        project: textOrNull(row.project),
        says: words(code, { service: String(service.service) }),
        options: [option(connectAlerts)],
        at: since,
        addressed: only(ctx.caller),
      });
    }
  }
}

// ---- the producers ----

const POSITION = "position_malformed" as string as ForeignCode;

/** A producer that works its items out anew at each read, the position being the last item's own key. */
const producer = (state: RegistersState, name: string, of: ItemKind<string>, make: Maker): ItemProducerSpec => ({
  name,
  raises: [of],
  read: async (ctx, after, limit): Promise<Outcome<ItemPage, ForeignCode>> => {
    if (!ownSession(ctx)) return accept({ items: [], next: null });
    const items = [...make(state, ctx)];
    const start = after === null ? 0 : items.findIndex(({ key }) => key === after) + 1;
    if (after !== null && start === 0) return refuse(POSITION);
    return accept(
      pageOf(
        items.slice(start),
        limit,
        (item) => item,
        ({ key }) => key,
      ),
    );
  },
});

export const producersOf = (state: RegistersState): readonly ItemProducerSpec[] => [
  producer(state, "registers_ended", IMPORT_ENDED as ItemKind<string>, endedOnes),
  producer(state, "registers_paused", STANDING_PAUSED as ItemKind<string>, pausedOnes),
  producer(state, "registers_alert_came", ALERT_CAME as ItemKind<string>, cameOnes),
  producer(state, "registers_alerts_unread", ALERTS_UNREAD as ItemKind<string>, unreadOnes),
];
