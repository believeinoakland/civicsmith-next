// A page's parts as they are told, and a part made a document of its own.
import { type AlreadyHeld, arrivalsOf, CAPTURE_PAGE_MAX, type Captured, gradeOf } from "@civicsmith/intake-capture";
import { keptFiles, whyOutOfUse } from "@civicsmith/intake-captured-files";
import { keepDocumentPlace } from "@civicsmith/intake-member-sign-ins";
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { ServedWithPage } from "@civicsmith/kernel-provenance";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { AnswerOf, ArgsOf } from "./declare.ts";
import { sees } from "./entries.ts";
import { fileKept, PLAIN } from "./filing.ts";
import { planOf, type ServedWith, wholeness } from "./pages.ts";
import { actRefused, isBrought, orderAfter, orNull, positionAt, type Rows, rowsIn, runIn, State } from "./state.ts";
import { PAGE, PART } from "./tables.ts";
import { accept, limitOf, only, refuse } from "./values.ts";

// ---- as they are told ----

/** Whether a page was read for its parts, here: in a copy put back it is only once it was read again. */
function isRead(state: State, document: string): boolean {
  const [page] = state.rows(sql`SELECT state FROM ${PAGE} WHERE document = ${document}`);
  return page?.state === "unreadable" || (page?.state === "read" && planOf(state.rows, document) !== null);
}
/** A part as it is told: the document it was made where `sees` says that it may be. */
function told(state: State, row: Row, isComing: boolean, isSeen: (document: string) => boolean): C.PagePart {
  const document = String(row.document) as Id<string>;
  const capture = orNull(row.capture) as Sha256Hex | null;
  const made = orNull(row.made);
  return {
    address: String(row.address),
    kind: String(row.kind) as C.PagePart["kind"],
    held: capture === null ? null : { capture, bytes: Number(row.bytes), mediaType: orNull(row.media_type) },
    why: (orNull(row.why) ?? (capture === null && !isComing ? "deferred" : null)) as C.PagePart["why"],
    reused: Number(row.reused) === 1,
    document: made !== null && isSeen(made) ? (made as Captured["document"]) : null,
    heldFrom: capture === null ? null : whyOutOfUse(state.given.fileHold, document, capture),
  };
}

// canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
export async function partsRun(
  state: State,
  ctx: CallContext,
  { document, after, limit: asked }: ArgsOf<typeof C.partsOf>,
): Promise<AnswerOf<typeof C.partsOf>> {
  if (!sees(state, ctx, document)) return refuse("document_unknown");
  const list = `parts\n${document}`;
  const from = orderAfter(state, list, after, -1);
  if (!from.ok) return from;
  const limit = limitOf(asked, CAPTURE_PAGE_MAX);
  const found = isRead(state, document)
    ? state.rows(
        sql`SELECT * FROM ${PART} WHERE document = ${document} AND (${from.value} < 0 OR (place, n) >
          ((SELECT place FROM ${PART} WHERE document = ${document} AND n = ${from.value}), ${from.value})) ORDER BY place, n LIMIT ${limit + 1}`,
      )
    : [];
  const shown = found.slice(0, limit);
  const last = shown.at(-1);
  const isComing = isBrought(state.rows, document);
  return accept({
    items: shown.map((row) => told(state, row, isComing, (made) => sees(state, ctx, made))),
    next: found.length > limit && last !== undefined ? positionAt(state, list, Number(last.n)) : null,
  });
}
export const pageParts: typeof C.pageParts = (handle, document) => {
  const state = State.of(handle);
  if (!isRead(state, document)) return null;
  const isComing = isBrought(state.rows, document);
  return state
    .rows(sql`SELECT * FROM ${PART} WHERE document = ${document} ORDER BY place, n`)
    .map((row) => told(state, row, isComing, () => true));
};
// canon:61jach — A rendered capture's completeness is stated apart from its grade
export const wholenessOf: typeof C.wholenessOf = (handle, documents) => {
  const state = State.of(handle);
  if (documents.length > CAPTURE_PAGE_MAX) throw new RangeError("gathering: more documents than one read answers");
  return documents.map((document) => wholeness(state.rows, document));
};

// ---- a document of its own ----

