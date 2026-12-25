// What a watch and a named request each supply to `slice/standing-acts`, by which their acts are judged, take
// their turns and are told; and the words held here that an expunging may name beside an act's own.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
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
import type { RequestFields, WatchBasis } from "../contract.ts";
import { askingMoved, forgetReason } from "./asking.ts";
import { checkNow, setWatchEnd } from "./declare.ts";
import { ARCHIVE_SAVES, isObject, PAGES_AS, requestFaults } from "./fields.ts";
import type { WatchFields } from "./looking.ts";
import { accept } from "./outcome.ts";
import { paceOf } from "./schedule.ts";
import { fieldsOf, seesDocument, seesHeldProject } from "./sight.ts";
import { add, type OperationsState } from "./state.ts";
import { DECLINED, SOURCE } from "./tables.ts";
import { idOf, textOrNull } from "./values.ts";

type Barred = GroundIncomplete | HoldInPlace | HoldUnknown;

/** Removes the row a key names, leaving a tombstone, or refuses. */
function removeRow(
  tx: Transaction,
  table: TableDeclaration,
  key: Row,
  ground: ExpungeGround,
  by: Actor,
  hold: HoldAnswer,
): Barred | null {
  const done = expunge(tx, table, key, ground, by, hold);
  if (done.ok) return null;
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

// ---- the two kinds ----

/** A request's fields without what a member calls it, on which nothing that is fetched rests. */
function withoutName(fields: JsonValue): JsonValue {
  const { title: _title, description: _description, ...fetched } = fields as Readonly<Record<string, JsonValue>>;
  return fetched;
}

const against = (state: OperationsState, act: ActId) =>
  textOrNull<StandingAct["over"] & string>(state.row(sql`SELECT against FROM ${SOURCE} WHERE act = ${act}`)?.against);

function specsOf(state: OperationsState): readonly ActKindSpec[] {
  const arm = () => state.armOwn();
  // The consumers of both are one package's, so one arms for them.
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
    forget: (open: Transaction, act: StandingAct) => {
      forgetReason(state, state.join(open), act);
      return null;
    },
  };
  return [
    {
      ...asks,
      kind: "watch",
      words: [],
      offers: [checkNow, setWatchEnd],
      faults: watchFaults,
      addresses: (fields) => [(fields as unknown as WatchFields).address],
      fetched: (fields) => {
        const { basis: _basis, ...fetched } = fields as Readonly<Record<string, JsonValue>>;
        return fetched;
      },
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
      fetched: withoutName,
      withProject: () => false,
      arm: armed,
    },
  ];
}

// ---- words of others ----

/** Why an owner declined to have a document watched. That they did stays, so it is not proposed again. */
const declinedHeld = (
  state: OperationsState,
  { document = null, project = null, by = null, at = null }: Row,
): WordsHeld => ({
  project: idOf(project),
  act: null,
  take: (open, ground, member, hold) => {
    const tx = state.join(open);
    const barred = removeRow(tx, DECLINED, { document, project }, ground, member, hold);
    if (barred === null) add(tx, DECLINED, { document, project, by, at, reason: "" });
    return barred;
  },
});

/** Registers the two kinds of act, and the words held here, or refuses. */
export function registerKinds(state: OperationsState): Outcome<true, SlotFilled> {
  for (const spec of specsOf(state)) {
    const hold = registerActKind(state.given.acts, spec);
    if (!hold.ok) return hold;
    state.holds.set(spec.kind, hold.value);
  }
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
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
