// What is made of a document once it is in use: the digests two copies are compared by, a page as it looked, and the
// links it carries. Each is made again from the file and its parts, and none is evidence.
import { beginCapture, type CapturePlan, finishCapture, readPlan } from "@civicsmith/found-html-capture";
import { digests, type StackHandler, stackRegistry } from "@civicsmith/found-recognisers";
import { fenceOf } from "@civicsmith/intake-fetch";
import { type Id, type Instant, type Outcome, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, readFile, sql } from "@civicsmith/kernel-store";
import type {
  Capturing,
  Companion,
  DocumentDigests,
  DocumentNotInUse,
  DocumentUnknown,
  FilesUnavailable,
  NotAPage,
  NotDerivedYet,
  PageOverBound,
} from "../contract.ts";
import { keyOf } from "./address.ts";
import { fileHeldFrom } from "./held.ts";
import { keep, loosen, readHeld } from "./keep.ts";
import { pageText } from "./kinds.ts";
import { judgeLinks } from "./links.ts";
import { accept, refuse } from "./outcome.ts";
import { notePage, pageOf } from "./parts.ts";
import { planAgain, servedPage } from "./replan.ts";
import { isPaused } from "./requests.ts";
import { documentRow, seenRow, useOf } from "./sight.ts";
import { CaptureState, runIn } from "./state.ts";
import { COMPANION, DIGEST, DOCUMENT, FILE, LINK, PAGE_PLAN, PART, REQUEST } from "./tables.ts";
import { json, numberOrNull, textOrNull, written } from "./values.ts";

// The platform's text coders, which Workers and Node both provide as globals, typed for what is used of them here.
const Platform = globalThis as unknown as {
  readonly TextEncoder: new () => { encode(text: string): Uint8Array };
  readonly TextDecoder: new () => { decode(bytes: Uint8Array): string };
};

/** The address a page is read against where it is of none: nothing in it then resolves but what is whole by itself. */
const NOWHERE = "about:blank";
/** The method of comparing what is no page: its own bytes. */
const BY_BYTES = "bytes/1";

/** Makes what a document owes, where it is in use; `false` where the files could not be reached and it is tried
 *  again. A document that has just come out of use is told of again, and so is a page as its parts stop coming
 *  (`remake`); while they wait for a member it is made of what is held. */
// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
export async function derive(state: CaptureState, ctx: CallContext, document: string): Promise<boolean> {
  const row = documentRow(state, document);
  if (row === null || row.capture === null || useOf(state, ctx, document)?.inUse !== true) return true;
  const coming = state
    .rows(sql`SELECT * FROM ${REQUEST} WHERE document = ${document} AND work IS NOT NULL AND state <> 'needs_login'`)
    .some((request) => !isPaused(state, request));
  if (coming) return true;
  if (row.page === null) {
    const capture = String(row.capture);
    state.write(null, (tx) =>
      runIn(
        tx,
        sql`INSERT INTO ${DIGEST} (document, rendition, evidentiary, normalized, method) VALUES (${document}, ${capture}, ${capture}, '[]', ${BY_BYTES}) ON CONFLICT DO NOTHING`,
      ),
    );
  } else {
    const made = state.row(sql`SELECT document FROM ${COMPANION} WHERE document = ${document}`);
    if (made === null && !(await derivePage(state, row))) return false;
  }
  judgeLinks(state, ctx, document);
  return true;
}

/** The recognizer whose rules a page is compared by: the one that knows it for certain, else the one that assumes
 *  nothing. */
// canon:k9m1nc — Digests beyond identity are computed only when the stack was identified with certainty
// canon:f40kxj — Regions and digests
function handlerOf(html: string, address: string | null): StackHandler {
  const registry = stackRegistry();
  const found = registry.identify({ text: html, locator: address });
  if (found.confidence === "certain" || found.handler.conservative === true) return found.handler;
  return registry.all().find(({ conservative }) => conservative === true) ?? found.handler;
}

