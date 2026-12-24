// The links a page carries: what each is told with, whether what is held for its target is the version the page pointed
// at, and the edges of the record between a page and the documents it links to.
import { attestationsOf } from "@civicsmith/intake-fetch";
import { compareInstants, type Id, type Instant, type Sha256Hex, writeDocument } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { registeredHomes } from "@civicsmith/kernel-provenance";
import { type BundleView, dependentsOf, type Edge, promote, readBundle } from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { normOf } from "./address.ts";
import { cutPage, withheld } from "./companion.ts";
import { arrivalsAt, capturedAt } from "./held.ts";
import { INFORMATION } from "./ids.ts";
import { insert, rowOf, runIn } from "./rows.ts";
import {
  arrivalRows,
  docRow,
  documentAddress,
  documentStanding,
  inUse,
  limitsOf,
  seenByReadersOf,
  seenDoc,
  servingsOf,
} from "./sight.ts";
import { watchedOf } from "./slots.ts";
import { nextNumber, page, type Run, type Standing, type State, writeAct } from "./state.ts";
import {
  ACT,
  type ActDetails,
  type ActRow,
  ARRIVAL,
  COMPANION,
  type DocRow,
  LINK,
  type LinkRow,
  PART,
  SWEEP,
  type SweepWhat,
  VERDICT,
  type VerdictRow,
} from "./tables.ts";
import { accept, must, refuse, wordsOf } from "./values.ts";

export { registerWatchedReader } from "./slots.ts";

type Doc = C.InformationId;

// ---- who is at an address ----

/** The captured documents of an address as it stands, the last served first, with no sight applied. */
const heldThere = (state: State, norm: string): readonly Doc[] => capturedAt(state, norm).map((one) => one.document);
/** The document a page's own part was filed as, which is what the page itself was served with. */
function filedPart(state: State, link: LinkRow): Doc | null {
  if (link.partition !== "alongside") return null;
  const [row] = state.rows(
    sql`SELECT filed_as FROM ${PART} WHERE document = ${link.document} AND address_norm = ${link.address_norm}
        AND filed_as IS NOT NULL ORDER BY seq LIMIT 1`,
  );
  return row === undefined ? null : (row.filed_as as Doc);
}

// ---- telling the links ----

/** What one reading finds, each address and document asked once. */
class Reading {
  private readonly there = new Map<string, readonly Doc[]>();
  private readonly furnished = new Map<string, Instant | null>();
  private readonly seen = new Map<Doc, boolean>();
  readonly state: State;
  readonly ctx: CallContext;
  constructor(state: State, ctx: CallContext) {
    this.state = state;
    this.ctx = ctx;
  }
  sees(document: Doc): boolean {
    const known = this.seen.get(document) ?? seenDoc(this.state, this.ctx, document) !== null;
    this.seen.set(document, known);
    return known;
  }
  /** What the call may see held at a link's address. */
  // canon:6ptqqv — Whether a deferred link's target is held is decided at read time
  heldFor(link: LinkRow): readonly Doc[] {
    if (link.address_norm === null) return [];
    const known =
      this.there.get(link.address_norm) ??
      heldThere(this.state, link.address_norm).filter((document) => this.sees(document));
    this.there.set(link.address_norm, known);
    return known;
  }
  /** The verdicts on a link that rest on nothing the call may not see, and on nothing that left the address since. */
  // canon:m3nb22 — A count is a disclosure
  verdicts(link: LinkRow): readonly VerdictRow[] {
    const held = new Set(this.heldFor(link));
    if (held.size === 0) return [];
    return verdictRows(this.state, link).filter(({ target, rests }) =>
      [target, ...rests].every((document) => held.has(document)),
    );
  }
  /** Since when enough pages of its page's site carry a link for it to be the site's; `null` where they don't. */
  carriedSince(link: LinkRow): Instant | null {
    if (link.host === null || link.address_norm === null) return null;
    const key = `${link.host} ${link.address_norm}`;
    let since = this.furnished.get(key);
    if (since === undefined) {
      since = carriedBySite(this.state, link.host, link.address_norm);
      this.furnished.set(key, since);
    }
    return since;
  }
}

