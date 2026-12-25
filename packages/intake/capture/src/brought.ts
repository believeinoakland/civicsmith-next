// Who captured a document and what for, and what was done to its standing since.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type ArrivalRow, arrivalRows } from "./arrivals.ts";
import { CAPTURE_PAGE_MAX } from "./declare.ts";
import { isPurposeKnown } from "./filing.ts";
import { isReceiptSeen, isSightingTold } from "./grade.ts";
import { documentsAfter, Hold, lastOf, placeRead, placeShown, type State, seesDocument } from "./state.ts";
import { COURSE, DOCUMENT, PURPOSE } from "./tables.ts";
import { accept, pageOf, refuse, textOrNull } from "./values.ts";

/** Who captured a document, and for whom where that differs, by its first arrival. Whoever made a redacted copy that
 *  another member approved is nobody it was captured for. */
function captorOf(arrivals: readonly ArrivalRow[]) {
  const [first] = arrivals;
  if (first === undefined) throw new TypeError("capture: the document has no arrival");
  const isForAnother = first.by !== first.caller && first.came !== "redacted";
  return { first, by: first.caller, onBehalfOf: isForAnother ? first.by : null };
}

// canon:p8n46s — Verifying a captured item is a named member's act
// canon:8399w9 — Capture grade
export const documentCourse: typeof C.documentCourse = (hold, ctx, document) => {
  const state = Hold.of(hold);
  if (!seesDocument(state, ctx, document)) return null;
  const { first, by, onBehalfOf } = captorOf(arrivalRows(state, document));
  return state
    .rows(sql`SELECT * FROM ${COURSE} WHERE document = ${document} ORDER BY n`)
    .filter(({ arrival }) => arrival === null || isSightingTold(state, ctx, document, String(arrival)))
    .map((row): C.DocumentCourse => {
      const when = { at: String(row.at) as Instant, by: textOrNull(row.by_actor) as Actor | null };
      const letter = String(row.letter) as C.ReceivedLetter;
      const reason = String(row.reason);
      switch (row.did) {
        case "captured":
          // As the grade note has it, where the call is told of no such arrival.
          return {
            did: "captured",
            at: first.at,
            by,
            onBehalfOf,
            letter: isReceiptSeen(state, ctx, first) ? letter : "C",
          };
        case "weighed": {
          const { classification, criticality } = row as unknown as C.Weighing;
          return { ...when, did: "weighed", weighing: { classification, criticality }, reason };
        }
        case "graded":
          return { ...when, did: "graded", letter, because: row.because as "second_sighting" | "part_unprotected" };
        default:
          return { ...when, did: row.did as "released" | "retired", reason };
      }
    });
};

/** What a document was captured for and who asked, as the call may be told: two that differ in what it may not see
 *  alone are one, or the second would tell that something was left out. */
// canon:fycvfs — A project's interest in material is a property of the project
// canon:ceh9dm — A question the viewer may not see is withheld whole from the list
function askedFor(state: State, ctx: CallContext, arrivals: readonly ArrivalRow[]): C.DocumentBrought["askedFor"] {
  const { first } = captorOf(arrivals);
  const told = new Map<string, C.DocumentBrought["askedFor"][number]>();
  for (const row of state.rows(sql`SELECT * FROM ${PURPOSE} WHERE document = ${first.document} ORDER BY n`)) {
    const whole = { question: textOrNull(row.question), project: textOrNull(row.project) } as C.Purpose;
    const question = isPurposeKnown(state, ctx, { question: whole.question, project: null }) ? whole.question : null;
    const project = isPurposeKnown(state, ctx, { question: null, project: whole.project }) ? whole.project : null;
    if (question === null && project === null) continue;
    // Where no member stood behind it, whoever made the call asked.
    const caller = arrivals.find(({ at }) => at === row.at)?.caller ?? first.caller;
    const asker = (textOrNull(row.asker) as Actor | null) ?? caller;
    told.set(JSON.stringify([question, project, asker]), { question, project, asker });
  }
  return [...told.values()];
}

// canon:1zj258 — Captures still held are listed per member and per project, each with its age, and never notified
// canon:m3nb22 — A count is a disclosure
export const documentsBrought: typeof C.documentsBrought = (hold, ctx, of, at, after, limit) => {
  const state = Hold.of(hold);
  const question = of !== null && "question" in of ? (of.question as Id<string>) : null;
  const project = of !== null && "project" in of ? (of.project as Id<string>) : null;
  if (!isPurposeKnown(state, ctx, { question, project })) return refuse("purpose_unknown");
  const from = after === null ? 0 : placeRead(state, "brought", after);
  if (from === null || (after !== null && (from < 1 || from > lastOf(state, DOCUMENT))))
    return refuse("position_malformed");

  const most = pageOf(limit, CAPTURE_PAGE_MAX);
  const seen: { readonly n: number; readonly document: C.InformationId }[] = [];
  for (let last: number | null = from; last !== null && seen.length <= most; ) {
    const batch = documentsAfter(state, last, at, of ?? {}, CAPTURE_PAGE_MAX);
    for (const one of batch) if (seen.length <= most && seesDocument(state, ctx, one.document)) seen.push(one);
    last = batch.length < CAPTURE_PAGE_MAX ? null : (batch.at(-1)?.n ?? null);
  }
  const items = seen.slice(0, most);
  const end = items.at(-1);
  return accept({
    items: items.map(({ document }) => {
      const arrivals = arrivalRows(state, document);
      const { by, onBehalfOf } = captorOf(arrivals);
      return { document, by, onBehalfOf, askedFor: askedFor(state, ctx, arrivals) };
    }),
    next: end !== undefined && seen.length > most ? placeShown(state, "brought", end.n) : null,
  });
};