/** A part as provenance has it: served with the arrival of the page that it came with. */
function observed(state: State, page: Row, part: Row, served: ServedWith): ServedWithPage {
  const document = String(page.document) as Id<string>;
  const arrival = arrivalsOf(state.given.capturing, document).find((one) => one.arrival === served.arrival);
  if (arrival?.by == null) throw new TypeError("gathering: a part names no arrival of its page that was fetched");
  const { retrievedFrom, servedBy, servedAt, archivedAt } = served;
  return {
    route: "with_page",
    page: String(page.capture) as Sha256Hex,
    pageDocument: document,
    pageArrival: { by: arrival.by, at: arrival.at as Instant },
    locator: { locator: "address", address: String(part.address) },
    retrievedFrom,
    servedBy,
    servedAt,
    archivedAt,
  };
}

// canon:1vxe1w — An image addressed by part belongs to an office container's own bytes; a web page's image is its own document
// canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
export async function ownRun(
  state: State,
  ctx: CallContext,
  { page: document, part: capture, weighing }: ArgsOf<typeof C.fileOnItsOwn>,
): Promise<AnswerOf<typeof C.fileOnItsOwn>> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  if (!sees(state, ctx, document)) return refuse("document_unknown");
  const [page] = state.rows(sql`SELECT * FROM ${PAGE} WHERE document = ${document}`);
  const partIn = (rows: Rows): Row | undefined =>
    rows(
      sql`SELECT * FROM ${PART} WHERE document = ${document} AND capture = ${capture} ORDER BY made IS NULL, place, n LIMIT 1`,
    )[0];
  /** The document it is already, as far as the call may see that. */
  const madeOf = (one: Row): Captured["document"] | null => {
    const made = orNull(one.made);
    return made !== null && sees(state, ctx, made) ? (made as Captured["document"]) : null;
  };
  const part = partIn(state.rows);
  if (page === undefined || part === undefined) return refuse("part_unknown");
  const made = madeOf(part);
  if (made !== null) return alreadyOwn(state, ctx, made, part);
  const file = keptFiles(state.given.fileHold).known(capture as Sha256Hex);
  if (file === null) throw new TypeError("gathering: a part's file is not held");
  const served = JSON.parse(String(part.served)) as ServedWith;
  const address = String(part.address);
  let meanwhile: Captured["document"] | null = null;
  const filed = await fileKept(
    state,
    ctx,
    file,
    { base: address, charset: null, request: null, rendered: null },
    {
      ...PLAIN,
      mediaType: orNull(part.media_type),
      observed: observed(state, page, part, served),
      transport: served.transport,
      weighing: { ...weighing, by: ctx.caller },
      limitedTo: "as_source",
      place: served.place,
      heldOpenly: "answer",
    },
    (tx) => {
      const over = actRefused(state, ctx);
      if (over !== null) return refuse(over);
      const now = partIn(rowsIn(tx));
      if (now === undefined) return refuse("part_unknown");
      // Another call made it one meanwhile.
      meanwhile = madeOf(now);
      return meanwhile === null ? accept(true) : refuse("part_made");
    },
    (tx, { document: own }) => {
      runIn(tx, sql`UPDATE ${PART} SET made = ${own} WHERE document = ${document} AND capture = ${capture}`);
      // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
      keepDocumentPlace(state.given.signIns, tx, own, { document: document as Id<string> });
    },
  );
  if (filed.ok) return filed;
  if (meanwhile !== null) return alreadyOwn(state, ctx, meanwhile, part);
  // Of all that is stated here, only the address can be what no receipt could state.
  if (filed.code === "observation_malformed") return refuse("address_not_public");
  return only(filed, OWN_CODES, "a part filed on its own");
}
const OWN_CODES = [
  "not_a_session",
  "capability_missing",
  "document_unknown",
  "part_unknown",
  "letter_as_sent",
  "files_unavailable",
] as const;
function alreadyOwn(
  state: State,
  ctx: CallContext,
  document: Captured["document"],
  part: Row,
): AnswerOf<typeof C.fileOnItsOwn> {
  const grade = gradeOf(state.given.capturing, ctx, document);
  if (!grade.ok) return refuse("document_unknown");
  const held: AlreadyHeld = {
    outcome: "already_held",
    document,
    arrival: null,
    capture: String(part.capture) as Sha256Hex,
    confirmed: "same_bytes",
    served: null,
    grade: grade.value,
  };
  return accept(held);
}
