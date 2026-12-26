// What members are told: that a reading or a count of theirs ended, that something paused since its member left, that a
// service has new entries, and that one refuses the key or doesn't answer. Each is worked out at every reading of the
// queue, under the caller's own sight, and each kind has one function here that says who is told.

import { captureAddress } from "@civicsmith/intake-gathering";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import {
  type Addressed,
  type AnyOp,
  declareItemKind,
  type Item,
  type ItemAct,
  type ItemKind,
  type ItemProducerSpec,
  type ItemRef,
  type ItemWords,
} from "@civicsmith/kernel-notice";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { registerOf } from "@civicsmith/slice-register-list";
import { keptOf, type ReadingId, searchRegisters } from "@civicsmith/slice-registers";
import type * as C from "../contract.ts";
import { connectionOf } from "./alerting.ts";
import { alertsStanding, toldOf } from "./alerts.ts";
import { HOST } from "./courtlistener.ts";
import {
  connectAlerts,
  importRegister,
  PACKAGE_NAME,
  readImportAgain,
  readingRows,
  readPlan,
  setWatched,
  stopAlert,
  stopReading,
  takeOverStanding,
} from "./declare.ts";
import { lastRunOf, type Run, type RunKind, runOf } from "./runs.ts";
import { importHeld, inSession, type State, sees } from "./state.ts";
import { ALERT, COUNT, IMPORT, READING } from "./tables.ts";
import { accept, must } from "./values.ts";
import { watchedNow } from "./watching.ts";

// ---- the kinds ----

const READING_ENDS = [
  "source",
  "file_changed",
  "headings_changed",
  "register_changed",
  "source_whole",
  "period_unconfirmed",
  "held_from_use",
  "stopped",
] as const satisfies readonly C.ReadingCut["why"][];
const shared = { owner: PACKAGE_NAME, aboutBody: false, machineWork: false } as const;
// An `id` is never given to another kind: what members did with items is kept under it.
export const IMPORT_ENDED: typeof C.IMPORT_ENDED = must(
  declareItemKind<C.ImportEndedCode>({
    ...shared,
    name: "register_import_ended",
    id: "register-imports-1",
    says: ["ready", "counted", "cut", ...READING_ENDS],
    class: "status",
  }),
  "the kind of item for a reading that ended",
);
export const STANDING_PAUSED: typeof C.STANDING_PAUSED = must(
  declareItemKind<C.StandingPausedCode>({
    ...shared,
    name: "register_standing_paused",
    id: "register-imports-2",
    says: ["import", "alert", "member_gone"],
    class: "to_do",
    resolves: [takeOverStanding, stopReading, setWatched, stopAlert],
  }),
  "the kind of item for something paused",
);
export const ALERT_CAME: typeof C.ALERT_CAME = must(
  declareItemKind<C.AlertCameCode>({
    ...shared,
    name: "register_alert_came",
    id: "register-imports-3",
    says: ["new_entries", "by_the_service"],
    class: "noticed",
    setAside: true,
  }),
  "the kind of item for new entries",
);
export const ALERTS_UNREAD: typeof C.ALERTS_UNREAD = must(
  declareItemKind<C.AlertsUnreadCode>({
    ...shared,
    name: "register_alerts_unread",
    id: "register-imports-4",
    says: ["key_refused", "unreachable"],
    class: "status",
  }),
  "the kind of item for alerts that don't run",
);
export const REGISTERS_ITEMS: typeof C.REGISTERS_ITEMS = Object.freeze([
  IMPORT_ENDED,
  STANDING_PAUSED,
  ALERT_CAME,
  ALERTS_UNREAD,
] as const);

// ---- an item ----

const bearsOn = (project: string | null) =>
  project === null ? null : { kind: "project" as const, id: project as Id<string> };
