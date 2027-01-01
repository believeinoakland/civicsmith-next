// What follows a reading, asked by whoever keeps something of it: the units the text index holds, the readings that
// ended, and what the log of looks needs to know of a capture.
import { documentFacts, holdersOf } from "@civicsmith/intake-capture";
import { useReader } from "@civicsmith/intake-file-safety";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import { LOOKS_PAGE_MAX } from "@civicsmith/slice-looks";
import type * as C from "../contract.ts";
import { textKnown } from "./cited.ts";
import { ACQUISITION_PAGE_MAX } from "./declare.ts";
import { accountOf, BATCH, indexed, type Order, unitsOf } from "./held.ts";
import { isLanding } from "./reading.ts";
import { type Body, State } from "./state.ts";
import { BODY, ENDED, READING, UNIT } from "./tables.ts";
import { accept, promised, refuse } from "./values.ts";

const heldTo = (limit: number, most: number): number =>
  Number.isSafeInteger(limit) && limit >= 1 ? Math.min(limit, most) : 1;

// ---- for the text index ----

const positionOf = ({ reading }: Body, { seq, atSeq, n }: Order): C.UnitsPosition =>
  `${reading}.${seq}.${atSeq}.${n}` as C.UnitsPosition;
function readPosition(position: C.UnitsPosition): Order & { readonly reading: string } {
  const [, reading, seq, atSeq, n] = /^([^.]+)\.(-?\d+)\.(\d+)\.(\d+)$/u.exec(position) ?? [];
  promised(reading !== undefined, "a position among units is one that was given here");
  return { reading, seq: Number(seq), atSeq: Number(atSeq), n: Number(n) };
}

export const unitsHeld: typeof C.unitsHeld = (text, document, after, limit) => {
  const state = State.of(text);
  if (!state.isHeld(document)) return refuse("document_unknown");
  const known = textKnown(state, document);
  if (!known.ok) return known;
  const body = known.value;
  // canon:taa7n6 — A document held for a file safety verdict is neither extracted nor indexed until a clear verdict releases it
  if (useReader(state.given.safety)(document, [body.capture]).use === "held") return refuse("document_not_in_use");
  const from = after === null ? null : readPosition(after);
  if (from !== null && from.reading !== body.reading) return refuse("reading_replaced");

  const { chain } = accountOf(state, body);
  const most = heldTo(limit, BATCH);
  const units: C.UnitIndexed[] = [];
  let [last, next]: [Order | null, C.UnitsPosition | null] = [null, null];
  for (const unit of unitsOf(state, body, { from })) {
    if (units.length === most && last !== null) {
      next = positionOf(body, last);
      break;
    }
    units.push(indexed(unit, chain));
    last = unit;
  }
  const [row] = state.rows(sql`SELECT count(*) AS held FROM ${UNIT[body.side]} WHERE body = ${body.body}`);
  return accept({ reading: body.reading, landing: isLanding(state, body), held: Number(row?.held), units, next });
};

// canon:88715r — The index is maintained in the same write that changes what it indexes
export const unitsCounted: typeof C.unitsCounted = (text, readings) => {
  const state = State.of(text);
  promised(readings.length <= ACQUISITION_PAGE_MAX, "more readings were asked about than one call answers");
  const counted = new Map(
    state
      .rows(
        sql`SELECT r.reading, (SELECT count(*) FROM ${UNIT.held} u WHERE u.body = b.body) AS held FROM ${READING.held} r JOIN ${BODY.held} b ON b.document = r.document AND b.reading = r.reading WHERE r.reading IN (SELECT value FROM json_each(${JSON.stringify(readings)}))`,
      )
      .map(({ reading, held }) => [String(reading), Number(held)]),
  );
  return readings.map((reading) => counted.get(reading) ?? null);
};

// ---- the feed ----

export const readingsAfter: typeof C.readingsAfter = (text, after, limit) => {
  const state = State.of(text);
  const rows = state.rows(
    sql`SELECT position, document, reading, before, at FROM ${ENDED} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${heldTo(limit, ACQUISITION_PAGE_MAX)}`,
  );
  const readings = rows as unknown as ReturnType<typeof C.readingsAfter>["readings"];
  // Where nothing followed, it is read on from where it was.
  return { readings, next: readings.at(-1)?.position ?? after };
};

// ---- for the log of looks ----

// canon:t3e882 — A subject with no recorded look has three possible causes, read in order
export const captureAsked: typeof C.captureAsked = (text, ctx, captures) => {
  const state = State.of(text);
  promised(captures.length <= LOOKS_PAGE_MAX, "more captures were asked about than one call answers");
  return captures.map((capture) => {
    // What the call may not see is not hinted at: neither that it is held, nor since when, nor that it was read.
    const documents = holdersOf(state.given.capturing, capture)
      .map(({ document }) => document as Id<string>)
      .filter((document) => heldAndVisible(state.given.record, ctx, document).ok);
    let entered: Instant | null = null;
    for (const document of documents) {
      const came = documentFacts(state.given.capturing, [document])[0]?.entered ?? null;
      if (came !== null && (entered === null || Date.parse(came) < Date.parse(entered))) entered = came;
    }
    const isRead = documents.some((document) => wasRead(state, document, capture));
    return { subject: { kind: "capture", capture }, entered, trace: isRead ? "held" : "none" };
  });
};
/** Whether an account is held of any reading of a file as a document of its own: one that ended, or of which something
 *  has landed. Of one only begun nothing is read. */
const wasRead = (state: State, document: Id<string>, capture: string): boolean =>
  [
    sql`SELECT 1 FROM ${READING.held} WHERE document = ${document} AND capture = ${capture} LIMIT 1`,
    sql`SELECT 1 FROM ${READING.waiting} r JOIN ${BODY.waiting} b ON b.reading = r.reading WHERE r.document = ${document} AND r.capture = ${capture} AND b.told = 1 LIMIT 1`,
  ].some((statement) => state.rows(statement).length > 0);