const SITE_PAGES = 3;
const SITE_LOOKED = 60;
/** When the third page of a site that carries a link came in, among those open to the team, versions of one page being
 *  one; of a link many carry, only the first pages are looked at. */
function carriedBySite(state: State, host: string, norm: string): Instant | null {
  const pages = state.rows(
    sql`SELECT DISTINCT document, page_n FROM ${LINK} WHERE host = ${host} AND address_norm = ${norm}
        ORDER BY page_n LIMIT ${SITE_LOOKED}`,
  );
  const addresses = new Set<string>();
  for (const { document } of pages) {
    const row = docRow(state, String(document));
    if (row === null || limitsOf(state, row.document) !== null) continue;
    const at = documentAddress(arrivalRows(state, row.document));
    if (at === null || at.cut || at.address_norm === null) continue;
    addresses.add(at.address_norm);
    if (addresses.size === SITE_PAGES) return row.entered;
  }
  return null;
}
type Flagged = ActRow & { readonly detail: ActDetails["flagged_link"] };
/** What members last said of each of a page's links, by its place. */
function flaggedLinks(state: State, document: Doc): ReadonlyMap<number, Flagged> {
  const rows = state
    .rows(sql`SELECT * FROM ${ACT} WHERE document = ${document} AND act = 'flagged_link' ORDER BY n`)
    .map((row) => rowOf(ACT, row) as Flagged);
  return new Map(rows.map((row) => [row.detail.index, row]));
}
/** A member's word first; then that it stands in the page's furniture; then that the site's pages carry it. That it
 *  stands elsewhere, or that few carry it, says nothing. */
// canon:07z5wt — Site furniture is a classification on a link, never a deletion
function furnitureOf(reading: Reading, link: LinkRow, said: ReadonlyMap<number, Flagged>, made: Instant): C.Furniture {
  const word = said.get(link.idx);
  // Another reading of the page may count its links otherwise, so the word stands only on the link it was said of.
  if (word !== undefined && word.detail.written === link.written)
    return { furniture: word.detail.furniture, basis: "member", by: word.by_actor, at: word.at };
  if (link.chrome) return { furniture: true, basis: "place", by: null, at: made };
  const since = reading.carriedSince(link);
  if (since !== null) return { furniture: true, basis: "pages", by: null, at: since };
  return { furniture: null, basis: null, by: null, at: made };
}
const digestsFor = (state: State, documents: readonly Doc[]): readonly Sha256Hex[] => [
  ...new Set(documents.flatMap((document) => docRow(state, document)?.capture ?? [])),
];
const givenAs = (state: State, { verdict, basis, rests, at }: VerdictRow): C.VerdictGiven => ({
  verdict,
  basis,
  rests: digestsFor(state, rests),
  at,
});

