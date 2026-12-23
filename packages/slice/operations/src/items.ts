// What operations puts before members, each worked out at each read from the acts and their looks: a source that moved,
// an act that paused or was stopped with a document, a source nobody watches, a look that is owed, a source out of
// reach, an archive fallback that is due, and what a sweep's runs may need a look for.
import { compareCaptures } from "@civicsmith/intake-acquisition";
import { documentFacts } from "@civicsmith/intake-capture";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import {
  type Addressed,
  type AnyOp,
  declareItemKind,
  type Item,
  type ItemAct,
  type ItemCase,
  type ItemKind,
  type ItemKindSpec,
  type ItemPage,
  type ItemProducerSpec,
  type ItemRef,
  type ItemSubject,
} from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type {
  ActPausedCode,
  ActStoppedCode,
  ArchiveDueCode,
  FoundRemoved,
  OutOfReachCode,
  RecheckCode,
  RequestFields,
  SourceMovedCode,
  SourceUnwatchedCode,
  SweepCondition,
  TakenOut,
} from "../contract.ts";
import { fieldsOf } from "./acting.ts";
import { backlogOf } from "./backlog.ts";
import {
  actHistory,
  checkNow,
  declineWatch,
  looksFor,
  setWatchEnd,
  stopAct,
  sweepRuns,
  TARGET,
  takeOverAct,
  takeVersion,
  watchDocument,
} from "./declare.ts";
import type { ActKind } from "./ids.ts";
import type { WatchFields } from "./looking.ts";
import { failingAt, fallbackFrom, foundOf, isRemovalTold, looksBefore } from "./looks.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { pauseNow } from "./pausing.ts";
import { proposedTo } from "./resting.ts";
import { behindOf, isDone, isOverdue, looksItself, whyNot } from "./schedule.ts";
import { ownSession, seesAct, seesDocument } from "./sight.ts";
import type { OperationsState } from "./state.ts";
import { conditionsOf } from "./sweeping.ts";
import { ACT, LOOK } from "./tables.ts";
import { at, jsonOrNull, pageOf, textOrNull } from "./values.ts";

const kind = <C extends string>(spec: Omit<ItemKindSpec<C>, "owner" | "machineWork">): ItemKind<C> =>
  must(
    declareItemKind<C>({ ...spec, owner: PACKAGE_NAME, machineWork: false } as ItemKindSpec<C>),
    `the kind of item ${spec.name}`,
  );

// canon:qahm3n — Be told a source was modified or removed
// canon:mb132s — An item carries its basis, and one about a public body shows how it was derived or says it cannot
const MOVED = kind<SourceMovedCode>({
  name: "source_moved",
  id: "operations-1",
  aboutBody: true,
  class: "noticed",
  setAside: true,
  says: ["modified", "differs_untold", "removed", "by_comparison", "by_two_looks"],
} as never);
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
const PAUSED = kind<ActPausedCode>({
  name: "act_paused",
  id: "operations-2",
  aboutBody: false,
  class: "to_do",
  resolves: [takeOverAct, stopAct],
  says: ["watch", "request", "sweep", "member_gone"],
} as never);
const STOPPED = kind<ActStoppedCode>({
  name: "act_stopped_with_document",
  id: "operations-3",
  aboutBody: false,
  class: "noticed",
  setAside: false,
  says: ["watch", "request", "document_removed"],
} as never);
// canon:n7m2m0 — An unmonitored source that a live objective or published finding rests on is proposed for monitoring to its owners
const UNWATCHED = kind<SourceUnwatchedCode>({
  name: "source_unwatched",
  id: "operations-4",
  aboutBody: false,
  class: "to_do",
  resolves: [watchDocument, declineWatch],
  says: ["rests_objective", "rests_finding"],
} as never);
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
const RECHECK = kind<RecheckCode>({
  name: "look_owed",
  id: "operations-5",
  aboutBody: false,
  class: "status",
  says: ["watch", "request", "sweep", "overdue", "unwatchable", "meetings_unread", "browser_unread"],
} as never);
// canon:d42v49 — An unreachable source and a governed look are different facts, and a governed look takes no definite state
const OUT_OF_REACH = kind<OutOfReachCode>({
  name: "source_out_of_reach",
  id: "operations-6",
  aboutBody: false,
  class: "status",
  says: ["unreachable", "refused", "held_by_our_pacing"],
} as never);
// canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
const ARCHIVE_DUE = kind<ArchiveDueCode>({
  name: "archive_fallback_due",
  id: "operations-7",
  aboutBody: false,
  class: "status",
  says: ["archive_due"],
} as never);
// canon:phyj1j — What a sweep keeps of its runs, and five conditions that may need a member's look
const CONDITION = kind<SweepCondition["condition"]>({
  name: "sweep_condition",
  id: "operations-8",
  aboutBody: false,
  class: "status",
  says: ["held_at_ceiling", "yield_anomaly", "pages_unreachable", "redirected_out", "silent"],
} as never);