const toMember = (ctx: CallContext): Addressed => [{ to: "member", member: ctx.caller }];
type Saying<K extends string> = {
  readonly key: string;
  readonly about: ItemRef;
  readonly project: string | null;
  readonly summary: ItemWords<K>;
  readonly detail?: ItemWords<K>;
  readonly acts: readonly AnyOp[];
  readonly raised: { readonly at: Instant } | { readonly at: null; readonly why: K };
  readonly addressed: Addressed;
  readonly instances?: readonly ItemRef[];
};
function itemOf<K extends string>(kind: ItemKind<K>, one: Saying<K>): Item<K> {
  const [first, ...options] = one.acts.map((op): ItemAct<AnyOp> => ({ op, on: null }));
  return {
    kind,
    key: one.key,
    subject: { ...one.about, title: null },
    instances: (one.instances ?? []).map((ref) => ({ ...ref, title: null })),
    case: bearsOn(one.project),
    summary: one.summary,
    detail: one.detail ?? one.summary,
    basis: { rests: [one.about], derivation: null },
    door: first === undefined ? null : [first],
    options,
    raised: one.raised,
    deadline: null,
    addressed: one.addressed,
  };
}
const nameOf = (state: State, ctx: CallContext, register: string): string | null =>
  registerOf(state.given.list, ctx, register)?.name ?? null;

// ---- a reading or a count that ended ----

/** Told to the member who began it, or has taken it over, while they see whose it is. */
function ended(state: State, ctx: CallContext): readonly Item<C.ImportEndedCode>[] {
  if (!inSession(ctx)) return [];
  const runsOf = (kind: RunKind): readonly Run[] => {
    const table = kind === "reading" ? READING : COUNT;
    return state
      .rows(
        sql`SELECT run FROM ${table} WHERE by_actor = ${ctx.caller} AND because = 'member_asked' AND ended IS NOT NULL`,
      )
      .flatMap(({ run }) => runOf(state, kind, String(run)) ?? []);
  };
  return [...runsOf("reading"), ...runsOf("count")].flatMap((run) => {
    const { cut } = run;
    if (run.ended === null || !sees(ctx, run.project) || cut?.why === "member_gone") return [];
    const isReading = run.kind === "reading";
    const register = nameOf(state, ctx, run.register);
    const { added, changed } = isReading
      ? keptOf(state.given.registers, run.run as ReadingId)
      : { added: null, changed: null };
    const code = cut !== null ? "cut" : isReading ? "ready" : "counted";
    const values = { register, reading: isReading ? run.run : null, added, changed };
    return [
      itemOf(IMPORT_ENDED, {
        key: run.run,
        about: { kind: isReading ? "register_import" : "register_plan", id: run.owner },
        project: run.project,
        summary: { code, values },
        detail: { code: cut === null ? code : cut.why, values },
        acts: !isReading
          ? [readPlan, importRegister]
          : cut === null
            ? [searchRegisters, readingRows]
            : [readImportAgain, searchRegisters, readingRows],
        raised: { at: run.ended },
        addressed: toMember(ctx),
      }),
    ];
  });
}

// ---- something paused ----

