// The work acquisition leaves for the alarm: documents that came into use, first readings, what members asked for, and
// the engines owed a measurement.
import { heldDocuments } from "@civicsmith/intake-capture";
import { type SafetyFeedPosition, useChangesAfter } from "@civicsmith/intake-file-safety";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, type Phase, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import { findOwed, owedNext } from "./calibrating.ts";
import { driveReading } from "./drive.ts";
import { must } from "./outcome.ts";
import { againFiles, interpretNext, resolveRows } from "./parts.ts";
import { readNextPicture } from "./pictures.ts";
import { documentRow, readingRow } from "./rows.ts";
import { inUse } from "./sight.ts";
import { type AcquisitionState, runIn, setMark, USES } from "./state.ts";
import { DOCUMENT, NAMED, PART, STATED, WORK } from "./tables.ts";
import { at, HOUR, RUN_MS } from "./values.ts";
import { claimNext } from "./work.ts";

/** Reading follows the scan in a firing, and what members wait for comes before the backlog of first readings. */
const phase = (n: number): Phase => must(parsePhase(n), "a phase of acquisition's");

/** The most changes of use one batch takes up. */
const USES_MOST = 100;

/** Whether documents came into use, or went out of it, since the last run. */
const hasUses = (state: AcquisitionState): boolean =>
  useChangesAfter(state.given.safety, state.mark(USES) as SafetyFeedPosition | null, 1).changes.length > 0;

/** Takes up the documents that came into use or went out of it. One read before is searched again without being read
 *  again; one that went out leaves the index in this run, and its work waits. */
// canon:taa7n6 — A document held for a file safety verdict is neither extracted nor indexed until a clear verdict releases it
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
function takeUses(state: AcquisitionState, ctx: CallContext): boolean {
  const from = state.mark(USES) as SafetyFeedPosition | null;
  const { changes, next } = useChangesAfter(state.given.safety, from, USES_MOST);
  if (changes.length === 0 || next === null) return false;
  const documents = [...new Set(changes.filter(({ own }) => own).map(({ document }) => document))];
  const held = heldDocuments(state.given.capturing, ctx, documents);
  const { index } = state.following();
  state.write(null, (tx) => {
    const now = state.now();
    const addresses: string[] = [];
    for (const [n, document] of documents.entries()) {
      const one = held[n];
      if (one === null || one === undefined || one.capture === null) continue;
      const known = documentRow(state, document);
      const reading = readingRow(state, known?.current ?? null);
      // Asked now, and not read off the feed: a later change may have undone the one it tells of.
      if (!inUse(state, ctx, document)) {
        if (known === null) continue;
        index.current(tx, document, null);
        runIn(tx, sql`UPDATE ${WORK} SET due = NULL WHERE document = ${document} AND claim IS NULL`);
        continue;
      }
      if (one.address !== null) addresses.push(one.address);
      if (known === null && state.isRegister(document)) continue;
      if (known === null) {
        const since = changes.findLast((change) => change.document === document)?.at ?? state.instant();
        runIn(
          tx,
          sql`INSERT INTO ${DOCUMENT} (document, capture, bytes, media_type, released) VALUES (${document}, ${one.capture}, ${one.bytes}, ${one.mediaType}, ${since})`,
        );
        runIn(tx, sql`INSERT INTO ${WORK} (document, kind, since, due) VALUES (${document}, 'first', ${now}, ${now})`);
        continue;
      }
      if (reading !== null && reading.state !== "refused") index.current(tx, document, reading.reading);
      runIn(tx, sql`UPDATE ${WORK} SET due = ${now} WHERE document = ${document} AND due IS NULL`);
      runIn(
        tx,
        sql`UPDATE ${PART} SET due = ${now} WHERE document = ${document} AND due IS NULL AND claim IS NULL AND kinds LIKE '%"waiting"%'`,
      );
      runIn(
        tx,
        sql`UPDATE ${STATED} SET due = ${now} WHERE document = ${document} AND due > ${now} AND withdrawn_at IS NULL`,
      );
    }
    againFiles(state, tx, addresses);
    setMark(tx, USES, next);
  });
  return true;
}

/** When reading for the first time has work: at once where a document came into use, or as its next piece is due. While
 *  nothing is read here, nothing wakes for it. */
const readingDue = (state: AcquisitionState): number | null => {
  if (state.nothingReads() !== null) return null;
  return hasUses(state) ? state.now() : first(workDue(state, "first"));
};

