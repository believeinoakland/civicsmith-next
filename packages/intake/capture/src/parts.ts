// The parts of a captured page, as its readers see them, and a part made a document of its own. How they are planned
// and counted is in `plan.ts`, and how they are taken up in `gather.ts`.
import { readPublicAddress } from "@civicsmith/intake-fetch";
import { type Id, type Outcome, parseSha256, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Observation } from "@civicsmith/kernel-provenance";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { addressOf, nameFrom } from "./address.ts";
import { type Filed, type FileRefused, type Filing, file, told, transportOf } from "./filing.ts";
import { gradeNote } from "./grade.ts";
import { fileRow, intend, intended, isHeld, type Kept } from "./keep.ts";
import { beginParts, hostOf, isOpen, pageArrival, whyNot } from "./plan.ts";
import { rowOf, update } from "./rows.ts";
import { documentStanding, partInUse, seenDoc } from "./sight.ts";
import { armAll, type Named, page, type Run, type Standing, type State } from "./state.ts";
import { type DocRow, PART, type PartRow } from "./tables.ts";
import { orGivenUp, readKept } from "./taken.ts";
import { accept, must, refuse } from "./values.ts";

export { type PartsWorked, workParts } from "./gather.ts";
export { beginParts, closePlan, completeness, isLack, keepPlan, outstanding, planHeld } from "./plan.ts";

// ---- the parts of a page ----

export const partsOfStanding: Standing<typeof C.partsOf> = (state, ctx, target) =>
  documentStanding(state, ctx, target, "sight").map(() => ({ code: "document_unknown" }));
// canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
// canon:mqs8ht — A failed supporting file is recorded as failed
export const partsOfRun: Run<typeof C.partsOf> = async (state, ctx, { document: asked, after, limit }) => {
  const row = seenDoc(state, ctx, asked);
  if (row === null) return refuse("document_unknown");
  const { document } = row;
  const open = isOpen(state, document);
  const read = (from: number | null, most: number) =>
    state
      .rows(sql`SELECT * FROM ${PART} WHERE document = ${document} AND seq > ${from ?? -1} ORDER BY seq LIMIT ${most}`)
      .map((part) => rowOf(PART, part));
  const see = (part: PartRow): C.PagePart => ({
    address: part.address,
    kind: part.kind,
    held: part.capture === null ? null : { capture: part.capture, bytes: part.bytes ?? 0, mediaType: part.media_type },
    why: whyNot(part, open),
    reused: part.reused,
    document: part.filed_as === null ? null : (seenDoc(state, ctx, part.filed_as)?.document ?? null),
    heldFrom: part.capture === null ? null : partInUse(state, document, part.capture),
  });
  return page(state, `parts ${document}`, after, limit, read, see, (part) => part.seq);
};

// ---- a part as a document of its own ----

export const fileOnItsOwnStanding: Standing<typeof C.fileOnItsOwn> = (state, ctx, target) =>
  documentStanding(state, ctx, target, "contribute");

type RefusedFor = ReturnType<typeof fileOnItsOwnStanding>[number]["code"] | C.PartUnknown;
/** The page and its part as they stand, asked before the bytes are read and again as the part is filed. */
type Asked = { readonly page: DocRow; readonly part: PartRow & { readonly capture: Sha256Hex } };
function partAsked(
  state: State,
  ctx: CallContext,
  given: { readonly page: string; readonly part: string },
): Outcome<Asked, RefusedFor> {
  const [refused] = fileOnItsOwnStanding(state, ctx, given.page as Id<string>);
  if (refused !== undefined) return refuse(refused.code);
  const page = seenDoc(state, ctx, given.page);
  if (page === null) return refuse("document_unknown");
  const digest = parseSha256(given.part);
  if (!digest.ok) return refuse("part_unknown");
  // Of two addresses that served the same bytes, the one that is a document already, and then one that came protected, and
  // publicly.
  const [found] = state.rows(
    sql`SELECT * FROM ${PART} WHERE document = ${page.document} AND capture = ${digest.value}
        ORDER BY filed_as IS NULL, unprotected, signed_in, seq LIMIT 1`,
  );
  if (found === undefined) return refuse("part_unknown");
  return accept({ page, part: { ...rowOf(PART, found), capture: digest.value } });
}
/** The document a part is already, for the call; one that was removed since is none. */
function filedAs(state: State, ctx: CallContext, { part }: Asked): C.AlreadyHeld | null {
  const row = part.filed_as === null ? null : seenDoc(state, ctx, part.filed_as);
  if (row === null) return null;
  const { capture } = part;
  const grade = gradeNote(state, ctx, row.document);
  return {
    outcome: "already_held",
    document: row.document,
    arrival: null,
    capture,
    confirmed: "same_bytes",
    grade,
  };
}
/** What provenance records of it: that it was served with the page, by that arrival, whose letter it has. */
function servedWith({ page, part }: Asked, arrival: NonNullable<ReturnType<typeof pageArrival>>): Observation {
  const { address, fetched_by: by, fetched_at } = part;
  const through = by?.through ?? null;
  const pageThrough = arrival.transport?.through ?? null;
  const ofPage = pageThrough?.route === "archive" ? pageThrough.archivedAt : null;
  if (page.capture === null || arrival.by_actor === null || arrival.receipt_at === null)
    throw new TypeError("capture: a page that was fetched has its bytes, a receipt, and a member it was fetched for");
  return {
    route: "with_page",
    page: page.capture,
    pageDocument: page.document,
    pageArrival: { by: arrival.by_actor, at: arrival.receipt_at },
    locator: { locator: "address", address },
    retrievedFrom: by?.observed.servedFrom ?? address,
    servedBy: by?.observed.servedBy ?? hostOf(address),
    servedAt: fetched_at ?? arrival.at,
    archivedAt: ofPage === null ? null : through?.route === "archive" ? through.archivedAt : ofPage,
  };
}