/** The first refusal that turns on the caller and the page alone. */
function pageRefused(state: State, ctx: CallContext, document: string) {
  const row = seenDoc(state, ctx, document);
  if (row === null) return refuse("document_unknown");
  const code = withheld(state, ctx, row);
  return code === null ? accept(row) : refuse(code);
}
export const linksOfStanding: Standing<typeof C.linksOf> = (state, ctx, target) => {
  const found = pageRefused(state, ctx, target);
  return found.ok ? [] : [{ code: found.code }];
};
// canon:gh4hs4 — A captured page's outbound links are evidence, never blanked and never left live
// canon:nqys0w — A superseded link offers the capture the record holds, labeled as a different version
// canon:vw1p27 — A link the source made is kept apart from a citation a member makes
export const linksOfRun: Run<typeof C.linksOf> = async (state, ctx, { document: asked, after, limit }) => {
  const found = pageRefused(state, ctx, asked);
  if (!found.ok) return found;
  const { document } = found.value;
  const reading = new Reading(state, ctx);
  const said = flaggedLinks(state, document);
  const [companion] = state.rows(sql`SELECT made FROM ${COMPANION} WHERE document = ${document}`);
  const made = companion?.made as Instant;
  const read = (from: number | null, most: number) =>
    state
      .rows(sql`SELECT * FROM ${LINK} WHERE document = ${document} AND idx > ${from ?? -1} ORDER BY idx LIMIT ${most}`)
      .map((row) => rowOf(LINK, row));
  const see = (link: LinkRow): C.PageLink => {
    const verdict = reading.verdicts(link).at(-1) ?? null;
    const held = reading.heldFor(link);
    const own = filedPart(state, link);
    const pointed = own !== null && reading.sees(own) ? own : null;
    return {
      index: link.idx,
      written: link.written,
      address: link.address_norm ?? (link.address === null ? null : normOf(link.address)),
      partition: link.partition,
      refused: link.refused,
      furniture: furnitureOf(reading, link, said, made),
      target: pointed ?? (verdict?.verdict === "contemporaneous" ? verdict.target : (held[0] ?? null)),
      verdict: verdict === null ? null : givenAs(state, verdict),
    };
  };
  return page(state, `links ${document}`, after, limit, read, see, (one) => one.idx);
};
const linkRow = (state: State, document: Doc, index: number): LinkRow | null => {
  const [row] = state.rows(sql`SELECT * FROM ${LINK} WHERE document = ${document} AND idx = ${index}`);
  return row === undefined ? null : rowOf(LINK, row);
};
export const linkVerdictsStanding: Standing<typeof C.linkVerdicts> = (state, ctx, target) => {
  const row = seenDoc(state, ctx, target);
  if (row === null) return [{ code: "document_unknown" }];
  return row.page ? [] : [{ code: "not_a_page" }];
};
export const linkVerdictsRun: Run<typeof C.linkVerdicts> = async (state, ctx, { document, index }) => {
  const row = seenDoc(state, ctx, document);
  if (row === null) return refuse("document_unknown");
  if (!row.page) return refuse("not_a_page");
  const link = linkRow(state, row.document, index);
  if (link === null) return refuse("link_unknown");
  return accept(new Reading(state, ctx).verdicts(link).map((one) => givenAs(state, one)));
};

export const classifyLinkStanding: Standing<typeof C.classifyLink> = (state, ctx, target) => {
  const refused = documentStanding(state, ctx, target, "contribute");
  return refused.length > 0 || seenDoc(state, ctx, target)?.page === true ? refused : [{ code: "not_a_page" }];
};
// canon:07z5wt — Site furniture is a classification on a link, never a deletion
export const classifyLinkRun: Run<typeof C.classifyLink> = async (state, ctx, args) => {
  const { index, furniture } = args;
  const reason = wordsOf(args.reason);
  return state.transact(ctx, (tx) => {
    const [refused] = classifyLinkStanding(state, ctx, args.document as Id<string>);
    if (refused !== undefined) return refuse(refused.code);
    const row = seenDoc(state, ctx, args.document);
    if (row === null) return refuse("document_unknown");
    const link = linkRow(state, row.document, index);
    if (link === null) return refuse("link_unknown");
    if (reason === null) return refuse("words_malformed");
    const at = state.instant();
    const by = ctx.caller;
    const detail = { index, written: link.written, furniture };
    writeAct(tx, state, { document: row.document, act: "flagged_link", by, reason, detail, at });
    return accept({ furniture, basis: "member", by, at } as const);
  });
};

// ---- what others have of a document ----

/** Marks the edges and verdicts of every page that links to one of these addresses due: what is held there changed. */
export function tellLinking(tx: Transaction, state: State, norms: readonly string[]): void {
  const now = state.instant();
  for (const norm of norms)
    for (const what of ["edges", "verdicts"] as const satisfies readonly SweepWhat[])
      runIn(
        tx,
        sql`INSERT INTO ${SWEEP} (document, what, due, tries, given_up)
            SELECT DISTINCT document, ${what}, ${now}, 0, 0 FROM ${LINK} WHERE address_norm = ${norm}
            ON CONFLICT (document, what) DO UPDATE SET due = COALESCE(due, excluded.due), tries = 0, given_up = 0
            WHERE given_up = 1`,
      );
}

// ---- verdicts ----

const verdictRows = (state: State, { document, idx, written }: LinkRow): readonly VerdictRow[] =>
  state
    .rows(sql`SELECT * FROM ${VERDICT} WHERE document = ${document} AND idx = ${idx} ORDER BY n`)
    .map((row) => rowOf(VERDICT, row))
    .filter((one) => one.written === written);

