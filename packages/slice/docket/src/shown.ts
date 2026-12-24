// Filings as members read them, and as the package that places their entries does. Each is answered under the call's own
// sight, and what a filing said is told as `toldTo` and `statesShown` let it.
import type { Removed } from "@civicsmith/intake-sources";
import type { CallContext } from "@civicsmith/kernel-ops";
import { purgedBundle } from "@civicsmith/kernel-record";
import { sql, type TableDeclaration } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import {
  type Did,
  filingSeen,
  filingsBy,
  newest,
  owes,
  type Seen,
  sawOf,
  seenAs,
  seenOf,
  standsOf,
  wordsAt,
} from "./filing.ts";
import { DOCKET_PAGE_MAX } from "./limits.ts";
import { archivedAt, barsOf, type Copies, isSenderUntold, readWithCopies } from "./publish.ts";
import { caseOf } from "./record.ts";
import { orderAfter, positionAt, type Run, State } from "./state.ts";
import { FILING, NOTE, REASON, STATED } from "./tables.ts";
import { accept, limitOf, refuse } from "./values.ts";

const BATCH = 50;

// ---- one filing ----

/** The words of an act as the call may be told them: only where it may see the document the act stood on. What was
 *  written while a project alone saw a filing isn't opened by the redacted copy that took its document's place. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
function toldTo(state: State, ctx: CallContext, one: Seen, act: Did, table: TableDeclaration): string | null {
  const { document, place } = act;
  const isSeen = document === null || (document === one.document && one.held !== null) || sawOf(state, ctx, document);
  return isSeen ? wordsAt(state, table, one.filing, place) : null;
}
export function pressureOf(state: State, ctx: CallContext, one: Seen): C.Pressure | null {
  const mark = newest(one.acts, "marked_pressure", "unmarked_pressure");
  if (mark?.did !== "marked_pressure") return null;
  const { by, at, what } = mark;
  return { kind: what.kind, note: toldTo(state, ctx, one, mark, NOTE), by, at };
}
/** What a filing states, without the id of one that the call may not see. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
function statesShown(state: State, ctx: CallContext, { states }: Seen): C.FilingStated | null {
  if (states?.kind !== "response" || states.inPlaceOf === null) return states;
  return filingSeen(state, ctx, states.inPlaceOf) === null ? { ...states, inPlaceOf: null } : states;
}
/** The document in force. One that was purged is named to nobody; the bars tell that it is gone. */
const documentShown = (state: State, { document }: Seen) =>
  document !== null && purgedBundle(state.given.record, document) ? null : document;

function shownOf(state: State, ctx: CallContext, one: Seen, copies: Copies): C.FilingShown {
  const gone =
    one.states !== null ? null : one.acts.findLast((act) => act.did === "expunged" && act.what.of === "filing");
  const removed =
    gone?.did === "expunged" ? ({ ground: gone.what.ground, by: gone.by, at: gone.at } satisfies Removed) : null;
  return {
    filing: one.filing,
    kind: one.kind,
    states: statesShown(state, ctx, one) as C.FilingShown["states"],
    removed: removed as C.FilingShown["removed"],
    document: documentShown(state, one),
    item: one.item,
    grade: one.held?.grade.letter ?? null,
    archived: archivedAt(state, ctx, one.held),
    found: one.found,
    by: one.by,
    at: one.at,
    stands: standsOf(state, one),
    bars: barsOf(state, ctx, one, copies),
    senderUntold: isSenderUntold(state, ctx, one),
    owed: owes(state, one),
    pressure: pressureOf(state, ctx, one),
    project: one.project,
    seen: seenAs(one),
  };
}
const historyOf = (state: State, ctx: CallContext, one: Seen): readonly C.FilingAct[] =>
  one.acts.map((act) => {
    const { did, by, at } = act;
    const words = (table: TableDeclaration) => toldTo(state, ctx, one, act, table);
    const filed = did === "filed" ? words(STATED) : null;
    const reason = filed === null ? (words(REASON) ?? words(NOTE)) : (JSON.parse(filed) as C.FilingStated).reason;
    return { did, by, at, reason };
  });