/** How the part itself was fetched. The browser says nothing of how it loaded one as it rendered the page. */
// canon:tkead5 — Every submission carries the bytes as obtained and, per document, its provenance
function fetchedWith({ fetched_by: by, unprotected }: PartRow): Filing["fetched"] {
  if (by === null) return { unprotected };
  return { transport: transportOf(by, by.through), validators: { etag: null, lastModified: null }, unprotected };
}

// canon:1vxe1w — An image addressed by part belongs to an office container's own bytes; a web page's image is its own document
// canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
export const fileOnItsOwnRun: Run<typeof C.fileOnItsOwn> = async (state, ctx, given) => {
  const first = partAsked(state, ctx, given);
  if (!first.ok) return first;
  const already = filedAs(state, ctx, first.value);
  if (already !== null) return accept(already);
  const { capture, bytes, address, media_type: mediaType } = first.value.part;
  // Provenance would take no receipt of it at such an address.
  if (!addressOf(address).ok) return refuse("address_not_public");
  if (!isHeld(state, capture)) return refuse("files_unavailable");
  const going = intend(state, [capture]);
  if (!going.ok) return going;
  const kept: Kept = { digest: capture, bytes: bytes ?? 0, spool: fileRow(state, capture)?.spool ?? null };
  const named = readPublicAddress(address);
  const name = named.ok ? nameFrom(named.value) : null;
  type Answer = Outcome<Filed | C.AlreadyHeld, FileRefused | RefusedFor, Named>;
  const filed = await orGivenUp(state, kept, async (): Promise<Answer> => {
    const said = first.value.part.fetched_by?.observed.headers ?? [];
    const headers = Object.fromEntries(said.map((one) => [one.name.toLowerCase(), one.value]));
    // Its size was judged as it was taken up with the page.
    const read = await readKept(state, kept, { name, mediaType, address, headers, anySize: true });
    if (!read.ok) return refuse("files_unavailable");
    const { kind, page: markup } = read.value;
    return state.transact(ctx, (tx): Answer => {
      // The page may have gone meanwhile, or the part have been filed by another call.
      const now = partAsked(state, ctx, given);
      if (!now.ok) return now;
      const done = filedAs(state, ctx, now.value);
      if (done !== null) {
        intended(tx, [capture]);
        return accept(done);
      }
      const { page, part } = now.value;
      const arrival = pageArrival(state, part);
      if (arrival === null) throw new TypeError("capture: a page that holds parts has no arrival that brought them");
      const answer = file(state, tx, ctx, {
        kept,
        kind,
        name,
        nameFromAddress: true,
        mediaType,
        by: arrival.by_actor,
        receivedBy: page.received_by,
        holder: page.holder,
        limitedTo: null,
        observed: servedWith(now.value, arrival),
        evidence: null,
        letter: null,
        fetched: fetchedWith(part),
        weighing: { weighing: given.weighing, by: ctx.caller },
        askedFor: "as_its_source",
        asked: null,
        ownAct: false,
        archiveSave: "team_setting",
        // Fetch asks it of whoever was signed in themselves; of any other's it goes by the page's own.
        place: arrival.by_actor === ctx.caller ? arrival.signed_at : null,
      });
      if (!answer.ok) return answer;
      const { document, confirmed } = answer.value;
      // A page served with a page: nobody asked for what it names itself.
      if (confirmed === null && markup !== null)
        beginParts(state, tx, document, { begun: markup.begun, request: null, served: null });
      update(tx, PART, { document: page.document, capture }, { filed_as: document });
      return answer;
    });
  });
  if (!filed.ok) {
    const { code } = filed;
    if (code === "files_unavailable" || code === "document_unknown" || code === "part_unknown") return refuse(code);
    if (code === "not_a_session" || code === "capability_missing") return refuse(code);
    return must<never>(filed, "the filing of a part");
  }
  await armAll(state);
  return accept("outcome" in filed.value ? filed.value : told(state, ctx, filed.value));
};
