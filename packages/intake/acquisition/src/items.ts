// What acquisition puts before members: that a reading of theirs ended or stopped, and that an engine measures worse
// than the documents that rest on it say. Each is worked out at each read, for the caller alone.
import type { StatedWhy } from "@civicsmith/found-reading";
import { arrivalsOf } from "@civicsmith/intake-capture";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AnyOp,
  declareItemKind,
  type Item,
  type ItemKind,
  type ItemPage,
  type ItemProducerSpec,
  type ItemRef,
  type ItemSubject,
} from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { CalibrationItemCode, ReadingItemCode } from "../contract.ts";
import { restingOn } from "./calibrating.ts";
import { readAgain, textOf } from "./declare.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { documentRow, type ReadingRow } from "./rows.ts";
import { inUse, ownSession, sees } from "./sight.ts";
import { type AcquisitionState, runIn } from "./state.ts";
import { CALIBRATION, TOLD } from "./tables.ts";
import { bit, foreign, LONG_READING_MS, pageOf } from "./values.ts";
import type { Claimed } from "./work.ts";

const common = { owner: PACKAGE_NAME, aboutBody: false, machineWork: false } as const;

// canon:gfggbf — A reading promises no finishing time: it shows its progress, an estimate marked "about", and a notice when it finishes or stops
const ENDED: ItemKind<ReadingItemCode> = must(
  declareItemKind<ReadingItemCode>({
    ...common,
    name: "reading_ended",
    id: "acquisition-1",
    class: "noticed",
    setAside: false,
    says: [
      "read_whole",
      "read_in_part",
      "holds_no_text",
      "not_read",
      "pictures_unread",
      "asked",
      "took_long",
      "stopped_short",
    ],
  }),
  "the kind of item about a reading that ended",
);

// canon:hpv385 — A newer calibration that is worse raises an obligation over the transcriptions that relied on the earlier, and changes none of them
const WORSE: ItemKind<CalibrationItemCode> = must(
  declareItemKind<CalibrationItemCode>({
    ...common,
    name: "engine_measures_worse",
    id: "acquisition-2",
    class: "to_do",
    resolves: "general_resolve",
    says: ["engine_measures_worse", "by_measurement"],
  }),
  "the kind of item about an engine that measures worse",
);

export const ACQUISITION_ITEMS = Object.freeze([ENDED, WORSE] as const);

// ---- who is told a reading ended ----

/** What a reading that ended is told as. */
const saysOf = ({ state, left, why }: ReadingRow): ReadingItemCode => {
  if (state === "refused" || state === "failed" || why?.why === "archive") return "not_read";
  if (left?.complete === "none") return "holds_no_text";
  if (left?.complete === "whole") return "read_whole";
  return left?.onlyPictures === true ? "pictures_unread" : "read_in_part";
};

/** Whether a first reading stopped short: refused whole, but for an archive; or with pages a later one may read; or
 *  with the rest of it lost. */
const stoppedShort = ({ state, left, why }: ReadingRow): boolean => {
  if (state === "refused") return (why as StatedWhy | null)?.why !== "archive";
  return left !== null && (left.owed > 0 || left.rest);
};

/** Keeps who is to be told that a reading ended: whoever asked for it; or, of a first one that took long or stopped
 *  short, whoever brought the document in. */
export function tellEnd(state: AcquisitionState, tx: Transaction, work: Claimed, reading: ReadingRow): void {
  const says = saysOf(reading);
  const told = (member: string, why: ReadingItemCode): void =>
    void runIn(
      tx,
      sql`INSERT OR REPLACE INTO ${TOLD} (document, member, why, says, pictures, at) VALUES (${work.document}, ${member}, ${why}, ${says}, ${bit((reading.left?.pictures ?? 0) > 0)}, ${state.instant()})`,
    );
  if (work.asked !== null) {
    told(work.asked.by, "asked");
    return;
  }
  const why = stoppedShort(reading) ? "stopped_short" : state.now() - work.began > LONG_READING_MS ? "took_long" : null;
  if (why === null) return;
  const brought = arrivalsOf(state.given.capturing, work.document).find(({ by }) => by !== null)?.by ?? null;
  if (brought !== null) told(brought, why);
}

// ---- the producers ----

