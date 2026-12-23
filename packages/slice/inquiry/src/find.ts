// Questions as a search looks at them, under the call's own sight, and the one relationship a walk follows from them: a
// hunch, while it is held, and only in the question that holds it.
import { type Holding, instantHeld, keysHeld, numberHeld } from "@civicsmith/found-query";
import {
  type CountAsk,
  type FindDeclaration,
  type FindField,
  type FindRecord,
  findField,
  findParts,
  type NeighboursAsk,
  type NeighboursPage,
  type Relationship,
  type RelationshipId,
  type RelationshipKindName,
  searchOver,
} from "@civicsmith/kernel-dimension";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import { type Content, contentNamed } from "@civicsmith/slice-content";
import { isUntaken } from "./asking.ts";
import { dayOf, zoneOf } from "./days.ts";
import { INQUIRY_TYPE } from "./ids.ts";
import { conclusionMade } from "./life.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept } from "./outcome.ts";
import { batches } from "./positions.ts";
import { heldOf, legKey, type Question, questionOf } from "./question.ts";
import { subjectsSeen } from "./reads.ts";
import { Eyes, startedBy } from "./sight.ts";
import type { InquiryState } from "./state.ts";
import { LEG, LETTER, QUESTION, SUBJECT } from "./tables.ts";
import { plain } from "./values.ts";
import { restsOn } from "./write.ts";

const STATES = ["surfaced", "open", "deferred", "dismissed", "concluded", "divided"];
const LETTERS = ["A", "B", "C", "D", "unrated", "undetermined"];

// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export const INQUIRY_FIND_FIELDS: readonly FindField[] = Object.freeze([
  findField("state", "closed", { values: STATES }),
  findField("asked_by", "id"),
  findField("asked", "date"),
  findField("surfaced", "closed", { values: ["yes", "no"] }),
  findField("claim", "closed", { values: ["yes", "no"] }),
  findField("legs", "number"),
  findField("capture", "closed", { values: LETTERS }),
  findField("connection", "closed", { values: LETTERS }),
]);

/** The most questions one look goes through. */
const LOOK_MAX = 1000;
/** A place in the order questions were made in, newest first. */
const PLACE = /^\d{1,16}$/;

function searched(state: InquiryState, ctx: CallContext, eyes: Eyes, row: Row, question: Question): FindRecord {
  const { id, words, state: stands, extras, versions, live } = question;
  const seq = String(row.seq);
  const day = dayOf(state, extras.at);
  const event = startedBy(state, id);
  const legs = live.legs.filter((leg) => eyes.seesTarget(leg.target, event(null, legKey(leg))));
  const about = subjectsSeen(state, ctx, question);
  const concerns = about.flatMap((one) => ("entity" in one ? [one.entity as string as Id<string>] : []));
  const claimed =
    conclusionMade(question) !== null || versions.some((one) => one.claim !== null && isHeld(question, one.name));
  const askedBy = isUntaken(question) ? null : extras.askedBy;
  const isMachines = extras.origin.from === "machine" || (extras.origin.from === "package" && extras.origin.surfaced);
  const fields: Readonly<Record<string, () => Holding | null>> = {
    state: () => keysHeld(stands),
    asked_by: () => keysHeld(askedBy),
    asked: () => instantHeld(extras.at),
    surfaced: () => keysHeld(isMachines ? "yes" : "no"),
    claim: () => keysHeld(claimed ? "yes" : "no"),
    legs: () => numberHeld(legs.length),
    capture: () => keysHeld(String(row.capture)),
    connection: () => keysHeld(String(row.connection)),
  };
  const cites = () => {
    const passages = legs.flatMap(({ target }) => (target.kind === "content" ? [target] : []));
    return contentNamed(state.given.contents, ctx, passages.slice(0, 200))
      .filter((one): one is Content => one !== null)
      .map((one) => ({ document: one.document, extent: plain<JsonValue>(one.place) }));
  };
  return {
    place: { at: seq, id },
    type: INQUIRY_TYPE,
    concerns: () => concerns,
    cites,
    texts: () => [
      words,
      ...versions.filter((one) => isHeld(question, one.name)).flatMap((one) => [one.description, one.claim ?? ""]),
    ],
    field: (name) => fields[name]?.() ?? null,
    during: (on) => day >= on.from && day <= on.to,
    item: () => ({
      record: id,
      type: INQUIRY_TYPE,
      shown: findParts({
        words,
        state: stands,
        asked_by: askedBy,
        asked: extras.at,
        surfaced: isMachines,
        claim: conclusionMade(question)?.claim,
        legs: legs.length,
        // The letters as they stood when last worked out, and when that was, which whoever shows one says.
        // canon:xndp3h — Strength is derived, never stated
        capture: String(row.capture),
        connection: String(row.connection),
        strength_as_of: row.at === null ? null : String(row.at),
      }),
      concerns,
      cites: cites(),
      grounds: { basis: { cites: [] }, grade: null },
      valid: null,
    }),
  };
}
const isHeld = (question: Question, version: string): boolean => heldOf(question, version)?.expunged === false;