async function derivePage(state: CaptureState, row: Row): Promise<boolean> {
  const document = String(row.document);
  const capture = String(row.capture) as Sha256Hex;
  const size = Number(row.bytes);
  const bytes = await readHeld(state, capture, 0, Math.max(1, size));
  if (bytes === null || bytes.length !== size) return false;
  const plan = state.row(sql`SELECT * FROM ${PAGE_PLAN} WHERE document = ${document}`);
  const charset =
    textOrNull(plan?.charset) ??
    /charset\s*=\s*"?([^\s;"]+)/i.exec(String(row.media_type ?? ""))?.[1] ??
    servedPage(state, document)?.charset;
  const html = pageText(bytes, charset ?? null) ?? "";
  const address = textOrNull(row.address);

  const handler = handlerOf(html, address);
  const context = { locator: address, text: html, contentType: textOrNull(row.media_type), charset: charset ?? null };
  const made = digests(bytes, handler, context);
  const normalized = made.applied.map(({ rule, count, bytes: volume }) => ({ family: rule, count, bytes: volume }));

  const read = plan === null ? null : readPlan(json(plan.plan));
  const again = plan === null ? await planAgain(state, row, html, charset ?? null) : null;
  if (again === "again") return false;
  const settled = again ?? (read?.ok === true ? read.plan : null);
  const begun: { readonly ok: boolean; readonly plan?: CapturePlan } =
    settled === null ? beginCapture({ html, base: address ?? NOWHERE }) : { ok: true, plan: settled };
  const at = state.instant();
  const page =
    begun.plan === undefined
      ? null
      : finishCapture(begun.plan, html, { fence: fenceOf(state.given.fetching), primarySha: capture, at });
  const looked = page === null ? null : new Platform.TextEncoder().encode(page.companion);
  const digest = looked === null ? null : await keep(state, looked, `page:${document}`, "derived");
  if (digest === "files_unavailable") return false;
  const host = hostOf(address);
  return state.write(null, (tx) => {
    const [alive] = runIn(tx, sql`SELECT document FROM ${DOCUMENT} WHERE document = ${document}`);
    if (alive === undefined) return true;
    // Another page that looked the same may have been removed meanwhile, and the copy with it: it is made again.
    const kept = runIn(tx, sql`SELECT going FROM ${FILE} WHERE capture = ${digest} AND kind = 'derived'`)[0]?.going;
    if (digest !== null && kept !== 0) return false;
    runIn(
      tx,
      sql`INSERT INTO ${DIGEST} (document, rendition, evidentiary, normalized, method) VALUES (${document}, ${made.rendition}, ${made.evidentiary}, ${written(normalized)}, ${`${handler.key}/${handler.version}`}) ON CONFLICT (document) DO UPDATE SET rendition = excluded.rendition, evidentiary = excluded.evidentiary, normalized = excluded.normalized, method = excluded.method`,
    );
    if (page === null || digest === null) {
      notePage(tx, document, { unmade: true });
      return true;
    }
    for (const old of runIn(tx, sql`SELECT digest FROM ${COMPANION} WHERE document = ${document}`))
      loosen(tx, String(old.digest), "derived");
    runIn(
      tx,
      sql`INSERT INTO ${COMPANION} (document, digest, made) VALUES (${document}, ${digest}, ${at}) ON CONFLICT (document) DO UPDATE SET digest = excluded.digest, made = excluded.made`,
    );
    runIn(tx, sql`UPDATE ${FILE} SET loose = 0 WHERE capture = ${digest} AND kind = 'derived'`);
    // canon:gh4hs4 — A captured page's outbound links are evidence, never blanked and never left live
    page.links.forEach((link, place) => {
      const sort = SORTS[link.type];
      const refused = link.reason ?? null;
      runIn(
        tx,
        sql`INSERT INTO ${LINK} (document, place, written, address, address_key, sort, refused, host, in_furniture, at) VALUES (${document}, ${place}, ${link.ref}, ${link.address}, ${link.address === null ? null : keyOf(link.address)}, ${sort}, ${refused}, ${host}, ${link.chrome ? 1 : 0}, ${at}) ON CONFLICT (document, place) DO UPDATE SET sort = excluded.sort, refused = excluded.refused`,
      );
    });
    return true;
  });
}