/** Told, of a project, to whoever sees it, and addressed to its owners; of none, to any member who may take it over. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
function paused(state: State, ctx: CallContext): readonly Item<C.StandingPausedCode>[] {
  if (!inSession(ctx)) return [];
  const isGone = (member: string): boolean => state.given.activeMember(member as never) !== true;
  const isTold = (project: string | null): boolean =>
    project === null ? state.given.contribute(ctx) : sees(ctx, project);
  const itemFor = (what: "import" | "alert", id: string, project: string | null, since: string, name: string | null) =>
    itemOf(STANDING_PAUSED, {
      // Taken over and paused again, it is another thing raised.
      key: `${id} ${since}`,
      about: { kind: what === "import" ? "register_import" : "register_alert", id },
      project,
      summary: { code: what, values: { of: name } },
      detail: { code: "member_gone", values: { of: name } },
      acts: what === "import" ? [takeOverStanding, stopReading, setWatched] : [takeOverStanding, stopAlert],
      raised: { at: null, why: "member_gone" },
      addressed: project === null ? "nobody_yet" : [{ to: "owners", project: project as Id<string> }],
    });
  // One item for an import, though both its watching and its reading paused.
  const importsOf = state.rows(sql`SELECT import FROM ${IMPORT}`).flatMap((row) => {
    const held = importHeld(state, String(row.import));
    if (held === null || !isTold(held.project)) return [];
    const last = lastRunOf(state, "reading", held.import);
    const isReading = last !== null && last.ended === null && isGone(last.by);
    const isWatch = isGone(held.behind) && watchedNow(state, ctx, held) === null;
    if (!isReading && !isWatch) return [];
    const since = isWatch ? held.since : last?.began;
    return [itemFor("import", held.import, held.project, String(since), nameOf(state, ctx, held.register))];
  });
  const alertsOf = alertsStanding(state)
    .filter(({ behind, project }) => isGone(behind) && isTold(project))
    .map((alert) => itemFor("alert", alert.alert, alert.project, alert.since, alert.identifier));
  return [...importsOf, ...alertsOf];
}

// ---- a service's word ----

/** Told, of an alert of a project, to all who see it; of one of no project, to the member behind it alone. */
function came(state: State, ctx: CallContext): readonly Item<C.AlertCameCode>[] {
  if (!inSession(ctx)) return [];
  return state.rows(sql`SELECT alert, identifier, project, behind FROM ${ALERT}`).flatMap((row) => {
    const project = row.project === null ? null : String(row.project);
    if (project === null ? row.behind !== ctx.caller : !sees(ctx, project)) return [];
    const alert = String(row.alert);
    return toldOf(state, alert).map(({ entries, newest, at }) => {
      const values = { docket: String(row.identifier), host: HOST, entries, newest };
      return itemOf(ALERT_CAME, {
        key: `${alert} ${at}`,
        about: { kind: "register_alert", id: alert },
        project,
        summary: { code: "new_entries", values },
        detail: { code: "by_the_service", values },
        acts: [captureAddress],
        raised: { at },
        addressed: project === null ? toMember(ctx) : "all_who_see",
      });
    });
  });
}
/** A service that doesn't answer is told of after two days. */
const SILENT_MS = 2 * 24 * 60 * 60_000;
/** Told to the member behind each alert that is stopped by it, of their own alone. */
// canon:m3nb22 — A count is a disclosure
function unread(state: State, ctx: CallContext): readonly Item<C.AlertsUnreadCode>[] {
  if (!inSession(ctx)) return [];
  const own = alertsStanding(state).filter(({ behind, project }) => behind === ctx.caller && sees(ctx, project));
  return [...new Set(own.map(({ service }) => service))].flatMap((service) => {
    const connection = connectionOf(state, service);
    const { refusedAt, unreachableSince: since } = connection ?? { refusedAt: null, unreachableSince: null };
    const code = refusedAt !== null ? "key_refused" : "unreachable";
    const at = refusedAt ?? (since !== null && since <= state.instant(-SILENT_MS) ? since : null);
    if (at === null) return [];
    return [
      itemOf(ALERTS_UNREAD, {
        key: `${service} ${code} ${at}`,
        about: { kind: "register_alert_service", id: service },
        project: null,
        summary: { code, values: { host: HOST } },
        acts: [connectAlerts],
        raised: { at },
        addressed: toMember(ctx),
        instances: own
          .filter((one) => one.service === service)
          .map(({ alert }) => ({ kind: "register_alert", id: alert })),
      }),
    ];
  });
}

// ---- the producers ----

/** Each kind has a producer of its own, so that one that fails takes no other with it. They answer in the order of the
 *  items' keys, and go on after the last key told, which the caller has seen. */
const producer = <K extends string>(
  name: string,
  kind: ItemKind<K>,
  all: (state: State, ctx: CallContext) => readonly Item<K>[],
  state: State,
): ItemProducerSpec => ({
  name,
  raises: [kind],
  async read(ctx, after, limit) {
    const items = [...all(state, ctx)].sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
    const left = after === null ? items : items.filter(({ key }) => key > after);
    const page = left.slice(0, limit);
    return accept({ items: page as readonly Item[], next: left.length > limit ? (page.at(-1)?.key ?? null) : null });
  },
});
export const producers = (state: State): readonly ItemProducerSpec[] => [
  producer("register_imports_ended", IMPORT_ENDED, ended, state),
  producer("register_standing_paused", STANDING_PAUSED, paused, state),
  producer("register_alerts_came", ALERT_CAME, came, state),
  producer("register_alerts_unread", ALERTS_UNREAD, unread, state),
];