const documentRef = (id: string): ItemRef => ({ kind: "document", id });
const titled = (state: AcquisitionState, document: string): ItemSubject => {
  const name = documentRow(state, document)?.name ?? null;
  return { ...documentRef(document), title: name === null || name.trim() === "" ? null : name };
};
const op = (given: unknown): AnyOp => given as AnyOp;
const position = foreign("position_malformed");

type Read = (ctx: CallContext, after: string | null, limit: number) => Promise<Outcome<ItemPage, ForeignCode>>;

/** A read of items made from rows in an order that stays the same, each named by its place; a member's own alone. */
const readBy =
  (
    rowsAfter: (ctx: CallContext, after: number) => readonly Row[],
    numberOf: (row: Row) => number,
    itemOf: (ctx: CallContext, row: Row) => Item | null,
  ): Read =>
  async (ctx, after, limit) => {
    if (!ownSession(ctx)) return accept({ items: [], next: null });
    if (after !== null && !/^\d{1,15}$/.test(after)) return refuse(position);
    const room = { items: Math.max(1, Math.trunc(limit) || 1), characters: Number.POSITIVE_INFINITY };
    return accept(
      pageOf(
        rowsAfter(ctx, after === null ? 0 : Number(after)),
        room,
        (row) => itemOf(ctx, row),
        (row) => String(numberOf(row)),
      ),
    );
  };

function endedItem(state: AcquisitionState, ctx: CallContext, row: Row): Item | null {
  const document = String(row.document) as Id<string>;
  // canon:0qey3p — A document awaiting its safety check reads "held for its safety check", never "not yet extracted"
  if (!sees(state, ctx, document) || !inUse(state, ctx, document)) return null;
  const code = String(row.says) as ReadingItemCode;
  const values = { picturesUnread: Number(row.pictures) === 1 };
  return {
    kind: ENDED,
    key: `${document}:${row.told_no}`,
    subject: titled(state, document),
    instances: [],
    case: null,
    summary: { code, values },
    detail: { code: String(row.why) as ReadingItemCode, values },
    basis: { rests: [documentRef(document)], derivation: null },
    door: null,
    options: [{ op: op(textOf), on: documentRef(document) }],
    raised: { at: String(row.at) as Instant },
    deadline: null,
    addressed: [{ to: "member", member: ctx.caller }],
  };
}

/** The most documents one item names. */
const INSTANCES_MOST = 200;

function worseItem(state: AcquisitionState, ctx: CallContext, row: Row): Item | null {
  const engine = String(row.engine);
  const resting = restingOn(state, engine).filter(
    ({ document }) => sees(state, ctx, document) && inUse(state, ctx, document),
  );
  const [first] = resting;
  if (first === undefined) return null;
  const calibration = String(row.calibration);
  const values = { engine, version: String(row.version) };
  return {
    kind: WORSE,
    key: calibration,
    subject: { kind: "calibration", id: calibration, title: null },
    instances: resting.slice(0, INSTANCES_MOST).map(({ document }) => titled(state, document)),
    case: null,
    summary: { code: "engine_measures_worse", values },
    detail: { code: "engine_measures_worse", values },
    basis: {
      rests: [{ kind: "calibration", id: calibration }],
      derivation: {
        shown: true,
        how: { code: "by_measurement", values: { was: first.was.letter, now: first.now.letter } },
      },
    },
    door: null,
    options: [{ op: op(readAgain), on: null }],
    raised: { at: String(row.recorded) as Instant },
    deadline: null,
    addressed: "nobody_yet",
  };
}

export const producersOf = (state: AcquisitionState): readonly ItemProducerSpec[] => [
  {
    name: "readings_ended",
    raises: [ENDED],
    read: readBy(
      (ctx, after) =>
        state.rows(sql`SELECT * FROM ${TOLD} WHERE member = ${ctx.caller} AND told_no > ${after} ORDER BY told_no`),
      (row) => Number(row.told_no),
      (ctx, row) => endedItem(state, ctx, row),
    ),
  },
  {
    name: "engines_worse",
    raises: [WORSE],
    read: readBy(
      (_, after) =>
        state.rows(
          sql`SELECT * FROM ${CALIBRATION} WHERE superseded_by IS NULL AND supersedes IS NOT NULL AND calibration_no > ${after} ORDER BY calibration_no`,
        ),
      (row) => Number(row.calibration_no),
      (ctx, row) => worseItem(state, ctx, row),
    ),
  },
];
