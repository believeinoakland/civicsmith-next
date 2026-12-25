// A captured page: reading it for the parts it names, writing what it names, and how whole it is.
import { decodeText } from "@civicsmith/found-formats-container";
import {
  beginCapture,
  type CapturePlan,
  finishCapture,
  nextFetch,
  normalizeAddress,
  type PartRecord,
  pageBounds,
  planJson,
  scanPage,
} from "@civicsmith/found-html-capture";
import { stackRegistry } from "@civicsmith/found-recognisers";
import type { Completeness, PartNotHeld, Transport } from "@civicsmith/intake-capture";
import { type FileKept, keptFiles, nameFile } from "@civicsmith/intake-captured-files";
import {
  type BrowserDown,
  type BrowserFull,
  fenceOf,
  type RenderLoad,
  type SourcePlace,
} from "@civicsmith/intake-fetch";
import { type Id, type Instant, type Outcome, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { ended, isBrought, orNull, type Rows, rowsIn, runIn, type State } from "./state.ts";
import { ARCHIVE, BEGUN, ENTRY, PAGE, PART, PLAN } from "./tables.ts";
import { accept, refuse } from "./values.ts";

/** A part's file, kept. */
export type PartFile = { readonly capture: Sha256Hex; readonly bytes: number; readonly mediaType: string | null };
/** How a part was served: from which address, by which host or archive, and when; when the archive took it, `null` where
 *  none served it and `not_told` where the archive didn't say; the place it was signed in at, `null` for not; and what was observed of its fetch, `null` for what the browser loaded. */
export type ServedAs = {
  readonly retrievedFrom: string;
  readonly servedBy: string;
  readonly servedAt: Instant;
  readonly archivedAt: Instant | "not_told" | null;
  readonly place: SourcePlace | null;
  /** Whether anyone on the way could have changed it, its connection being unprotected. */
  readonly unprotected: boolean;
  readonly transport: Transport | null;
};
/** The same as its row keeps it, with the arrival of the page that the part was served with. */
export type ServedWith = ServedAs & { readonly arrival: string };
/** One thing a page loaded as it was rendered: `file` where it completed and is kept. */
export type LoadKept = Pick<RenderLoad, "address" | "addressSha256" | "kind" | "outcome"> & {
  readonly file: PartFile | null;
  readonly as: ServedAs;
};
/** How a page was rendered: how that ended, what the source had sent, and what was loaded. */
export type RenderKept = {
  readonly ended: NonNullable<Completeness["rendered"]>;
  readonly served: PartFile & { readonly address: string; readonly as: ServedAs };
  readonly loads: readonly LoadKept[];
};

/** What a page was read to name, as plain data. */
export type PageRead =
  | {
      readonly page: "read";
      readonly shell: boolean;
      readonly plan: string;
      readonly parts: readonly {
        readonly place: number;
        readonly address: string;
        readonly kind: string;
        /** Why it is never asked for; `null` for one to come. */
        readonly why: PartNotHeld | null;
      }[];
    }
  | { readonly page: "unreadable"; readonly why: PartNotHeld; readonly named: number | null };

/** The reasons for which `found/html-capture` only holds a part back: it is still to come. */
const HELD_BACK: readonly string[] = ["deferred", "platform_limit"];
/** What relative addresses are read against where a page has no address: none of them resolves. */
const NOWHERE = "about:blank";

/** What a page's file reads as; or why it can't be read, `files_unavailable` where that is only for now. It is part of the
 *  capture, so it awaits no safety verdict, and gives out nothing. */
// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
export async function markupOf(
  state: State,
  file: Pick<FileKept, "capture" | "bytes">,
  charset: string | null,
): Promise<Outcome<string, "files_unavailable" | "page_too_large" | "page_unreadable">> {
  // Text of two bytes a character may be twice as long as what the bound is of; past that no reading can be within it.
  if (file.bytes > 2 * pageBounds.bytes.bound) return refuse("page_too_large");
  const held = await keptFiles(state.given.fileHold).read(file.capture, 0, file.bytes);
  if (!held.ok) return refuse(held.code === "files_unavailable" ? held.code : "page_unreadable");
  const decoded = decodeText(held.value, { declared: charset, kind: "html" });
  return decoded.ok ? accept(decoded.text) : refuse("page_unreadable");
}
/** Whether a page is only an application's shell. */
// canon:v4374t — A shell is recognized and not captured as evidence
export const isShell = (text: string, locator: string | null, charset: string | null): boolean =>
  stackRegistry().identify({ text, locator, charset, contentType: "text/html" }).shell === true;

/** What the plan of a page names by now, with why each that is never asked for is not. No request is allowed the plan,
 *  so it takes every part up at once and holds back all that it would ask for. */
export function namedBy(state: State, plan: CapturePlan, html: string, primarySha: string): readonly PartRecord[] {
  const context = stepIn(state);
  if (nextFetch(plan, context) !== null) throw new TypeError("gathering: a plan allowed no request asked for one");
  return finishCapture(plan, html, { ...context, primarySha }).records;
}
/** What a plan is given to take a part up. */
export const stepIn = (state: State) => ({ fence: fenceOf(state.given.fetching), at: state.instant() });
export const NO_REQUEST = { platformCeiling: 0, platformMargin: 0, alreadySpent: 0 } as const;
/** Why a plan's record says that a part is not held; `null` for one that is still to come. */
export const whyOf = ({ reason }: PartRecord): PartNotHeld | null =>
  reason === undefined || HELD_BACK.includes(reason) ? null : reason;

/** Reads a page's file for the parts it names, asking no source; `null` where the files can't be reached. */
// canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
export async function readPage(
  state: State,
  file: Pick<FileKept, "capture" | "bytes">,
  base: string | null,
  charset: string | null,
): Promise<PageRead | null> {
  const markup = await markupOf(state, file, charset);
  if (!markup.ok)
    return markup.code === "files_unavailable" ? null : { page: "unreadable", why: markup.code, named: null };
  const html = markup.value;
  const scan = scanPage(html);
  if (!scan.ok) return { page: "unreadable", why: scan.code, named: scan.code === "page_too_large" ? null : scan.size };
  const begun = planFor(html, base);
  const plan = JSON.stringify(planJson(begun));
  const records = namedBy(state, begun, html, file.capture);
  const places = new Map<string, number>();
  for (const [place, { ref }] of scan.references.entries()) if (!places.has(ref)) places.set(ref, place);
  // One held back is written for each place that names it, and is asked for once: an address is one part.
  const parts = new Map<string, { place: number; address: string; kind: string; why: PartNotHeld | null }>();
  for (const one of records) {
    const part = {
      place: places.get(one.ref) ?? scan.references.length,
      address: one.url,
      kind: one.kind,
      why: whyOf(one),
    };
    const other = parts.get(one.addressNorm);
    if (other === undefined || (other.why !== null && part.why === null)) parts.set(one.addressNorm, part);
    else if (other.why === part.why && part.place < other.place) other.place = part.place;
  }
  const shell = isShell(html, base, charset);
  return { page: "read", shell, plan, parts: [...parts.values()].sort((a, b) => a.place - b.place) };
}

/** The plan of a page that can be read, with nothing asked for yet. */
export function planFor(html: string, base: string | null): CapturePlan {
  const begun = [base ?? NOWHERE, NOWHERE]
    .map((at) => beginCapture({ html, base: at }, NO_REQUEST))
    .find((one) => one.ok);
  if (begun?.ok !== true) throw new TypeError("gathering: a page that was scanned could not be planned");
  return begun.plan;
}

// ---- writing what a page names ----

/** No longer than a value of a row may be, whatever its text: a character is three bytes of UTF-8 at most. */
const PIECE = 500_000;
/** Keeps what is still to be asked for of a page, in place of what was kept; `""` once nothing is. */
export function keepPlan(tx: Transaction, document: string, plan: string): void {
  runIn(tx, sql`DELETE FROM ${PLAN} WHERE document = ${document}`);
  for (let piece = 0; piece === 0 || piece * PIECE < plan.length; piece += 1)
    runIn(
      tx,
      sql`INSERT INTO ${PLAN} (document, piece, text) VALUES (${document}, ${piece}, ${plan.slice(piece * PIECE, (piece + 1) * PIECE)})`,
    );
}
/** What stands in the place of a plan that would name an address that was cut back: the plan is made anew from the page's
 *  own bytes by each call that needs it, and what it asks for that is settled already, the rows of the parts say. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const AGAIN = "again";
/** Has a page's plan kept no more, where anything is still to be asked for. */
export function keepPlanNoMore(tx: Transaction, document: string): void {
  if ((planOf(rowsIn(tx), document) ?? "") !== "") keepPlan(tx, document, AGAIN);
}
/** Whether an address that a page names was cut back. */
export const isNamedCut = (rows: Rows, document: string): boolean =>
  rows(sql`SELECT 1 FROM ${PART} WHERE document = ${document} AND substr(norm, 1, 4) = 'cut:' LIMIT 1`).length > 0;

/** What is kept of a page's plan; `null` where the page was not read here. */
export function planOf(rows: Rows, document: string): string | null {
  const pieces = rows(sql`SELECT text FROM ${PLAN} WHERE document = ${document} ORDER BY piece`);
  return pieces.length === 0 ? null : pieces.map(({ text }) => String(text)).join("");
}

/** A kind the browser gave a load, as a part is told. */
const LOAD_KINDS: Readonly<Record<string, C.PagePart["kind"]>> = {
  stylesheet: "stylesheet",
  image: "image",
  font: "font",
  media: "media",
  script: "script",
};

/** Records a page's file as a part of it. */
export function namePart(state: State, tx: Transaction, document: string, file: PartFile): void {
  const { mediaType } = file;
  nameFile(state.given.fileHold, tx, file.capture, {
    as: "part",
    document: document as Id<string>,
    name: null,
    mediaType,
    fetched: true,
  });
}

/** Adds parts to a page, after those it has, in the order given. */
export function addParts(
  state: State,
  tx: Transaction,
  document: string,
  parts: readonly {
    readonly place: number;
    readonly address: string;
    readonly kind: string;
    readonly why: PartNotHeld | null;
    readonly file: PartFile | null;
    readonly served?: ServedWith;
  }[],
): void {
  const [last] = runIn(tx, sql`SELECT coalesce(max(n), -1) AS n FROM ${PART} WHERE document = ${document}`);
  let n = Number(last?.n);
  for (const { place, address, kind, why, file, served } of parts) {
    n += 1;
    runIn(
      tx,
      sql`INSERT INTO ${PART} (document, n, place, address, norm, kind, capture, bytes, media_type, why, served)
        VALUES (${document}, ${n}, ${place}, ${address}, ${normalizeAddress(address)}, ${kind}, ${file?.capture ?? null}, ${file?.bytes ?? null}, ${file?.mediaType ?? null}, ${why},
          ${file === null || served === undefined ? null : JSON.stringify(served)})`,
    );
    if (file !== null) namePart(state, tx, document, file);
  }
}

/** Writes what a page was read to name, with what came of it as it was rendered, in the arrival given. The page's row
 *  stands already. */
export function writeRead(
  state: State,
  tx: Transaction,
  document: string,
  found: PageRead,
  rendered: { readonly by: RenderKept; readonly arrival: string } | null,
): void {
  ended(tx, document, "read");
  const { by = null, arrival = "" } = rendered ?? {};
  const given =
    by === null
      ? []
      : [
          {
            place: -1,
            address: by.served.address,
            kind: "served_page",
            why: null,
            file: by.served,
            served: { ...by.served.as, arrival },
          },
        ];
  if (found.page === "unreadable") {
    runIn(
      tx,
      sql`UPDATE ${PAGE} SET state = 'unreadable', why = ${found.why}, named = ${found.named}, rendered = ${by?.ended ?? null} WHERE document = ${document}`,
    );
    addParts(state, tx, document, given);
    keepPlan(tx, document, "");
    return;
  }
  runIn(
    tx,
    sql`UPDATE ${PAGE} SET state = 'read', why = NULL, named = NULL, shell = ${found.shell ? 1 : 0}, rendered = ${by?.ended ?? null} WHERE document = ${document}`,
  );
  const loads = new Map<string, LoadKept>();
  for (const load of by?.loads ?? []) {
    const key = load.addressSha256 ?? normalizeAddress(load.address);
    // The same thing asked for twice: the one that came is told of.
    if (loads.get(key)?.file == null) loads.set(key, load);
  }
  const taken = new Set<string>();
  const became = (load: LoadKept) => ({
    file: load.file,
    served: { ...load.as, arrival },
    why: load.outcome === "completed" ? (load.file === null ? ("fetch_failed" as const) : null) : load.outcome,
  });
  const parts = found.parts.map((part) => {
    const key = [normalizeAddress(part.address), sha256(part.address)].find((one) => loads.has(one));
    const load = key === undefined ? undefined : loads.get(key);
    if (key === undefined || load === undefined) return { ...part, file: null };
    taken.add(key);
    return { ...part, ...became(load) };
  });
  // The document itself is among what the browser loaded, and is no part of itself.
  const own = normalizeAddress(by?.served.address ?? "");
  const others = [...loads.entries()].filter(([key]) => !taken.has(key) && key !== own && key !== sha256(own));
  const last = found.parts.length;
  addParts(state, tx, document, [
    ...given,
    ...parts,
    ...others.map(([, load]) => ({
      place: last,
      address: load.address,
      kind: LOAD_KINDS[load.kind] ?? "other",
      ...became(load),
    })),
  ]);
  keepPlan(tx, document, parts.some(({ file, why }) => file === null && why === null) ? found.plan : "");
}

/** What a part whose address was cut back is found by, where the page still names the longer one: it states nothing of
 *  that. */
export const cutNorm = (norm: string): string => `cut:${sha256(norm)}`;

// ---- how whole a page is ----

/** How whole a page is now, `null` for a document that is none: the one answer of it. `brought` says that a request brings
 *  in what is to come, where the caller knows of one that doesn't name the page yet. */
// canon:61jach — A rendered capture's completeness is stated apart from its grade
// canon:mqs8ht — A failed supporting file is recorded as failed
export function wholeness(rows: Rows, document: string, brought = false): Completeness | null {
  const [page] = rows(sql`SELECT * FROM ${PAGE} WHERE document = ${document}`);
  if (page === undefined) return null;
  const rendered = orNull(page.rendered) as Completeness["rendered"];
  const shell = Number(page.shell) === 1;
  if (page.state === "unread") return { rendered, partsHeld: 0, partsNotHeld: [], outstanding: 1, shell };
  const counted = rows(
    sql`SELECT capture IS NOT NULL AS held, why, count(*) AS count FROM ${PART} WHERE document = ${document} GROUP BY 1, 2 ORDER BY 2`,
  );
  const of = (held: boolean) => counted.filter((one) => (Number(one.held) === 1) === held);
  const isComing = brought || isBrought(rows, document);
  const lacking = new Map<PartNotHeld, number>();
  let outstanding = 0;
  if (page.state === "unreadable") lacking.set(String(page.why) as PartNotHeld, Number(page.named ?? 1));
  for (const { why, count } of of(false)) {
    if (why === null && isComing) outstanding += Number(count);
    else {
      const code = (why ?? "deferred") as PartNotHeld;
      lacking.set(code, (lacking.get(code) ?? 0) + Number(count));
    }
  }
  return {
    rendered,
    partsHeld: of(true).reduce((sum, { count }) => sum + Number(count), 0),
    partsNotHeld: [...lacking].map(([why, count]) => ({ why, count })),
    outstanding,
    shell,
  };
}

/** What the browser said, where the parts of a page wait for that. */
export const browserOf = (rows: Rows, document: string): BrowserDown | BrowserFull | null =>
  orNull(
    rows(sql`SELECT browser FROM ${BEGUN} WHERE document = ${document} AND work = 'wait'`)[0]?.browser,
  ) as ReturnType<typeof browserOf>;

/** How many parts of a page, and files of an archive, are still to come: an archive not listed yet, and a page not read
 *  yet, count one. */
export function outstandingOf(rows: Rows, document: string): { readonly parts: number; readonly files: number } {
  const [archive] = rows(
    sql`SELECT (SELECT count(*) FROM ${ENTRY} e WHERE e.document = a.document AND e.state = 'waiting') AS cutting,
      a.state = 'waiting' AND NOT EXISTS (SELECT 1 FROM ${ENTRY} e WHERE e.document = a.document) AS unlisted FROM ${ARCHIVE} a WHERE a.document = ${document}`,
  );
  const files = archive === undefined ? 0 : Number(archive.cutting) + Number(archive.unlisted);
  return { parts: wholeness(rows, document)?.outstanding ?? 0, files };
}

/** Gives up what is still to come of a page that no request brings in any longer: it is asked for no more, though the
 *  page is met again. Called as a request that names it ends. */
export function giveUpParts(tx: Transaction, document: string): void {
  if (!isBrought(rowsIn(tx), document)) settleToCome(tx, document, () => "deferred");
}
/** Settles all that is still to come of a page as not held, for the reason given of each by its address. */
export function settleToCome(tx: Transaction, document: string, why: (norm: string) => PartNotHeld): void {
  const coming = runIn(
    tx,
    sql`SELECT n, norm FROM ${PART} WHERE document = ${document} AND capture IS NULL AND why IS NULL`,
  );
  for (const { n, norm } of coming)
    runIn(tx, sql`UPDATE ${PART} SET why = ${why(String(norm))} WHERE document = ${document} AND n = ${Number(n)}`);
  if (coming.length > 0) keepPlan(tx, document, "");
  runIn(tx, sql`DELETE FROM ${BEGUN} WHERE document = ${document} AND work IN ('parts', 'wait', 'visit')`);
  runIn(tx, sql`DELETE FROM ${BEGUN} WHERE document = ${document} AND work LIKE 'part:%'`);
}
/** How many parts of a page were neither held nor given up yet. */
export const comingOf = (rows: Rows, document: string): number =>
  Number(
    rows(sql`SELECT count(*) AS count FROM ${PART} WHERE document = ${document} AND capture IS NULL AND why IS NULL`)[0]
      ?.count,
  );
