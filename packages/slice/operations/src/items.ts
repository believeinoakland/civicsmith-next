// What operations puts before members, each worked out at each read from the acts and their looks: a source that moved, a
// source nobody watches, a source out of reach, an archive fallback that is due, and what a sweep's runs may need a look
// for.

import { documentFacts } from "@civicsmith/intake-capture";
import { compareCaptures } from "@civicsmith/intake-interpretation";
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
import { type Row, sql } from "@civicsmith/kernel-store";
import { type StandingAct, stopAct } from "@civicsmith/slice-standing-acts";
import type {
  ArchiveDueCode,
  FoundRemoved,
  OutOfReachCode,
  SourceMovedCode,
  SourceUnwatchedCode,
  SweepCondition,
} from "../contract.ts";
import { backlogOf } from "./backlog.ts";
import { checkNow, declineWatch, looksFor, sweepRuns, TARGET, takeVersion, watchDocument } from "./declare.ts";
import { failingAt, fallbackFrom, foundOf, isRemovalTold, looksBefore } from "./looks.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { proposedTo } from "./resting.ts";
import { hasEnded } from "./schedule.ts";
import { askingsSeen, ownSession, seenAct, seenAsking, seesDocument, stands } from "./sight.ts";
import type { OperationsState } from "./state.ts";
import { conditionsOf } from "./sweeping.ts";
import { LOOK, SOURCE, SWEEP } from "./tables.ts";
import { at, pageOf, textOrNull } from "./values.ts";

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
// canon:n7m2m0 — An unmonitored source that a live objective or published finding rests on is proposed for monitoring to its owners
const UNWATCHED = kind<SourceUnwatchedCode>({
  name: "source_unwatched",
  id: "operations-4",
  aboutBody: false,
  class: "to_do",
  resolves: [watchDocument, declineWatch],
  says: ["rests_objective", "rests_finding"],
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

export const OPERATIONS_ITEMS = Object.freeze([MOVED, UNWATCHED, OUT_OF_REACH, ARCHIVE_DUE, CONDITION] as const);

// ---- the parts of an item ----

const actRef = (act: string): ItemRef => ({ kind: TARGET, id: act });
const documentRef = (document: string): ItemRef => ({ kind: "document", id: document });
const option = (op: AnyOp, on: ItemRef | null): ItemAct<AnyOp> => ({ op, on });

const subjectOf = ({ act, called }: StandingAct): ItemSubject => ({ ...actRef(act), title: called });
const caseOf = ({ project }: StandingAct): ItemCase => (project === null ? null : { kind: "project", id: project });
const words = <C extends string>(code: C, values: Readonly<Record<string, string | number | boolean | null>> = {}) => ({
  code,
  values,
});

/** An item about an act itself. */
const aboutAct = <C extends string>(
  act: StandingAct,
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
    basis: { rests: [actRef(act.act)], derivation: null },
    door: null,
    options: said.options,
    raised: { at: said.since },
    deadline: null,
    addressed: said.addressed,
  }) as unknown as Item;

type Maker = (state: OperationsState, ctx: CallContext) => Iterable<Item>;

// ---- a source that moved ----

/** The looks that flagged something, for as long as the act compares with the version it moved from: of each version,
 *  and of an address that is gone, the last that did. */
function flaggedLooks(state: OperationsState): Iterable<Row> {
  const last = new Map<string, Row>();
  for (const look of state.rows(
    sql`SELECT l.* FROM ${LOOK} l JOIN ${SOURCE} s ON s.act = l.act WHERE l.flagged = 1 AND l.against IS NOT NULL AND l.against = s.against AND l.look > s.against_from ORDER BY l.look`,
  ))
    last.set(`${String(look.act)} ${textOrNull(look.document) ?? String(look.address_key)}`, look);
  return last.values();
}

/** Each version that flagged something, once, and each confirmed removal. One told of again, as a source that went back
 *  and then changed anew, is another item, so that setting the first aside hides nothing. */
function* moved(state: OperationsState, ctx: CallContext): Generator<Item> {
  for (const look of flaggedLooks(state)) {
    const asking = seenAsking(state, ctx, String(look.act));
    const [against, document] = [String(look.against), textOrNull(look.document)];
    if (asking === null || (document !== null && !seesDocument(state, ctx, document))) continue;
    const name = asking.act.act;
    const found = foundOf(look);
    const isGone = found.found === "removed";
    if (isGone && !isRemovalTold(state, asking, look)) continue;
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
      case: caseOf(asking.act),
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

// ---- a source out of reach, and its archive fallback ----

/** The watches and requests that stand and whose last look found what is given, with that look. One whose last day has
 *  passed raises nothing. */
function* lastFound(
  state: OperationsState,
  ctx: CallContext,
  ...found: readonly string[]
): Generator<readonly [StandingAct, Row]> {
  for (const asking of askingsSeen(state, ctx)) {
    const { act } = asking;
    if (!stands(act) || hasEnded(state, asking)) continue;
    const [look] = looksBefore(state, act.act, Number.MAX_SAFE_INTEGER);
    if (look !== undefined && found.includes(String(look.word))) yield [act, look];
  }
}

function* outOfReach(state: OperationsState, ctx: CallContext): Generator<Item> {
  for (const [act, look] of lastFound(state, ctx, "refused", "unreachable", "held_back")) {
    const on = actRef(act.act);
    // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
    const code = look.word === "held_back" ? "held_by_our_pacing" : (String(look.word) as OutOfReachCode);
    const values = { address: String(look.address) };
    const { failedSince, heldSince } = failingAt(state, act.act, null);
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
    const from = fallbackFrom(state, act.act, String(look.address_key));
    if (from === null || from > state.now()) continue;
    const on = actRef(act.act);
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
  for (const { sweep } of state.rows(sql`SELECT sweep FROM ${SWEEP} ORDER BY seq`)) {
    const act = seenAct(state, ctx, String(sweep), "sweep");
    if (act?.state !== "in_force") continue;
    const on = actRef(act.act);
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
  producer(state, "operations_source_moved", MOVED, moved),
  producer(state, "operations_source_unwatched", UNWATCHED, unwatched),
  producer(state, "operations_out_of_reach", OUT_OF_REACH, outOfReach),
  producer(state, "operations_archive_due", ARCHIVE_DUE, archiveDue),
  producer(state, "operations_sweep_condition", CONDITION, conditions),
];