// canon:2c79mb — Every link is put in one of four partitions
const SORTS = { anchor: "inside", intra: "alongside", deferred: "deferred", refused: "refused" } as const;

const hostOf = (address: string | null): string | null =>
  /^[a-z]+:\/\/([^/?#:]+)/i.exec(address ?? "")?.[1]?.toLowerCase() ?? null;

// canon:k3bxyg — Three digests are kept: identity, rendition and evidentiary
// canon:fhj2ah — What was normalized is recorded by family, count and volume
export function digestsOf(
  capturing: Capturing,
  ctx: CallContext,
  document: Id<string>,
): Outcome<DocumentDigests, DocumentUnknown | DocumentNotInUse | NotDerivedYet> {
  const state = CaptureState.of(capturing);
  const row = seenRow(state, ctx, document);
  if (row === null) return refuse("document_unknown");
  if (useOf(state, ctx, document)?.inUse !== true) return refuse("document_not_in_use");
  const made = state.row(sql`SELECT * FROM ${DIGEST} WHERE document = ${document}`);
  if (made === null || row.capture === null) return refuse("not_derived_yet");
  return accept({
    identity: String(row.capture) as Sha256Hex,
    rendition: String(made.rendition) as Sha256Hex,
    evidentiary: String(made.evidentiary) as Sha256Hex,
    normalized: json<DocumentDigests["normalized"]>(made.normalized),
    method: String(made.method),
  });
}

/** How the companion names a part it shows, and one it cannot. */
const SHOWN = /about:capture#([0-9a-f]{64})/g;
const UNSHOWN = "about:capture#unavailable";

// canon:ydwpgt — The render companion is derived, labeled and separately hashed, with its scripts removed
// canon:08b9zg — No live link survives in a render companion, and no address is lost
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export async function companionOf(
  capturing: Capturing,
  ctx: CallContext,
  document: Id<string>,
): Promise<
  Outcome<Companion, DocumentUnknown | NotAPage | DocumentNotInUse | NotDerivedYet | PageOverBound | FilesUnavailable>
> {
  const state = CaptureState.of(capturing);
  const row = seenRow(state, ctx, document);
  if (row === null) return refuse("document_unknown");
  if (row.page === null) return refuse("not_a_page");
  if (useOf(state, ctx, document)?.inUse !== true) return refuse("document_not_in_use");
  const made = state.row(sql`SELECT * FROM ${COMPANION} WHERE document = ${document}`);
  if (made === null) return refuse(pageOf(row)?.unmade === true ? "page_over_bound" : "not_derived_yet");
  const digest = String(made.digest) as Sha256Hex;
  const size = numberOrNull(
    state.row(sql`SELECT bytes FROM ${FILE} WHERE capture = ${digest} AND kind = 'derived'`)?.bytes,
  );
  const read = await readFile(state.given.derived, digest, { offset: 0, length: Math.max(1, size ?? 1) });
  if (!read.ok) return refuse("files_unavailable");
  const stored = new Platform.TextDecoder().decode(read.value.bytes);
  const out = new Map<string, boolean>();
  const isOut = (capture: string): boolean => {
    const known = out.get(capture);
    if (known !== undefined) return known;
    const held = state.row(
      sql`SELECT place FROM ${PART} WHERE document = ${document} AND capture = ${capture} LIMIT 1`,
    );
    const withheld = held === null || fileHeldFrom(state, document, capture as Sha256Hex) !== null;
    out.set(capture, withheld);
    return withheld;
  };
  const html = stored.replace(SHOWN, (shown, capture: string) => (isOut(capture) ? UNSHOWN : shown));
  return accept({
    of: String(row.capture) as Sha256Hex,
    digest: html === stored ? digest : sha256(html),
    html,
    made: String(made.made) as Instant,
    // Its label names the mark once.
    unavailable: html.split(UNSHOWN).length - 2,
  });
}