export const OPERATIONS_ITEMS = Object.freeze([
  MOVED,
  PAUSED,
  STOPPED,
  UNWATCHED,
  RECHECK,
  OUT_OF_REACH,
  ARCHIVE_DUE,
  CONDITION,
] as const);

// ---- the parts of an item ----

const actRef = (act: string): ItemRef => ({ kind: TARGET, id: act });
const documentRef = (document: string): ItemRef => ({ kind: "document", id: document });
const option = (op: unknown, on: ItemRef | null): ItemAct<AnyOp> => ({ op: op as AnyOp, on });

/** What an act is called: a request's or a sweep's title, and the address of a watch. */
const titleOf = (act: Row): string =>
  act.kind === "watch" ? fieldsOf<WatchFields>(act).address : fieldsOf<Pick<RequestFields, "title">>(act).title;

const subjectOf = (act: Row): ItemSubject => ({ ...actRef(String(act.act)), title: titleOf(act) });
const caseOf = (act: Row): ItemCase =>
  act.project === null ? null : { kind: "project", id: String(act.project) as Id<string> };
const kindOf = (act: Row): ActKind => String(act.kind) as ActKind;
const words = <C extends string>(code: C, values: Readonly<Record<string, string | number | boolean | null>> = {}) => ({
  code,
  values,
});

/** An item about an act itself. */
const aboutAct = <C extends string>(
  act: Row,
  of: ItemKind<C>,
  said: {
    readonly key: string;
    readonly summary: Item<C>["summary"];
    readonly detail: Item<C>["detail"];
    readonly since: Instant;
    readonly options: Item["options"];
    readonly addressed: Addressed;
  },
): Item =>
  ({
    kind: of,
    key: said.key,
    subject: subjectOf(act),
    instances: [],
    case: caseOf(act),
    summary: said.summary,
    detail: said.detail,
    basis: { rests: [actRef(String(act.act))], derivation: null },
    door: null,
    options: said.options,
    raised: { at: said.since },
    deadline: null,
    addressed: said.addressed,
  }) as unknown as Item;

type Maker = (state: OperationsState, ctx: CallContext) => Iterable<Item>;

/** Every act the call may see, in the order made. */
const actsSeen = (state: OperationsState, ctx: CallContext): readonly Row[] =>
  state.rows(sql`SELECT * FROM ${ACT} ORDER BY seq`).filter((act) => seesAct(state, ctx, act));

// ---- a source that moved ----

/** The looks that flagged something, for as long as the act compares with the version it moved from: of each version,
 *  and of an address that is gone, the last that did. */
function flaggedLooks(state: OperationsState): Iterable<Row> {
  const last = new Map<string, Row>();
  for (const look of state.rows(
    sql`SELECT l.* FROM ${LOOK} l JOIN ${ACT} a ON a.act = l.act WHERE l.flagged = 1 AND l.against IS NOT NULL AND l.against = a.against AND l.look > a.against_from ORDER BY l.look`,
  ))
    last.set(`${String(look.act)} ${textOrNull(look.document) ?? String(look.address_key)}`, look);
  return last.values();
}

/** Each version that flagged something, once, and each confirmed removal. One told of again, as a source that went back
 *  and then changed anew, is another item, so that setting the first aside hides nothing. */
function* moved(state: OperationsState, ctx: CallContext): Generator<Item> {
  for (const look of flaggedLooks(state)) {
    const act = state.row(sql`SELECT * FROM ${ACT} WHERE act = ${String(look.act)}`) as Row;
    const [name, against, document] = [String(act.act), String(look.against), textOrNull(look.document)];
    if (!seesAct(state, ctx, act) || (document !== null && !seesDocument(state, ctx, document))) continue;
    const found = foundOf(look);
    const isGone = found.found === "removed";
    if (isGone && !isRemovalTold(state, act, look)) continue;
    const [facts = null] = documentFacts(state.given.capturing, [against as Id<string>]);
    const title = facts?.name ?? null;
    const code: SourceMovedCode = isGone
      ? "removed"
      : found.found === "changed" && found.judged === "undetermined"
        ? "differs_untold"
        : "modified";
    const kinds = found.found === "changed" ? found.changes : [];
    const values = {
      address: String(look.address),
      changes: kinds.reduce((total, { count }) => total + count, 0),
      ...Object.fromEntries(kinds.map(({ kind: name, count }) => [name, count])),
    };
    const how = isGone
      ? words("by_two_looks" as const, { first: (found as FoundRemoved).first, second: String(look.at) })
      : words("by_comparison" as const);
    yield {
      kind: MOVED,
      key: `${name}:${against}:${document ?? "gone"}:${String(look.at)}`,
      subject: { ...documentRef(against), title: title?.trim() === "" ? null : title },
      instances: [],
      case: caseOf(act),
      summary: words(code, values),
      detail: words(code, values),
      basis: {
        rests: [documentRef(against), ...(document === null ? [] : [documentRef(document)])],
        derivation: { shown: true, how },
      },
      door: null,
      options: [
        ...(document === null ? [] : [option(compareCaptures, documentRef(document))]),
        ...(document === null ? [] : [option(takeVersion, actRef(name))]),
        option(looksFor, actRef(name)),
      ],
      raised: { at: String(look.at) as Instant },
      deadline: null,
      addressed: "all_who_see",
    } as unknown as Item;
  }
}