/** That the address served a document's bytes, or an archive found it doing so, at an instant. */
type Sighting = { readonly document: Doc; readonly capture: Sha256Hex; readonly at: Instant };
function sightingsAt(state: State, norm: string): readonly Sighting[] {
  const captures = new Map(capturedAt(state, norm).map((one) => [one.document, one.capture]));
  return servingsOf(arrivalsAt(state, norm))
    .flatMap(({ document, at }) => {
      const capture = captures.get(document) ?? null;
      return capture === null ? [] : { document, capture, at };
    })
    .sort((a, b) => compareInstants(a.at, b.at));
}
/** When a page was first seen served; `null` where nobody knows, as of one a member brought. */
function servedAt(state: State, document: Doc): Instant | null {
  return servingsOf(arrivalRows(state, document)).reduce<Instant | null>(
    (first, { at }) => (first === null || compareInstants(at, first) < 0 ? at : first),
    null,
  );
}

type Judged = Pick<VerdictRow, "verdict" | "basis" | "rests" | "target">;
/** Which version of an address a page pointed at when it was served, by the strongest route that shows it, or that what
 *  is held is a later one. That an
 *  archive held it at the date is not asked: nothing here keeps which copy an archive had standing at an instant. */
// canon:c3bj1m — Contemporaneity is established by four routes, strongest first
// canon:216a0t — Whether the held target is the version the page pointed at has three answers
function pointedAt(state: State, ctx: CallContext, from: Doc, link: LinkRow, when: Instant): Judged | null {
  const sightings = sightingsAt(state, link.address_norm ?? "");
  const before = sightings.filter((one) => compareInstants(one.at, when) <= 0).at(-1);
  const after = sightings.find((one) => compareInstants(one.at, when) >= 0);
  const found = (basis: C.VerdictBasis, target: Doc, rests: readonly Doc[] = [target]): Judged => ({
    verdict: "contemporaneous",
    basis,
    target,
    rests: [...new Set(rests)],
  });
  const address = link.address ?? "";
  if (before !== undefined && watchedOf(state, address, before.at, when) === true)
    return found("watched", before.document);
  if (after !== undefined && watchedOf(state, address, when, after.at) === true)
    return found("watched", after.document);

  for (const target of heldThere(state, link.address_norm ?? "")) {
    const states = stampedBefore(state, ctx, from, target, when);
    if (states === null) continue;
    const capture = docRow(state, target)?.capture;
    const replaced = sightings.some(
      (one) => one.capture !== capture && compareInstants(one.at, states) >= 0 && compareInstants(one.at, when) <= 0,
    );
    if (!replaced) return found("timestamp", target);
  }
  // Those nearest on either side: of a page that went from one version to another and back, no others show it.
  if (before !== undefined && after !== undefined && before.capture === after.capture)
    return found("both_sides", before.document, [before.document, after.document]);
  // The first copy held from after a change that a look found is a later one, unless the address had served it before.
  // canon:nqys0w — A superseded link offers the capture the record holds, labeled as a different version
  if (after !== undefined && watchedOf(state, address, when, after.at) === false)
    if (!sightings.some((one) => one.capture === after.capture && compareInstants(one.at, when) <= 0))
      return { ...found("watched", after.document), verdict: "superseded" };
  return null;
}
/** The latest instant before another that a timestamp over a document's bytes states, or `null`. A stamp is told of by
 *  the bytes alone, so it counts only where whoever reads the page may see every document that holds them. */