export const readFilingRun: Run<typeof C.readFiling> = async (state, ctx, { filing }) => {
  const { items, copies } = await readWithCopies(state, ctx, () => {
    const one = filingSeen(state, ctx, filing);
    return { items: one === null ? [] : [one] };
  });
  const [one] = items;
  if (one === undefined) return refuse("filing_unknown");
  return accept({ ...shownOf(state, ctx, one, copies), history: historyOf(state, ctx, one) });
};

export const filingFor: typeof C.filingFor = (docket, ctx, filing) => {
  const state = State.of(docket);
  const one = filingSeen(state, ctx, filing);
  if (one === null) return refuse("filing_unknown");
  return accept({
    filing: one.filing,
    case: one.case,
    edition: one.kept.edition,
    project: one.project,
    kind: one.kind,
    states: statesShown(state, ctx, one),
    document: documentShown(state, one),
    stands: standsOf(state, one),
    seen: seenAs(one),
    owed: owes(state, one),
    endedAt: one.ended?.at ?? null,
  });
};

// ---- a page of them ----

/** Of the filings that `batch` answers, each time those next to the place given, one after another, the first that fit,
 *  up to the limit, and whether there are more. It is filled past what the call may not see. */
function paged(
  state: State,
  ctx: CallContext,
  start: number,
  limit: number,
  batch: (from: number) => ReturnType<typeof filingsBy>,
  isFitting: (one: Seen) => boolean,
): { readonly items: readonly Seen[]; readonly isMore: boolean } {
  const items: Seen[] = [];
  for (let from = start; ; ) {
    const some = batch(from);
    for (const one of seenOf(state, ctx, some)) {
      if (!isFitting(one)) continue;
      if (items.length === limit) return { items, isMore: true };
      items.push(one);
    }
    const last = some.at(-1);
    if (last === undefined || some.length < BATCH) return { items, isMore: false };
    from = last.n;
  }
}

export const filingsRun: Run<typeof C.filings> = async (state, ctx, { case: of, stands, after, limit }) => {
  if (of !== null && caseOf(state, of) === null) return refuse("case_unknown");
  const list = `filings\n${of ?? ""}\n${stands ?? ""}`;
  const from = orderAfter(state, list, after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const below = (n: number) =>
    filingsBy(
      state,
      of === null
        ? sql`SELECT * FROM ${FILING} WHERE write_order < ${n} ORDER BY write_order DESC LIMIT ${BATCH}`
        : sql`SELECT * FROM ${FILING} WHERE case_id = ${of} AND write_order < ${n} ORDER BY write_order DESC LIMIT ${BATCH}`,
    );
  const isAsked = (one: Seen) => stands === null || standsOf(state, one).is === stands;
  const { items, isMore, copies } = await readWithCopies(state, ctx, () =>
    paged(state, ctx, from.value, limitOf(limit, DOCKET_PAGE_MAX), below, isAsked),
  );
  const last = items.at(-1);
  return accept({
    items: items.map((one) => shownOf(state, ctx, one, copies)),
    next: isMore && last !== undefined ? positionAt(state, list, last.n) : null,
  });
};

// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export const filingsOwed: typeof C.filingsOwed = async (docket, ctx, of, after, limit) => {
  const state = State.of(docket);
  const above = (n: number) =>
    filingsBy(
      state,
      sql`SELECT * FROM ${FILING} WHERE case_id = ${of} AND write_order > ${n} ORDER BY write_order LIMIT ${BATCH}`,
    );
  const isDue = (one: Seen) => owes(state, one) || standsOf(state, one).is === "to_place";
  const { items, isMore, copies } = await readWithCopies(state, ctx, () =>
    paged(state, ctx, after ?? 0, limitOf(limit, DOCKET_PAGE_MAX), above, isDue),
  );
  const due = items.map((one): C.FilingDue => {
    const { n, filing, kind, kept, states, at } = one;
    return {
      position: n as C.DocketPosition,
      filing,
      kind,
      edition: kept.edition,
      from: states !== null && "from" in states ? states.from.name : null,
      since: at,
      owed: owes(state, one),
      bars: barsOf(state, ctx, one, copies),
    };
  });
  return { items: due, next: isMore ? (due.at(-1)?.position ?? null) : null };
};
