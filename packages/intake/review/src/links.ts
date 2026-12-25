// The links a page carries, as a call may see them, and what the log of looks is told of the addresses they lead to and
// of those that lie beside a held document.

import { normalizeAddress } from "@civicsmith/found-html-capture";
import { addressServings, type DocumentSeen, documentsSeen, WORDS_MAX } from "@civicsmith/intake-capture";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { FrontierSource, KnownSubject } from "@civicsmith/slice-looks";
import type * as C from "../contract.ts";
import { DOCUMENTS_MAX } from "./declare.ts";
import { documentsOf, type Kept, targetOf, verdictsOf } from "./judging.ts";
import { partsOfPage, standsMade } from "./making.ts";
import { actRefused, add, isSeen, positionAt, positionRead, State } from "./state.ts";
import { BESIDE, FURNITURE, LINK } from "./tables.ts";
import { accept, isWords, limitOf, refuse, textOrNull } from "./values.ts";

export const registerWatchedReader: typeof C.registerWatchedReader = (handle, reader) => {
  const state = State.of(handle);
  if (state.watched !== null) return refuse("watched_reader_registered");
  state.watched = reader;
  return accept(true);
};

/** A page as the call may see it, with what stands in the way of reading it. */
export function pageSeen(state: State, ctx: CallContext, document: string) {
  const [seen] = documentsSeen(state.given.captureHold, ctx, [document as Id<string>]);
  if (seen === null || seen === undefined) return refuse("document_unknown");
  if (seen.capture === null) return refuse("nothing_captured");
  const parts = partsOfPage(state, seen.document);
  if (parts === "no page") return refuse("not_a_page");
  if (seen.heldFrom !== null) return refuse("document_not_in_use", { heldFor: seen.heldFrom });
  const stands = standsMade(state, document, seen.addressCut, parts);
  return stands === "made" ? accept({ seen, capture: seen.capture, parts: parts ?? [] }) : refuse(stands);
}

/** Every verdict on a link that the call may be told: one given on a document it may not see is none. */
const verdictsSeen = (state: State, ctx: CallContext, document: string, written: string): readonly Kept[] =>
  verdictsOf(state, document, written).filter((one) => one.held.every((held) => isSeen(state, ctx, held)));
const given = ({ verdict, basis, rests, at }: Kept): C.VerdictGiven => ({ verdict, basis, rests, at });

/** A member's word on a link stands before the system's. */
function furnitureOf(state: State, row: Row): C.Furniture {
  const [said] = state.rows(
    sql`SELECT * FROM ${FURNITURE} WHERE document = ${row.document ?? null} AND written = ${row.written ?? null} ORDER BY n DESC LIMIT 1`,
  );
  if (said !== undefined)
    return {
      furniture: said.furniture === 1,
      basis: "member",
      by: String(said.by_actor) as NonNullable<C.Furniture["by"]>,
      at: String(said.at) as Instant,
    };
  const basis = textOrNull(row.basis) as C.Furniture["basis"];
  return {
    furniture: row.furniture === null ? null : row.furniture === 1,
    basis,
    by: null,
    at: String(row.judged) as Instant,
  };
}

/** One link. What it leads to is asked of the documents of its address as they are now, through the call's sight; one
 *  that leads into the page itself leads to that page. */
// canon:6ptqqv — Whether a deferred link's target is held is decided at read time
function linkSeen(state: State, ctx: CallContext, page: DocumentSeen, row: Row): C.PageLink {
  const compared = textOrNull(row.compared);
  const partition = String(row.partition) as C.PageLink["partition"];
  const documents =
    compared === null
      ? []
      : documentsOf(addressServings(state.given.captureHold, { address: compared }).filter((one) => !one.cut)).filter(
          (one) => isSeen(state, ctx, one),
        );
  const verdict = verdictsSeen(state, ctx, page.document, String(row.written)).at(-1) ?? null;
  return {
    index: Number(row.link),
    written: String(row.written),
    address: partition === "inside" ? page.address : textOrNull(row.address),
    partition,
    refused: textOrNull(row.refused) as C.PageLink["refused"],
    furniture: furnitureOf(state, row),
    target: partition === "inside" ? page.document : targetOf(documents, verdict),
    verdict: verdict === null ? null : given(verdict),
  };
}

export async function linksRun(
  state: State,
  ctx: CallContext,
  args: { readonly document: string; readonly after: string | null; readonly limit: number },
) {
  const page = pageSeen(state, ctx, args.document);
  if (!page.ok) return page;
  const list = `links\n${args.document}`;
  const from = positionRead(state, list, args.after);
  if (!from.ok) return from;
  const limit = limitOf(args.limit, DOCUMENTS_MAX);
  const rows = state.rows(
    sql`SELECT * FROM ${LINK} WHERE document = ${args.document} AND link > ${Number(from.value ?? -1)} ORDER BY link LIMIT ${limit + 1}`,
  );
  const items = rows.slice(0, limit).map((row) => linkSeen(state, ctx, page.value.seen, row));
  const last = items.at(-1);
  const next = rows.length > limit && last !== undefined ? positionAt(state, list, String(last.index)) : null;
  return accept({ items, next });
}