// ---- an act nobody stands behind, and one stopped with its document ----

/** Whether an act that would look by itself does not, since nobody stands behind it. */
// canon:068rfb — A watched address may be given an end date, after which it is never due
const isPaused = (state: OperationsState, act: Row): boolean =>
  looksItself(state, act) && behindOf(state, act).active !== true;

function* paused(state: OperationsState, ctx: CallContext): Generator<Item> {
  for (const act of actsSeen(state, ctx)) {
    if (!isPaused(state, act)) continue;
    const { member, since } = behindOf(state, act);
    yield aboutAct(act, PAUSED, {
      key: `${String(act.act)}:${since}`,
      summary: words(kindOf(act)),
      detail: words("member_gone", { member }),
      since,
      options: [],
      addressed: act.project === null ? "nobody_yet" : [{ to: "owners", project: String(act.project) as Id<string> }],
    });
  }
}

function* stoppedWith(state: OperationsState, ctx: CallContext): Generator<Item> {
  for (const act of actsSeen(state, ctx)) {
    const out = jsonOrNull<TakenOut>(act.taken_out);
    if (act.behind !== ctx.caller || out === null || String(out.code) !== "document_removed") continue;
    yield aboutAct(act, STOPPED, {
      key: `${String(act.act)}:${out.at}`,
      summary: words(kindOf(act) as "watch" | "request"),
      detail: words("document_removed"),
      since: out.at,
      options: [option(actHistory, actRef(String(act.act)))],
      addressed: [{ to: "member", member: ctx.caller as Actor }],
    });
  }
}

// ---- a source nobody watches ----

function* unwatched(state: OperationsState, ctx: CallContext): Generator<Item> {
  for (const { document, address, project, rests } of proposedTo(state, ctx, null).watches) {
    const [facts = null] = documentFacts(state.given.capturing, [document]);
    const title = facts?.name ?? null;
    const code: SourceUnwatchedCode = rests.includes("finding") ? "rests_finding" : "rests_objective";
    const values = { address, objective: rests.includes("objective"), finding: rests.includes("finding") };
    yield {
      kind: UNWATCHED,
      key: `${project}:${document}`,
      subject: { ...documentRef(document), title: title?.trim() === "" ? null : title },
      instances: [],
      case: { kind: "project", id: project },
      summary: words(code, values),
      detail: words(code, values),
      basis: { rests: [documentRef(document)], derivation: null },
      door: null,
      options: [],
      raised: { at: facts?.entered ?? state.instant() },
      deadline: null,
      addressed: [{ to: "owners", project }],
    } as unknown as Item;
  }
}

// ---- a look that is owed ----

/** Why an act's look is owed: it does not run for a reason a member can end, or its turn has waited too long. */
function owed(state: OperationsState, act: Row): RecheckCode | null {
  const why = whyNot(state, act);
  if (why.includes("stopped") || why.includes("not_in_force") || why.includes("ended") || why.includes("done"))
    return null;
  for (const one of ["browser_unread", "unwatchable", "meetings_unread"] as const) if (why.includes(one)) return one;
  return isOverdue(state, act) ? "overdue" : null;
}

function* recheck(state: OperationsState, ctx: CallContext): Generator<Item> {
  if (pauseNow(state) !== null) return;
  for (const act of actsSeen(state, ctx)) {
    if (isPaused(state, act)) continue;
    const why = owed(state, act);
    if (why === null) continue;
    const on = actRef(String(act.act));
    const usual = {
      watch: [option(checkNow, on), option(setWatchEnd, on)],
      request: [option(checkNow, on), option(stopAct, on)],
      sweep: [option(sweepRuns, on), option(stopAct, on)],
    }[kindOf(act)];
    const since = why === "overdue" ? Number(act.due) : why === "browser_unread" ? Number(act.blocked) : null;
    yield aboutAct(act, RECHECK, {
      key: `${on.id}:${why}:${String(act.due ?? act.set_ms)}`,
      summary: words(kindOf(act)),
      detail: words(why),
      since: at(since ?? Number(act.looked_ms ?? act.set_ms)),
      options: why === "browser_unread" ? [option(takeOverAct, on), ...usual] : usual,
      addressed: "all_who_see",
    });
  }
}