function stampedBefore(state: State, ctx: CallContext, from: Doc, target: Doc, when: Instant): Instant | null {
  const capture = docRow(state, target)?.capture;
  if (capture == null) return null;
  const homes = registeredHomes(state.given.provenance, capture);
  if (homes.home !== "held" || homes.unresolved > 0) return null;
  if (!homes.documents.every((home) => home === target || seenByReadersOf(state, home as Doc, from))) return null;
  const found = attestationsOf(state.given.fetching, ctx, capture);
  if (!found.ok) return null;
  return found.value.attempts.reduce<Instant | null>((last, one) => {
    if (one.kind !== "timestamp" || one.outcome !== "held" || one.states === null) return last;
    if (compareInstants(one.states, when) >= 0) return last;
    return last === null || compareInstants(one.states, last) > 0 ? one.states : last;
  }, null);
}
/** Judges each of a page's links that leads to something held, and adds a verdict where it is another than the last. */
// canon:59fezs — Verdicts are dated and appended, never overwritten
export function writeVerdicts(tx: Transaction, state: State, ctx: CallContext, { document }: DocRow): void {
  const links = state
    .rows(
      sql`SELECT l.* FROM ${LINK} AS l WHERE l.document = ${document} AND l.partition = 'deferred'
          AND EXISTS (SELECT 1 FROM ${ARRIVAL} AS a WHERE a.address_norm = l.address_norm AND a.cut = 0)
          ORDER BY l.idx`,
    )
    .map((row) => rowOf(LINK, row));
  const when = servedAt(state, document);
  const judged = new Map<string, Judged | null>();
  for (const link of links) {
    const norm = link.address_norm ?? "";
    let one = judged.get(norm);
    if (one === undefined) {
      const [newest] = heldThere(state, norm);
      const open = newest === undefined ? null : { verdict: "undetermined", basis: null, rests: [], target: newest };
      one = (when === null ? null : pointedAt(state, ctx, document, link, when)) ?? (open as Judged | null);
      judged.set(norm, one);
    }
    if (one === null) continue;
    const last = verdictRows(state, link).at(-1);
    // A version that came later changes nothing of what is not known.
    const same =
      last !== undefined &&
      last.verdict === one.verdict &&
      last.basis === one.basis &&
      last.rests.join() === one.rests.join() &&
      (one.verdict === "undetermined" ? standsThere(state, norm, last.target) : last.target === one.target);
    if (same) continue;
    const { idx, written } = link;
    insert(tx, VERDICT, { n: nextNumber(tx, "verdict"), document, idx, written, ...one, at: state.instant() });
  }
}
const standsThere = (state: State, norm: string, document: Doc): boolean => heldThere(state, norm).includes(document);

// ---- edges ----

const NOTE = "The captured page links to it.";
const BUNDLE = "bundle.md";
/** The most a page's bundle holds: each is written into its one file, which has a size it may not pass. */
const EDGES_MOST = 2000;
const isLink = (state: State, edge: Edge): boolean => edge.kind === state.given.linksTo;

/** Writes the edges of a page to what it links to, in one write, since each is a version of its bundle. A link has one:
 *  to the version the page pointed at where that is known, else to the newest there was. A later version of the same
 *  address adds none, or each page of a site would be written again at every change of what its menu names. */
// canon:x02zsb — The address is a comment on a connection, not the connection
// canon:xaka4d — The references of every document are held as edges between documents
export function writeEdges(tx: Transaction, state: State, ctx: CallContext, { document }: DocRow): void {
  const view = must(readBundle(state.given.record, ctx, document), "a page's bundle");
  const held = new Set<string>(view.edges.filter((edge) => isLink(state, edge)).map((edge) => edge.target));
  const added = new Set<Doc>();
  const links = state
    .rows(
      sql`SELECT l.* FROM ${LINK} AS l WHERE l.document = ${document} AND l.address_norm IS NOT NULL
          AND EXISTS (SELECT 1 FROM ${ARRIVAL} AS a WHERE a.address_norm = l.address_norm AND a.cut = 0)
          ORDER BY l.idx`,
    )
    .map((row) => rowOf(LINK, row));
  const done = new Set<string>();
  for (const link of links) {
    const norm = link.address_norm ?? "";
    if (done.has(norm)) continue;
    done.add(norm);
    const there = heldThere(state, norm);
    const last = verdictRows(state, link).at(-1);
    // What an earlier verdict named may have left the address since, as by a cut.
    const pointed = last?.verdict === "contemporaneous" && there.includes(last.target) ? last.target : null;
    const known = filedPart(state, link) ?? pointed;
    const [target] = [...(known === null ? [] : [known]), ...there].filter((one) =>
      mayBeNamed(state, ctx, document, one),
    );
    if (target === undefined || (target !== known && there.some((one) => held.has(one)))) continue;
    if (!held.has(target) && held.size + added.size < EDGES_MOST) added.add(target);
  }
  if (added.size === 0) return;
  const edges = [...added].map((target) => ({ kind: state.given.linksTo, target, status: "confirmed", note: NOTE }));
  rewrite(tx, state, ctx, view, [...referencesOf(view), ...edges]);
}
/** Whether an edge of a page may name a document: both are in use, it isn't retired, and nobody who sees the page fails to
 *  see it. */