/** A link of a page by its place. While the page's links may not be told, it has none that is known. */
function linkAt(state: State, ctx: CallContext, document: string, index: number) {
  const page = pageSeen(state, ctx, document);
  if (!page.ok && (page.code === "document_unknown" || page.code === "not_a_page")) return refuse(page.code);
  if (!page.ok) return refuse(page.code === "nothing_captured" ? "not_a_page" : "link_unknown");
  const [row] = Number.isSafeInteger(index)
    ? state.rows(sql`SELECT * FROM ${LINK} WHERE document = ${document} AND link = ${index}`)
    : [];
  return row === undefined ? refuse("link_unknown") : accept(row);
}
export async function verdictsRun(
  state: State,
  ctx: CallContext,
  args: { readonly document: string; readonly index: number },
) {
  const link = linkAt(state, ctx, args.document, args.index);
  return link.ok ? accept(verdictsSeen(state, ctx, args.document, String(link.value.written)).map(given)) : link;
}
// canon:07z5wt — Site furniture is a classification on a link, never a deletion
export async function classifyRun(
  state: State,
  ctx: CallContext,
  args: { readonly document: string; readonly index: number; readonly furniture: boolean; readonly reason: string },
) {
  return state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const link = linkAt(state, ctx, args.document, args.index);
    if (!link.ok) return link;
    if (!isWords(args.reason, WORDS_MAX)) return refuse("words_malformed");
    const at = state.instant();
    add(tx, FURNITURE, args.document, {
      written: link.value.written ?? null,
      furniture: args.furniture ? 1 : 0,
      by_actor: ctx.caller,
      at,
      reason: args.reason,
    });
    return accept({ furniture: args.furniture, basis: "member" as const, by: ctx.caller, at });
  });
}

// ---- the frontier ----

/** How many documents of one address, or addresses, are read at a time. */
const READ = 100;
/** A channel over a table of addresses, each with the documents that name it. An address is known by the document that
 *  came into the record first, of those the call may see, so it is known from when that one came. */
// canon:0jk819 — The frontier has two sources: derived and authored
// canon:m3nb22 — A count is a disclosure
function channel(state: State, table: typeof LINK | typeof BESIDE, list: string, isInUse: boolean): FrontierSource {
  const namedBy = (ctx: CallContext, address: string): { document: Id<string>; entered: Instant } | null => {
    for (let at = 0; ; at += READ) {
      const rows = state.rows(
        sql`SELECT DISTINCT entered, document FROM ${table} WHERE compared = ${address} ORDER BY entered, document LIMIT ${READ} OFFSET ${at}`,
      );
      for (const row of rows) {
        const document = String(row.document) as Id<string>;
        const held = heldAndVisible(state.given.record, ctx, document);
        if (held.ok && held.value.held === "bundle" && (!isInUse || held.value.inUse))
          return { document, entered: String(row.entered) as Instant };
      }
      if (rows.length < READ) return null;
    }
  };
  const isHeld = (ctx: CallContext, address: string): boolean =>
    addressServings(state.given.captureHold, { address }).some((one) => isSeen(state, ctx, one.document));
  return {
    page: (ctx, after, limit) => {
      const from = positionRead(state, list, after);
      if (!from.ok) return refuse(from.code as string as ForeignCode);
      const most = limitOf(limit, DOCUMENTS_MAX);
      const items: KnownSubject[] = [];
      for (let last = from.value ?? ""; ; ) {
        const rows = state.rows(
          sql`SELECT DISTINCT compared FROM ${table} WHERE compared > ${last} ORDER BY compared LIMIT ${READ}`,
        );
        for (const row of rows) {
          const address = String(row.compared);
          const by = namedBy(ctx, address);
          if (by === null) continue;
          // One more than was asked for says that there is more.
          if (items.length === most) return accept({ items, next: positionAt(state, list, lastOf(items)) });
          items.push({
            subject: { kind: "address", address },
            entered: by.entered,
            // Before the log was open a look at an address left a document where it found one, and else nothing.
            trace: isHeld(ctx, address) ? "held" : "positive_only",
            foundIn: by.document,
            throughHunch: false,
          });
        }
        if (rows.length < READ) return accept({ items, next: null });
        last = String(rows.at(-1)?.compared);
      }
    },
    known: (ctx, subjects) =>
      accept(
        subjects.map((subject) => {
          const by = subject.kind === "address" ? namedBy(ctx, normalizeAddress(subject.address)) : null;
          return by === null ? null : { foundIn: by.document, throughHunch: false };
        }),
      ),
  };
}
const lastOf = (items: readonly KnownSubject[]): string => {
  const subject = items.at(-1)?.subject;
  return subject?.kind === "address" ? subject.address : "";
};
export const linkFrontier: typeof C.linkFrontier = (handle) =>
  channel(State.of(handle), LINK, "addresses linked to", true);
export const adjacentFrontier: typeof C.adjacentFrontier = (handle) =>
  channel(State.of(handle), BESIDE, "addresses beside", false);