const workDue = (state: AcquisitionState, kind: "first" | "asked"): number | null => {
  const row = state.row(sql`SELECT MIN(due) AS due FROM ${WORK} WHERE kind = ${kind} AND due IS NOT NULL`);
  return row?.due === null || row?.due === undefined ? null : Number(row.due);
};

const first = (...dues: readonly (number | null)[]): number | null => {
  const known = dues.filter((due) => due !== null);
  return known.length === 0 ? null : Math.min(...known);
};

type Run = (state: AcquisitionState, ctx: CallContext, until: number) => Promise<boolean>;

const readFirst: Run = async (state, ctx, until) => {
  if (state.nothingReads() !== null) return false;
  let did = false;
  while (takeUses(state, ctx)) {
    did = true;
    if (state.now() >= until) return did;
  }
  const turned = new Set<string>();
  while (state.now() < until) {
    const work = claimNext(state, "first", turned);
    if (work === null) break;
    turned.add(work.document);
    did = true;
    await driveReading(state, ctx, work, until);
  }
  return did;
};

const askedDue = (state: AcquisitionState): number | null => {
  if (state.nothingReads() !== null) return null;
  const parts = state.row(sql`SELECT MIN(due) AS due FROM ${PART} WHERE due IS NOT NULL`);
  const stated = state.row(sql`SELECT MIN(due) AS due FROM ${STATED} WHERE due IS NOT NULL`);
  const of = (row: typeof parts): number | null =>
    row?.due === null || row?.due === undefined ? null : Number(row.due);
  return first(workDue(state, "asked"), of(parts), of(stated));
};

/** Does what members asked for, each in turn: a page or a picture of one, a part of another, the names of a third. */
const doAsked: Run = async (state, ctx, until) => {
  if (state.nothingReads() !== null) return false;
  let did = false;
  for (let went = true; went && state.now() < until; ) {
    went = false;
    const work = claimNext(state, "asked", new Set());
    if (work !== null) {
      went = true;
      if (work.what?.what === "pictures") await readNextPicture(state, ctx, work);
      // One step of a longer reading at a time, so that it holds up no other request.
      else await driveReading(state, ctx, work, work.what?.what === "whole" ? until : state.now());
    }
    if (await interpretNext(state, ctx)) went = true;
    if (await resolveStated(state, ctx)) went = true;
    did ||= went;
  }
  return did;
};

/** Resolves the names of the next stated reading that is due, as an interpreted part's are. */
async function resolveStated(state: AcquisitionState, ctx: CallContext): Promise<boolean> {
  const now = state.now();
  const row = state.row(sql`SELECT * FROM ${STATED} WHERE due <= ${now} ORDER BY due LIMIT 1`);
  if (row === null) return false;
  const [stated, document] = [String(row.stated), String(row.document) as Id<string>];
  // Tried again an hour later should this run be cut short, or the names not be taken now.
  state.write(null, (tx) => runIn(tx, sql`UPDATE ${STATED} SET due = ${now + HOUR} WHERE stated = ${stated}`));
  if (!inUse(state, ctx, document)) return true;
  const names = state.rows(sql`SELECT * FROM ${NAMED} WHERE source = ${stated} ORDER BY n`);
  const done = await resolveRows(state, ctx, document, names);
  if (done.ok || !["files_unavailable", "passages_unreadable"].includes(done.code))
    state.write(null, (tx) => runIn(tx, sql`UPDATE ${STATED} SET due = NULL WHERE stated = ${stated}`));
  return true;
}

const CONSUMERS: readonly (readonly [string, Phase, (state: AcquisitionState) => number | null, Run])[] = [
  ["text-asked", phase(3), askedDue, doAsked],
  ["text-reading", phase(4), readingDue, readFirst],
  ["text-calibration", phase(5), owedNext, async (state) => findOwed(state)],
];

const instantOf = (due: number | null): Instant | null => (due === null ? null : at(due));

// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export const consumersOf = (state: AcquisitionState): readonly ConsumerSpec[] =>
  CONSUMERS.map(([name, of, due, run]) => ({
    name,
    phase: of,
    holdsItself: false,
    wake: () => instantOf(due(state)),
    due: () => instantOf(due(state)),
    run: async (ctx) => ({ endedRows: await run(state, ctx, state.now() + RUN_MS) }),
  }));