// ---- a source out of reach, and its archive fallback ----

/** The watches and requests that stand and whose last look found what is given, with that look. One whose last day has
 *  passed raises nothing. */
function* lastFound(
  state: OperationsState,
  ctx: CallContext,
  ...found: readonly string[]
): Generator<readonly [Row, Row]> {
  for (const act of actsSeen(state, ctx)) {
    if (act.kind === "sweep" || !(looksItself(state, act) || isDone(act))) continue;
    const [look] = looksBefore(state, String(act.act), Number.MAX_SAFE_INTEGER);
    if (look !== undefined && found.includes(String(look.word))) yield [act, look];
  }
}

function* outOfReach(state: OperationsState, ctx: CallContext): Generator<Item> {
  for (const [act, look] of lastFound(state, ctx, "refused", "unreachable", "held_back")) {
    const on = actRef(String(act.act));
    // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
    const code = look.word === "held_back" ? "held_by_our_pacing" : (String(look.word) as OutOfReachCode);
    const values = { address: String(look.address) };
    const { failedSince, heldSince } = failingAt(state, String(act.act), null);
    yield aboutAct(act, OUT_OF_REACH, {
      key: `${on.id}:${code}`,
      summary: words(code, values),
      detail: words(code, values),
      since: (look.word === "held_back" ? heldSince : failedSince) ?? (String(look.at) as Instant),
      options: [option(checkNow, on), option(looksFor, on)],
      addressed: "all_who_see",
    });
  }
}

function* archiveDue(state: OperationsState, ctx: CallContext): Generator<Item> {
  for (const [act, look] of lastFound(state, ctx, "refused", "unreachable")) {
    const from = fallbackFrom(state, String(act.act), String(look.address_key));
    if (from === null || from > state.now()) continue;
    const on = actRef(String(act.act));
    const said = words("archive_due" as const, { address: String(look.address) });
    yield aboutAct(act, ARCHIVE_DUE, {
      key: `${on.id}:${String(look.address_key)}`.slice(0, 300),
      summary: said,
      detail: said,
      since: at(from),
      options: [option(checkNow, on)],
      addressed: "all_who_see",
    });
  }
}

// ---- a sweep's conditions ----

function* conditions(state: OperationsState, ctx: CallContext): Generator<Item> {
  for (const act of actsSeen(state, ctx)) {
    if (act.kind !== "sweep" || act.state !== "in_force") continue;
    const on = actRef(String(act.act));
    for (const one of conditionsOf(state, act, backlogOf(state, on.id))) {
      const values =
        one.condition === "held_at_ceiling"
          ? { waiting: one.waiting, ceiling: one.ceiling }
          : one.condition === "yield_anomaly"
            ? { filed: one.filed, usual: one.usual }
            : one.condition === "silent"
              ? { runs: one.runs }
              : { addresses: one.condition === "pages_unreachable" ? one.pages.length : one.redirects.length };
      yield aboutAct(act, CONDITION, {
        key: `${on.id}:${one.condition}:${one.since}`,
        summary: words(one.condition, values),
        detail: words(one.condition, values),
        since: one.since,
        options: [option(sweepRuns, on), option(stopAct, on)],
        addressed: "all_who_see",
      });
    }
  }
}

// ---- the producers ----

const POSITION = "position_malformed" as string as ForeignCode;

/** A producer that works its items out anew at each read, the position being the last item's own key. */
const producer = (state: OperationsState, name: string, of: ItemKind<string>, make: Maker): ItemProducerSpec => ({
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

// canon:qq843j — The items this construct generates
export const producersOf = (state: OperationsState): readonly ItemProducerSpec[] => [
  producer(state, "operations_source_moved", MOVED as ItemKind<string>, moved),
  producer(state, "operations_act_paused", PAUSED as ItemKind<string>, paused),
  producer(state, "operations_act_stopped", STOPPED as ItemKind<string>, stoppedWith),
  producer(state, "operations_source_unwatched", UNWATCHED as ItemKind<string>, unwatched),
  producer(state, "operations_look_owed", RECHECK as ItemKind<string>, recheck),
  producer(state, "operations_out_of_reach", OUT_OF_REACH as ItemKind<string>, outOfReach),
  producer(state, "operations_archive_due", ARCHIVE_DUE as ItemKind<string>, archiveDue),
  producer(state, "operations_sweep_condition", CONDITION as ItemKind<string>, conditions),
];
