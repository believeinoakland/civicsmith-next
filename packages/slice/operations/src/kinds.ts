// What a watch, a named request and a sweep each supply to `slice/standing-acts`, by which their acts are judged, take
// their turns and are told; and the words held here that an expunging may name beside an act's own.
import { forgetRequestsUnder } from "@civicsmith/intake-gathering";
import type { Outcome } from "@civicsmith/kernel-grammar";
import {
  type Actor,
  type ExpungeGround,
  expunge,
  type GroundIncomplete,
  type HoldAnswer,
  type HoldInPlace,
  type HoldUnknown,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import {
  type ActId,
  type ActKindSpec,
  type ActMove,
  type FieldFinding,
  registerActKind,
  registerWords,
  type SlotFilled,
  type StandingAct,
  stopAct,
  type WordsHeld,
} from "@civicsmith/slice-standing-acts";
import type { RequestFields, SweepFields, WatchBasis } from "../contract.ts";
import { askingMoved, forgetReason, putAway } from "./asking.ts";
import { backlogOf } from "./backlog.ts";
import { checkNow, setWatchEnd, sweepRuns } from "./declare.ts";
import { directing } from "./fetching.ts";
import { ARCHIVE_SAVES, isObject, PAGES_AS, requestFaults, sweepFaults } from "./fields.ts";
import type { WatchFields } from "./looking.ts";
import { accept } from "./outcome.ts";
import { seesProposal } from "./proposing.ts";
import { paceOf, sweepPace } from "./schedule.ts";
import { fieldsOf, seesDocument, seesHeldProject } from "./sight.ts";
import { add, type OperationsState } from "./state.ts";
import {
  ADDRESS,
  DECLINED,
  LOOK,
  NEWS,
  OPEN,
  PROPOSAL,
  RUN,
  RUN_LINK,
  RUN_PAGE,
  SOURCE,
  SWEEP,
  SWEPT,
} from "./tables.ts";
import { idOf, textOrNull } from "./values.ts";

type Barred = GroundIncomplete | HoldInPlace | HoldUnknown;

/** Removes the rows a key names, leaving a tombstone, or refuses; that there is none is as asked. */
function removeRows(
  tx: Transaction,
  table: TableDeclaration,
  key: Row,
  ground: ExpungeGround,
  by: Actor,
  hold: HoldAnswer,
): Barred | null {
  const done = expunge(tx, table, key, ground, by, hold);
  if (done.ok || done.code === "nothing_to_expunge") return null;
  const { code } = done;
  if (code === "ground_incomplete" || code === "hold_in_place" || code === "hold_unknown") return code;
  throw new TypeError(`operations: an expunging was refused (${code})`);
}

// ---- a watch and a request ----

const BASES: readonly WatchBasis[] = ["asked", "proposed", "investigation"];
const WATCH_WORDS = { page: PAGES_AS, archiveSave: ARCHIVE_SAVES, basis: BASES } as const;

/** What is wrong with a watch's fields, which its acts judge before they give them: whether its address may be watched
 *  is theirs to say. */
function watchFaults(fields: unknown): readonly FieldFinding[] {
  const wrong = (field: string): FieldFinding => ({ field, at: null, fault: "malformed" });
  if (!isObject(fields)) return [wrong("")];
  const faults = typeof fields.address === "string" ? [] : [wrong("address")];
  for (const [field, words] of Object.entries<readonly unknown[]>(WATCH_WORDS))
    if (!words.includes(fields[field])) faults.push(wrong(field));
  return faults;
}

/** The tables that hold what is kept of an act, by its kind. */
const HELD: Readonly<Record<StandingAct["kind"], readonly TableDeclaration[]>> = {
  watch: [SOURCE, ADDRESS, LOOK, NEWS, OPEN],
  request: [SOURCE, ADDRESS, LOOK, NEWS, OPEN],
  sweep: [SWEEP, RUN, RUN_PAGE, RUN_LINK, SWEPT, OPEN],
};

/** Takes out of these tables a reason, or all that is kept of an act, the requests its orders made with it. The log of
 *  looks keeps what it has. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
const forgetterOf =
  (state: OperationsState): ActKindSpec["forget"] =>
  (open, act, what, ground, by, hold) => {
    const tx = state.join(open);
    if (what === "reasons") {
      if (act.kind === "watch") forgetReason(state, tx, act);
      return null;
    }
    const directed = act.kind === "sweep" ? ("sweep" as const) : ("request" as const);
    const asked = forgetRequestsUnder(state.given.gathering, tx, directing(act.act, directed), ground, by, hold);
    if (!asked.ok) return asked.code;
    putAway(state, tx, act);
    for (const table of HELD[act.kind]) {
      const barred = removeRows(
        tx,
        table,
        { [act.kind === "sweep" && table !== OPEN ? "sweep" : "act"]: act.act },
        ground,
        by,
        hold,
      );
      if (barred !== null) return barred;
    }
    return null;
  };

// ---- the three kinds ----

const against = (state: OperationsState, act: ActId) =>
  textOrNull<StandingAct["over"] & string>(state.row(sql`SELECT against FROM ${SOURCE} WHERE act = ${act}`)?.against);

function specsOf(state: OperationsState): readonly ActKindSpec[] {
  const forget = forgetterOf(state);
  const arm = () => state.armOwn();
  // The consumers of all three are one package's, so one arms for them.
  const armed = async (): Promise<void> => {};
  const asks = {
    over: (act: ActId) => against(state, act),
    pace: (act: StandingAct) => {
      const row = state.row(sql`SELECT * FROM ${SOURCE} WHERE act = ${act.act}`);
      if (row === null) throw new TypeError("operations: what an act asks of its source is gone");
      return paceOf(state, { act, row });
    },
    holds: () => null,
    moved: (open: Transaction, act: StandingAct, move: ActMove) => askingMoved(state, state.join(open), act, move),
    forget,
  };
  return [
    {
      ...asks,
      kind: "watch",
      words: [],
      offers: [checkNow, setWatchEnd],
      faults: watchFaults,
      addresses: (fields) => [(fields as unknown as WatchFields).address],
      withProject: (act) => fieldsOf<WatchFields>(act).basis === "investigation",
      arm,
    },
    {
      ...asks,
      kind: "request",
      words: ["title", "description"],
      offers: [checkNow, stopAct],
      faults: requestFaults,
      addresses: (fields) => (fields as unknown as RequestFields).addresses,
      withProject: () => false,
      arm: armed,
    },
    {
      kind: "sweep",
      words: ["title"],
      offers: [sweepRuns, stopAct],
      faults: sweepFaults,
      // It passes a closed one over.
      addresses: () => [],
      over: () => null,
      pace: sweepPace,
      withProject: () => true,
      // canon:4r17eb — A sweep at or over its backlog ceiling is held, and an unreadable backlog counts as over it
      holds: (act) => {
        const waiting = backlogOf(state, act.act);
        if (waiting === null) return "backlog_unread";
        return waiting >= fieldsOf<SweepFields>(act).budget.backlog ? "backlog_full" : null;
      },
      // A run under way is cut by the version it was begun with.
      moved: () => {},
      forget,
      arm: armed,
    },
  ];
}

// ---- words of others ----

/** A proposal's words, which are all of it. */
const proposalHeld = (state: OperationsState, row: Row): WordsHeld => ({
  project: textOrNull(row.project),
  act: textOrNull<ActId>(row.act),
  take: (open, ground, by, hold) => removeRows(state.join(open), PROPOSAL, { id: String(row.id) }, ground, by, hold),
});

/** Why an owner declined to have a document watched. That they did stays, so it is not proposed again. */
const declinedHeld = (
  state: OperationsState,
  { document = null, project = null, by = null, at = null }: Row,
): WordsHeld => ({
  project: idOf(project),
  act: null,
  take: (open, ground, member, hold) => {
    const tx = state.join(open);
    const barred = removeRows(tx, DECLINED, { document, project }, ground, member, hold);
    if (barred === null) add(tx, DECLINED, { document, project, by, at, reason: "" });
    return barred;
  },
});

/** Registers the three kinds of act, and the words held here, or refuses. */
export function registerKinds(state: OperationsState): Outcome<true, SlotFilled> {
  for (const spec of specsOf(state)) {
    const hold = registerActKind(state.given.acts, spec);
    if (!hold.ok) return hold;
    state.holds.set(spec.kind, hold.value);
  }
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  const proposals = registerWords(state.hold("sweep"), {
    of: "proposal",
    find: (ctx, { proposal }) => {
      const row = state.row(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${proposal}`);
      return row === null || !seesProposal(state, ctx, row) ? null : proposalHeld(state, row);
    },
    under: (act) =>
      state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE act = ${act} ORDER BY seq`).map((row) => proposalHeld(state, row)),
  });
  if (!proposals.ok) return proposals;
  const declined = registerWords(state.hold("watch"), {
    of: "declined",
    find: (ctx, { declined: document, project }) => {
      if (!seesHeldProject(state, ctx, project) || !seesDocument(state, ctx, document)) return null;
      const row = state.row(
        sql`SELECT * FROM ${DECLINED} WHERE document = ${document} AND project = ${project} AND reason <> ''`,
      );
      return row === null ? null : declinedHeld(state, row);
    },
    under: () => [],
  });
  return declined.ok ? accept(true) : declined;
}
