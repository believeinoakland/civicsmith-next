// The links a page carries: each as it is told, whether its target is held, whether that is the version the page
// pointed at, and the edge the record holds between the two.
import type { Id, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type {
  CapturePage,
  DocumentNotInUse,
  DocumentUnknown,
  Furniture,
  InformationId,
  LinkUnknown,
  LinkVerdict,
  NotAPage,
  NotDerivedYet,
  PageLink,
  PageOverBound,
  PositionMalformed,
  VerdictBasis,
  VerdictGiven,
} from "../contract.ts";
import { arrivalsAt, versionsOf } from "./address.ts";
import { viewOf, writeEdges } from "./bundle.ts";
import { attested } from "./grade.ts";
import { accept, refuse } from "./outcome.ts";
import { pageOf as keptOf } from "./parts.ts";
import { documentRow, seenByAllWhoSee, seenId, seenRow, sees, useOf } from "./sight.ts";
import { add, type CaptureState, idOf, runIn } from "./state.ts";
import { ARRIVAL, COMPANION, LINK, LINK_SAID, VERDICT } from "./tables.ts";
import { msOf, pageOf, textOrNull } from "./values.ts";

/** The most links of one page the record holds as edges; the page's own list keeps every one. */
const EDGES_MAX = 2000;

// ---- how a link is told ----

/** Whether a link is part of the site's furniture: a member's word; else where it stands on the page, and, for one
 *  that stands in the furniture, whether another page of the site carries it there too. One seen so on a single page
 *  may be that page's own, and nothing is said. */
// canon:07z5wt — Site furniture is a classification on a link, never a deletion
export function furnitureOf(state: CaptureState, ctx: CallContext, row: Row): Furniture {
  const [document, place] = [String(row.document), Number(row.place)];
  const said = state.row(
    sql`SELECT * FROM ${LINK_SAID} WHERE document = ${document} AND place = ${place} ORDER BY turn DESC LIMIT 1`,
  );
  if (said !== null)
    return {
      furniture: Number(said.furniture) === 1,
      basis: "member",
      by: String(said.by_member) as Actor,
      at: String(said.at) as Instant,
    };
  const at = String(row.at) as Instant;
  if (Number(row.in_furniture) === 0) return { furniture: false, basis: "place", by: null, at };
  const others = state.rows(
    sql`SELECT DISTINCT document FROM ${LINK} WHERE host = ${textOrNull(row.host)} AND address_key = ${textOrNull(row.address_key)} AND in_furniture = 1 AND document <> ${document} LIMIT 50`,
  );
  return others.some((other) => sees(state, ctx, String(other.document)))
    ? { furniture: true, basis: "pages", by: null, at }
    : { furniture: null, basis: null, by: null, at };
}

/** A verdict as it is told, its target held: what it rests on is the target's own capture. */
const verdictOf = (state: CaptureState, row: Row): VerdictGiven => ({
  verdict: String(row.verdict) as LinkVerdict,
  basis: textOrNull<VerdictBasis>(row.basis),
  rests: Number(row.rests) === 1 ? [String(documentRow(state, String(row.target))?.capture) as Sha256Hex] : [],
  at: String(row.at) as Instant,
});

/** The verdicts given on a link that rest on nothing the call may not see, oldest first. */
// canon:59fezs — Verdicts are dated and appended, never overwritten
const verdictsSeen = (state: CaptureState, ctx: CallContext, document: string, place: number): readonly Row[] =>
  state
    .rows(sql`SELECT * FROM ${VERDICT} WHERE document = ${document} AND place = ${place} ORDER BY turn`)
    .filter((row) => row.target === null || sees(state, ctx, String(row.target)));

/** The document held for a link's target now: the version the page pointed at where that is known, else the newest,
 *  of those the call may see. */
// canon:6ptqqv — Whether a deferred link's target is held is decided at read time
// canon:nqys0w — A superseded link offers the capture the record holds, labeled as a different version
function targetOf(state: CaptureState, ctx: CallContext, row: Row, latest: Row | null): InformationId | null {
  if (row.sort !== "deferred" || row.address_key === null) return null;
  if (latest?.verdict === "contemporaneous") {
    const known = seenId(state, ctx, latest.target);
    if (known !== null) return known;
  }
  const held = versionsOf(arrivalsAt(state, String(row.address_key))).find(({ document }) =>
    sees(state, ctx, document),
  );
  return held === undefined ? null : idOf<"INFO">(held.document);
}

/** A page the call may see, whose links may be read. */
function readable(
  state: CaptureState,
  ctx: CallContext,
  document: string,
): Outcome<true, DocumentUnknown | NotAPage | DocumentNotInUse | NotDerivedYet | PageOverBound> {
  const row = seenRow(state, ctx, document);
  if (row === null) return refuse("document_unknown");
  if (row.page === null) return refuse("not_a_page");
  if (useOf(state, ctx, document)?.inUse !== true) return refuse("document_not_in_use");
  const made = state.row(sql`SELECT document FROM ${COMPANION} WHERE document = ${document}`);
  if (made !== null) return accept(true);
  return refuse(keptOf(row)?.unmade === true ? "page_over_bound" : "not_derived_yet");
}

// canon:gh4hs4 — A captured page's outbound links are evidence, never blanked and never left live
// canon:kgrsqt — "We will not carry this address" is recorded apart from "the record holds nothing at this address"
export function linksOf(
  state: CaptureState,
  ctx: CallContext,
  document: string,
  after: string | null,
  limit: number,
): Outcome<
  CapturePage<PageLink>,
  DocumentUnknown | NotAPage | DocumentNotInUse | NotDerivedYet | PageOverBound | PositionMalformed
> {
  const may = readable(state, ctx, document);
  if (!may.ok) return may;
  if (after !== null && !/^\d{1,15}$/.test(after)) return refuse("position_malformed");
  const from = after === null ? -1 : Number(after);
  const rows = state.rows(sql`SELECT * FROM ${LINK} WHERE document = ${document} AND place > ${from} ORDER BY place`);
  return accept(
    pageOf(
      rows,
      limit,
      (row): PageLink => {
        const place = Number(row.place);
        const latest = verdictsSeen(state, ctx, document, place).at(-1) ?? null;
        const target = targetOf(state, ctx, row, latest);
        return {
          index: place,
          written: String(row.written),
          address: textOrNull(row.address),
          partition: String(row.sort) as PageLink["partition"],
          refused: textOrNull<NonNullable<PageLink["refused"]>>(row.refused),
          furniture: furnitureOf(state, ctx, row),
          target,
          verdict: target === null || latest === null ? null : verdictOf(state, latest),
        };
      },
      (row) => String(row.place),
    ),
  );
}

const linkRow = (state: CaptureState, document: string, place: number): Row | null =>
  state.row(sql`SELECT * FROM ${LINK} WHERE document = ${document} AND place = ${place}`);

/** A link of a page the call may see. While a page is out of use it is not told which links it carries. */
function seenLink(
  state: CaptureState,
  ctx: CallContext,
  document: string,
  place: number,
): Outcome<Row, DocumentUnknown | NotAPage | LinkUnknown> {
  const row = seenRow(state, ctx, document);
  if (row === null) return refuse("document_unknown");
  if (row.page === null) return refuse("not_a_page");
  const link = useOf(state, ctx, document)?.inUse === true ? linkRow(state, document, place) : null;
  return link === null ? refuse("link_unknown") : accept(link);
}

export function linkVerdicts(
  state: CaptureState,
  ctx: CallContext,
  document: string,
  place: number,
): Outcome<readonly VerdictGiven[], DocumentUnknown | NotAPage | LinkUnknown> {
  const link = seenLink(state, ctx, document, place);
  return link.ok ? accept(verdictsSeen(state, ctx, document, place).map((row) => verdictOf(state, row))) : link;
}

// canon:07z5wt — Site furniture is a classification on a link, never a deletion
export function classifyLink(
  state: CaptureState,
  ctx: CallContext,
  given: {
    readonly document: string;
    readonly index: number;
    readonly furniture: boolean;
    readonly reason: string;
  },
): Outcome<Furniture, DocumentUnknown | NotAPage | LinkUnknown> {
  const { document, index: place, furniture, reason } = given;
  const link = seenLink(state, ctx, document, place);
  if (!link.ok) return link;
  state.write(ctx.caller, (tx) => {
    const [last] = runIn(
      tx,
      sql`SELECT max(turn) AS turn FROM ${LINK_SAID} WHERE document = ${document} AND place = ${place}`,
    );
    add(tx, LINK_SAID, {
      document,
      place,
      turn: Number(last?.turn ?? 0) + 1,
      furniture: furniture ? 1 : 0,
      by_member: ctx.caller,
      at: state.instant(),
      reason,
    });
  });
  return accept(furnitureOf(state, ctx, link.value));
}

// ---- judging a link's target ----

type Judged = {
  readonly verdict: LinkVerdict;
  readonly basis: VerdictBasis | null;
  /** Whether it rests on the target's capture. */
  readonly rests: boolean;
  readonly target: string | null;
};

const sameDay = (one: number, other: number): boolean =>
  Math.floor(one / 86_400_000) === Math.floor(other / 86_400_000);

/** Whether the document held for a link is the version the page pointed at, by the strongest route that shows it, given
 *  when the page was retrieved, `null` where that is not known. Only what was looked at says anything: a target first
 *  captured after the page may be what it pointed at or not. */
// canon:c3bj1m — Contemporaneity is established by four routes, strongest first
// canon:216a0t — Whether the held target is the version the page pointed at has three answers
// canon:59fezs — Verdicts are dated and appended, never overwritten
function judge(
  state: CaptureState,
  ctx: CallContext,
  address: string,
  key: string,
  page: number | null,
): Judged | null {
  const arrivals = arrivalsAt(state, key).filter((row) => row.served_by === "publisher" || row.served_by === "archive");
  const versions = versionsOf(arrivals);
  const [newest] = versions;
  if (newest === undefined) return null;
  const unsaid: Judged = { verdict: "undetermined", basis: null, rests: false, target: newest.document };
  if (page === null) return unsaid;
  const rest = (version: (typeof versions)[number], basis: VerdictBasis): Judged => ({
    verdict: "contemporaneous",
    basis,
    rests: true,
    target: version.document,
  });
  const watched = (from: number, to: number): boolean | null => {
    try {
      const iso = (ms: number) => new Date(ms).toISOString() as Instant;
      return state.slots.watched?.(address, iso(from), iso(to)) ?? null;
    } catch {
      return null;
    }
  };
  // The last served before the page, and the first served after it, by when each serving was.
  const servings = arrivals
    .map((row) => ({ at: msOf(String(row.served_at)), document: String(row.document), by: String(row.served_by) }))
    .sort((a, b) => a.at - b.at);
  const before = servings.filter(({ at }) => at <= page).at(-1) ?? null;
  const after = servings.find(({ at }) => at > page) ?? null;
  const versionOf = (document: string) =>
    versions.find((version) => version.document === document) as (typeof versions)[number];

  if (before !== null && watched(before.at, page) === true) return rest(versionOf(before.document), "watched");
  const unchangedAfter = after === null ? null : watched(page, after.at);
  if (after !== null && unchangedAfter === true) return rest(versionOf(after.document), "watched");
  if (before !== null && (after === null || after.document === before.document)) {
    const stamped = attested(state, ctx, versionOf(before.document).capture)?.attempts.some(
      (attempt) =>
        attempt.kind === "timestamp" &&
        attempt.outcome === "held" &&
        attempt.states !== null &&
        msOf(attempt.states) <= page,
    );
    if (stamped === true) return rest(versionOf(before.document), "timestamp");
  }
  const archived = servings.find(({ at, by }) => by === "archive" && sameDay(at, page));
  if (archived !== undefined) return rest(versionOf(archived.document), "archive");
  if (before !== null && after !== null && before.document === after.document)
    return rest(versionOf(before.document), "both_sides");
  if (before === null && after !== null && unchangedAfter === false)
    return {
      verdict: "superseded",
      basis: "watched",
      rests: true,
      target: after.document,
    };
  return unsaid;
}

/** Judges the links of a page, and the links of other pages to a document, now that it is in use: a verdict is added
 *  where it differs from the last, and the record holds the link between two documents both in use. */
export function judgeLinks(state: CaptureState, ctx: CallContext, document: string): void {
  const keys = state
    .rows(
      sql`SELECT DISTINCT address_key FROM ${ARRIVAL} WHERE document = ${document} AND address_key IS NOT NULL AND address_cut = 0`,
    )
    .map((row) => String(row.address_key));
  const pages = new Set<string>([document]);
  for (const key of keys)
    for (const row of state.rows(
      sql`SELECT DISTINCT document FROM ${LINK} WHERE address_key = ${key} AND sort = 'deferred'`,
    ))
      pages.add(String(row.document));
  for (const page of pages) judgePage(state, ctx, page);
}

function judgePage(state: CaptureState, ctx: CallContext, page: string): void {
  const links = state.rows(sql`SELECT * FROM ${LINK} WHERE document = ${page} AND sort = 'deferred' ORDER BY place`);
  if (links.length === 0 || useOf(state, ctx, page)?.inUse !== true) return;
  // When a page that a member brought was retrieved is not known: only a source's or an archive's serving says it.
  const served = state.row(
    sql`SELECT served_at FROM ${ARRIVAL} WHERE document = ${page} AND served_by IN ('publisher', 'archive') ORDER BY turn LIMIT 1`,
  );
  const at = served === null ? null : msOf(String(served.served_at));
  const known = new Map<string, Judged | null>();
  const targets: string[] = [];
  const given: { readonly place: number; readonly judged: Judged }[] = [];
  for (const link of links) {
    const key = String(link.address_key);
    if (!known.has(key)) known.set(key, judge(state, ctx, String(link.address), key, at));
    const judged = known.get(key) ?? null;
    if (judged === null) continue;
    given.push({ place: Number(link.place), judged });
    if (judged.target !== null && !targets.includes(judged.target)) targets.push(judged.target);
  }
  state.write(null, (tx) => {
    for (const { place, judged } of given) {
      const [last] = runIn(
        tx,
        sql`SELECT * FROM ${VERDICT} WHERE document = ${page} AND place = ${place} ORDER BY turn DESC LIMIT 1`,
      );
      const { verdict, basis, target } = judged;
      const rests = judged.rests ? 1 : 0;
      const same = last?.verdict === verdict && last.basis === basis && last.rests === rests;
      if (same && (rests === 0 || last.target === target)) continue;
      add(tx, VERDICT, {
        document: page,
        place,
        turn: Number(last?.turn ?? 0) + 1,
        verdict,
        basis,
        rests,
        target,
        at: state.instant(),
      });
    }
  });
  linkTo(state, ctx, page, targets);
}

/** Holds the links between a page and the documents held for them as edges, by the system's own act: where both are in
 *  use, and only to a document that everyone who sees the page may see. */
// canon:xaka4d — The references of every document are held as edges between documents
// canon:x02zsb — The address is a comment on a connection, not the connection
// canon:vw1p27 — A link the source made is kept apart from a citation a member makes
function linkTo(state: CaptureState, ctx: CallContext, page: string, targets: readonly string[]): void {
  const view = viewOf(state, ctx, page);
  if (view === null || String(view.state) === "retired") return;
  const { linksTo } = state.given;
  const held = new Set(view.edges.filter(({ kind }) => kind === linksTo).map(({ target }) => String(target)));
  const wanted = targets
    .filter((target) => target !== page && !held.has(target) && useOf(state, ctx, target)?.inUse === true)
    .filter((target) => Number(documentRow(state, target)?.address_cut) === 0 && seenByAllWhoSee(state, page, target))
    .filter((target) => String(viewOf(state, ctx, target)?.state) !== "retired")
    .slice(0, Math.max(0, EDGES_MAX - held.size));
  if (wanted.length === 0) return;
  state.write(null, (tx) => {
    const edges = wanted.map((target) => ({
      kind: linksTo,
      target: target as Id<string>,
      status: "confirmed" as const,
      note: "",
    }));
    writeEdges(state, tx, ctx, view, [...view.edges, ...edges], {
      writer: "mechanical",
      operation: state.registered.linked,
    });
  });
}