function mayBeNamed(state: State, ctx: CallContext, from: Doc, target: Doc): boolean {
  if (from === target || inUse(state, ctx, target) !== null) return false;
  const view = readBundle(state.given.record, ctx, target);
  if (!view.ok || view.value.state === "retired") return false;
  const theirs = limitsOf(state, target);
  const ours = limitsOf(state, from);
  return (
    theirs === null || (ours !== null && theirs.length === ours.length && theirs.every((one) => ours.includes(one)))
  );
}

type Reference = { readonly kind?: unknown; readonly target?: unknown };
const referencesOf = (view: BundleView) => (Array.isArray(view.fields.references) ? view.fields.references : []);
/** Writes a page's bundle again with other references and nothing else changed: each version is a whole. */
function rewrite(
  tx: Transaction,
  state: State,
  ctx: CallContext,
  view: BundleView,
  references: readonly unknown[],
): void {
  const fields = { ...view.fields, references } as Parameters<typeof writeDocument>[0];
  const others = view.files.filter((file) => file.path !== BUNDLE);
  const done = must(
    promote(state.given.record, tx, ctx, {
      target: { bundle: view.id, base: view.version },
      writer: { writer: "mechanical", operation: state.registered.links },
      files: [
        { held: "inline", path: BUNDLE, text: writeDocument(fields, view.body), sha256: null },
        ...others.map(({ path, sha256, bytes }) => ({ held: "large", path, sha256, bytes }) as const),
      ],
      resolves: [],
    }),
    "a page's links",
  );
  if (done.landed !== "promoted") throw new TypeError("capture: a page's bundle changed under its own transaction");
}
/** Takes the links' edges to some documents out of a page. */
function dropFrom(
  tx: Transaction,
  state: State,
  ctx: CallContext,
  from: Id<string>,
  goes: (target: string) => boolean,
) {
  const view = readBundle(state.given.record, ctx, from);
  if (!view.ok || view.value.type !== INFORMATION.name) return;
  const kept = referencesOf(view.value).filter((one) => {
    const { kind, target } = one as Reference;
    return !(kind === state.given.linksTo && goes(String(target)));
  });
  if (kept.length < referencesOf(view.value).length) rewrite(tx, state, ctx, view.value, kept);
}

/** Removes the links' edges to a document that is retired or limited, from every page the call sees. */
// canon:gse9ge — Retirement is refused while a live edge cites the item
export function dropEdgesTo(tx: Transaction, state: State, ctx: CallContext, target: Doc): void {
  const found = must(dependentsOf(state.given.record, ctx, target), "what links to a document");
  const pages = new Set(found.filter(({ edge }) => isLink(state, edge)).map(({ from }) => from));
  for (const from of pages) dropFrom(tx, state, ctx, from, (one) => one === target);
}
/** Removes a page's link edges to documents that fewer members see than see the page, once the page and what is
 *  `opened` with it are open. */
// canon:m3nb22 — A count is a disclosure
export const dropEdgesUnseen = (
  tx: Transaction,
  state: State,
  ctx: CallContext,
  from: Doc,
  opened: readonly Doc[],
): void =>
  dropFrom(
    tx,
    state,
    ctx,
    from,
    (target) => !opened.includes(target as Doc) && limitsOf(state, target as Id<string>) !== null,
  );

/** Takes an address that was cut back out of what was made of a document that was at it: what is read against it stands
 *  for nothing from then on, and the page's plan and companion, which hold it, go. They are made again without it. */
export function cutLinks(tx: Transaction, state: State, document: Doc, norm: string): void {
  cutPage(tx, state, document);
  tellLinking(tx, state, [norm]);
}