/** The questions the call may see, newest first, after a place: those about something asked, where any is. */
function* records(state: InquiryState, ctx: CallContext, ask: CountAsk, from: number): Generator<FindRecord> {
  const eyes = new Eyes(state, ctx);
  const entities = JSON.stringify(ask.entities ?? []);
  const documents = JSON.stringify(ask.documents ?? []);
  const rows = batches(
    from,
    (row: Row) => Number(row.seq),
    (before) =>
      state.rows(
        sql`SELECT q.seq, q.question, coalesce(l.capture, 'undetermined') AS capture, coalesce(l.connection, 'undetermined') AS connection, l.at FROM ${QUESTION} q LEFT JOIN ${LETTER} l ON l.question = q.question WHERE q.seq < ${before} AND (${ask.entities === null ? 1 : 0} = 1 OR EXISTS (SELECT 1 FROM ${SUBJECT} s WHERE s.question = q.question AND s.subject IN (SELECT value FROM json_each(${entities})))) AND (${ask.documents === null ? 1 : 0} = 1 OR EXISTS (SELECT 1 FROM ${LEG} g WHERE g.question = q.question AND g.stands = 'live' AND g.target IN (SELECT value FROM json_each(${documents})))) ORDER BY q.seq DESC LIMIT 100`,
      ),
  );
  for (const row of rows) {
    const question = questionOf(state, ctx, row.question);
    if (question !== null) yield searched(state, ctx, eyes, row, question);
  }
}

export const findDeclaration = (state: InquiryState): FindDeclaration => ({
  ...searchOver(
    INQUIRY_FIND_FIELDS,
    () => ({ zone: zoneOf(state), most: LOOK_MAX, places: PLACE }),
    (ctx, ask) => (after) => records(state, ctx, ask, after === null ? Number.MAX_SAFE_INTEGER : Number(after.at)),
  ),
  recordedAt: null,
});

// ---- the walk ----

export const HUNCH_KIND = { name: "question_hunch", graded: false, hubBound: 1000, class: "hunch" } as const;

/** The hunches a question holds at one of its ends, for a walk in that question alone. */
// canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
// canon:3ms3r3 — While open, a hunch links the evidence it joins
export function neighboursOf(
  state: InquiryState,
  kind: RelationshipKindName,
  ctx: CallContext,
  ask: NeighboursAsk,
): Outcome<NeighboursPage, ForeignCode> {
  const none: NeighboursPage = { items: [], next: null, hub: null };
  const { inquiry = null, node } = ask;
  const question = inquiry === null ? null : questionOf(state, ctx, inquiry);
  if (question === null || (ask.kinds !== null && !ask.kinds.includes(kind))) return accept(none);
  const eyes = new Eyes(state, ctx);
  const event = startedBy(state, question.id);
  const items = question.live.legs.flatMap((leg): Relationship[] => {
    if (!leg.hunch || !eyes.seesTarget(leg.target, event(null, legKey(leg)))) return [];
    return restsOn(leg.target)
      .filter((to) => node === question.id || node === to)
      .map((to) => ({
        id: `${question.id}/${legKey(leg)}/${to}` as RelationshipId,
        from: question.id,
        to,
        kind,
        owner: PACKAGE_NAME,
        valid: { valid: { from: null, to: null } },
        grounds: { basis: { cites: [] }, grade: null },
        undeterminedAt: false,
        timeless: true,
        inquiry: question.id,
      }));
  });
  const from = ask.after === null ? 0 : Number(ask.after);
  const page = items.slice(from, from + ask.limit);
  const next = from + page.length < items.length ? (String(from + page.length) as NeighboursPage["next"]) : null;
  return accept({ items: page, next, hub: null });
}
