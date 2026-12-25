// The verdicts on links, and the edges of the record that links between held documents are. Both are judged anew by the
// consumer, a few links at a time, where a page or a document it leads to fell due (`TO_JUDGE`). What is judged is told
// to every reader of the page, so only what all of them may see is weighed.

import { normalizeAddress } from "@civicsmith/found-html-capture";
import { attestationsOf } from "@civicsmith/intake-attestations";
import { type AddressServed, addressServings, setDocumentEdge } from "@civicsmith/intake-capture";
import { namingOf } from "@civicsmith/intake-captured-files";
import { compareInstants, type Id, type Instant, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { dependentsOf, heldAndVisible, readBundle } from "@civicsmith/kernel-record";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { factsOf, isWithin, runIn, type State } from "./state.ts";
import { LINK, TO_JUDGE, VERDICT, VERDICT_RESTS } from "./tables.ts";
import { accept, must, textOrNull } from "./values.ts";

/** How many links one transaction judges. */
const STEP = 50;

/** Has the links of a page, those that lead to an address, or the edges that name a document judged anew from the
 *  first. */
export const judgeLater = (state: State, tx: Transaction, of: "page" | "address" | "target", what: string): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${TO_JUDGE} (of_what, what, since, entered, document, link) VALUES (${of}, ${what}, ${state.instant()}, '', '', -1) ON CONFLICT (of_what, what) DO UPDATE SET entered = '', document = '', link = -1`,
  );
export const isJudgingOwed = (state: State): boolean => state.rows(sql`SELECT 1 FROM ${TO_JUDGE} LIMIT 1`).length > 0;

// ---- which document is the target of a link ----

type Limits = readonly string[] | null;
/** The documents of an address, the last served first; one that a member only says was published there last of all. */
export const documentsOf = (servings: readonly AddressServed[]): readonly AddressServed["document"][] => [
  ...new Set(
    [...servings.filter((one) => one.by !== "stated"), ...servings.filter((one) => one.by === "stated")].map(
      (one) => one.document,
    ),
  ),
];
/** A verdict as it stands in the tables, with the documents it was given on. */
export type Kept = C.VerdictGiven & { readonly held: readonly string[] };
/** The document that is held for a link, of those of its address: the one the page pointed at where a verdict says
 *  which, and else the newest. */
export const targetOf = <D extends string>(documents: readonly D[], verdict: Kept | null): D | null =>
  (verdict?.verdict === "contemporaneous" ? documents.find((one) => verdict.held.includes(one)) : undefined) ??
  documents[0] ??
  null;

/** Every verdict given on a link, oldest first. */
export function verdictsOf(state: State, document: string, written: string): readonly Kept[] {
  const rests = state.rows(
    sql`SELECT r.n, r.held, r.capture FROM ${VERDICT_RESTS} r JOIN ${VERDICT} v ON v.document = r.document AND v.n = r.n WHERE v.document = ${document} AND v.written = ${written} ORDER BY r.n, r.held`,
  );
  return state
    .rows(sql`SELECT * FROM ${VERDICT} WHERE document = ${document} AND written = ${written} ORDER BY n`)
    .map((row) => {
      const own = rests.filter((one) => one.n === row.n);
      return {
        verdict: String(row.verdict) as C.LinkVerdict,
        basis: textOrNull(row.basis) as C.VerdictBasis | null,
        rests: [...new Set(own.flatMap((one) => (one.capture === null ? [] : [String(one.capture) as Sha256Hex])))],
        at: String(row.at) as Instant,
        held: own.map((one) => String(one.held)),
      };
    });
}

/** Removes from a page each verdict that was given on a document whose address was cut back since, where the link leads
 *  to that document no more: it would go on tying the longer address to it. Where the page's own address was cut back,
 *  one goes too for a link whose address can be told no more, whatever document it was given on. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function fitVerdicts(state: State, tx: Transaction, page: string): void {
  const { captureHold: hold } = state.given;
  const given = runIn(
    tx,
    sql`SELECT v.n, v.written, r.held FROM ${VERDICT} v JOIN ${VERDICT_RESTS} r ON r.document = v.document AND r.n = v.n WHERE v.document = ${page}`,
  );
  if (given.length === 0) return;
  const leads = new Map(
    runIn(tx, sql`SELECT written, compared FROM ${LINK} WHERE document = ${page}`).map((row) => [
      row.written,
      row.compared,
    ]),
  );
  const isPageCut = factsOf(state, [page])[0]?.addressCut === true;
  for (const row of given) {
    const at = addressServings(hold, { document: String(row.held) as Id<string> });
    const compared = leads.get(row.written ?? null) ?? null;
    if (compared !== null && at.some((one) => !one.cut && normalizeAddress(one.address) === compared)) continue;
    if (!isPageCut && !at.some((one) => one.cut)) continue;
    for (const table of [VERDICT, VERDICT_RESTS])
      runIn(tx, sql`DELETE FROM ${table} WHERE document = ${page} AND n = ${row.n ?? null}`);
  }
}

// ---- judging ----

/** Whether an edge from a page to a document would name that one only to those who may see it. A call from which the
 *  material of one project is kept away sees nothing that is limited to that one among others, so limits must agree. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const mayName = (page: Limits, target: Limits): boolean =>
  target === null || (page !== null && page.length === target.length && isWithin(page, target));

type Weighed = { readonly verdict: C.LinkVerdict; readonly basis: C.VerdictBasis | null; readonly on: AddressServed[] };

/** Weighs what is held of an address against the instant a page that links to it was served. No serving by an archive
 *  is rested on, and one that lies nearer to that instant than another keeps that other from being rested on. Nor is a
 *  capture rested on, on either side, that a watch found changed on its way to the page or after it: bytes that came
 *  back since don't tell which stood when the page was served. */
// canon:c3bj1m — Contemporaneity is established by four routes, strongest first
// canon:8fe7av — Showing a link's version by a web archive's copy is not built
function weigh(
  { watched }: State,
  address: string,
  at: Instant,
  served: readonly AddressServed[],
  last: Kept | null,
  isStamped: (one: AddressServed) => boolean,
): Weighed | "as before" {
  const byPublisher = (one: AddressServed | undefined) => (one?.by === "publisher" ? one : undefined);
  const before = byPublisher(served.find((one) => compareInstants(one.at, at) <= 0));
  const after = byPublisher(served.findLast((one) => compareInstants(one.at, at) > 0));
  const isUnchangedSince = before === undefined ? null : (watched?.(address, before.at, at) ?? null);
  const isUnchangedUntil = after === undefined ? null : (watched?.(address, at, after.at) ?? null);
  const stands = (basis: C.VerdictBasis, ...on: AddressServed[]): Weighed => ({
    verdict: "contemporaneous",
    basis,
    on,
  });
  if (before !== undefined && isUnchangedSince === true) return stands("watched", before);
  if (after !== undefined && isUnchangedUntil === true) return stands("watched", after);
  // What a watch showed stays shown once the watch is over and nobody can tell of it any more.
  if (
    last?.basis === "watched" &&
    ((before !== undefined && isUnchangedSince === null && last.held.includes(before.document)) ||
      (after !== undefined && isUnchangedUntil === null && last.held.includes(after.document)))
  )
    return "as before";
  const changed = [isUnchangedSince === false ? before : undefined, isUnchangedUntil === false ? after : undefined];
  const [first, second] = [before, after].map((one) =>
    changed.some((other) => other !== undefined && other.capture === one?.capture) ? undefined : one,
  );
  for (const one of [first, second]) if (one !== undefined && isStamped(one)) return stands("timestamp", one);
  if (first !== undefined && second !== undefined && first.capture === second.capture)
    return stands("both_sides", first, second);
  if (after !== undefined && isUnchangedUntil === false)
    return { verdict: "superseded", basis: "watched", on: [after] };
  return { verdict: "undetermined", basis: null, on: [] };
}

/** What one step reads once for all the links it judges. */
class Judge {
  private readonly state: State;
  private readonly tx: Transaction;
  private readonly ctx: CallContext;
  private readonly facts = new Map<string, ReturnType<typeof factsOf>[number]>();
  private readonly pages = new Map<string, ReturnType<Judge["readPage"]>>();
  private readonly servings = new Map<string, readonly AddressServed[]>();
  private readonly uses = new Map<string, boolean>();
  constructor(state: State, tx: Transaction, ctx: CallContext) {
    this.state = state;
    this.tx = tx;
    this.ctx = ctx;
  }

  private factsOf(document: string) {
    const facts = this.facts.get(document) ?? factsOf(this.state, [document])[0] ?? null;
    this.facts.set(document, facts);
    return facts;
  }
  private limits(document: string): Limits {
    return this.factsOf(document)?.limitedTo ?? null;
  }
  private inUse(document: string): boolean {
    const known = this.uses.get(document);
    if (known !== undefined) return known;
    const held = heldAndVisible(this.state.given.record, this.ctx, document as Id<string>);
    const inUse = held.ok && held.value.held === "bundle" && held.value.inUse;
    this.uses.set(document, inUse);
    return inUse;
  }
  private servedAt(address: string): readonly AddressServed[] {
    const known =
      this.servings.get(address) ??
      addressServings(this.state.given.captureHold, { address }).filter((one) => !one.cut);
    this.servings.set(address, known);
    return known;
  }
  /** The page as it stands: when it was first served, `null` where nothing says so, and the documents its edges name. */
  private readPage(document: Id<string>) {
    const { captureHold: hold, record, linksTo } = this.state.given;
    if (this.factsOf(document) === null || !this.inUse(document)) return null;
    const served = addressServings(hold, { document }).filter((one) => one.by !== "stated");
    const { edges } = must(readBundle(record, this.ctx, document), "a page the consumer sees");
    const named = new Set<string>();
    for (const edge of edges)
      if (edge.kind === linksTo && edge.status !== "severed") {
        if (this.mayStand(document, edge.target)) named.add(edge.target);
        else this.name(document, edge.target, false);
      }
    return { at: served.at(-1)?.at ?? null, named };
  }
  /** Whether an edge may go on naming a document. What limited or retired either withdrew only what its call saw. */
  // canon:gse9ge — Retirement is refused while a live edge cites the item
  private mayStand(page: string, target: string): boolean {
    return mayName(this.limits(page), this.limits(target)) && this.factsOf(target)?.state !== "retired";
  }
  /** Withdraws each edge to a document that may not stand, of the next pages that name it; answers the last looked at,
   *  `null` once there is none more. */
  fitTarget(target: Id<string>, after: string): string | null {
    const { record, linksTo } = this.state.given;
    // One that was expunged since has none.
    const found = dependentsOf(record, this.ctx, target);
    const pages = (found.ok ? found.value : [])
      .filter(({ from, edge }) => edge.kind === linksTo && edge.status !== "severed" && from > after)
      .map(({ from }) => from)
      .sort()
      .slice(0, STEP);
    for (const page of pages) if (!this.mayStand(page, target)) this.name(page, target, false);
    return pages.length < STEP ? null : (pages.at(-1) ?? null);
  }
  private name(page: Id<string>, target: string, stands: boolean): void {
    const { captureHold: hold, linksTo } = this.state.given;
    setDocumentEdge(hold, this.tx, this.ctx, page, linksTo, target as Id<string>, stands, null);
  }

  judge(row: Row): void {
    const document = String(row.document) as Id<string>;
    const page = this.pages.has(document) ? this.pages.get(document) : this.readPage(document);
    this.pages.set(document, page ?? null);
    if (page === null || page === undefined) return;
    if (row.compared === null) return;
    const address = String(row.compared);
    const limits = this.limits(document);
    const served = this.servedAt(address).filter((one) => isWithin(this.limits(one.document), limits));
    const verdict = this.judgeVersion(document, String(row.written), address, page.at, served);
    this.judgeEdge(document, address, page.named, served, verdict);
  }

  /** Adds a verdict where it says other than the latest that every reader of the page is told. */
  // canon:59fezs — Verdicts are dated and appended, never overwritten
  private judgeVersion(
    page: string,
    written: string,
    address: string,
    at: Instant | null,
    held: readonly AddressServed[],
  ): Kept | null {
    const { state, tx } = this;
    const limits = this.limits(page);
    const last =
      verdictsOf(state, page, written).findLast((one) =>
        one.held.every((document) => isWithin(this.limits(document), limits)),
      ) ?? null;
    const [newest] = documentsOf(held);
    if (newest === undefined) return last;
    const served = held.filter((one) => one.by !== "stated");
    const found =
      at === null
        ? ({ verdict: "undetermined", basis: null, on: [] } as const)
        : weigh(state, address, at, served, last, (one) => this.isStampedBefore(one, at, limits));
    if (found === "as before") return last;
    const rests = [...new Set(found.on.map((one) => one.capture))];
    const isAsBefore =
      last !== null &&
      last.verdict === found.verdict &&
      last.basis === found.basis &&
      last.rests.length === rests.length &&
      last.rests.every((one) => rests.includes(one));
    if (isAsBefore) return last;
    const now = state.instant();
    const [row] = runIn(tx, sql`SELECT max(n) AS n FROM ${VERDICT} WHERE document = ${page}`);
    const n = Number(row?.n ?? 0) + 1;
    runIn(
      tx,
      sql`INSERT INTO ${VERDICT} (document, n, written, verdict, basis, at) VALUES (${page}, ${n}, ${written}, ${found.verdict}, ${found.basis}, ${now})`,
    );
    const on = new Map<string, Sha256Hex | null>(found.on.map((one) => [one.document, one.capture]));
    if (on.size === 0) on.set(newest, null);
    for (const [document, capture] of on)
      runIn(
        tx,
        sql`INSERT INTO ${VERDICT_RESTS} (document, n, held, capture) VALUES (${page}, ${n}, ${document}, ${capture})`,
      );
    return { verdict: found.verdict, basis: found.basis, rests, at: now, held: [...on.keys()] };
  }

  /** Whether a timestamp over a copy's bytes predates the page. Where the same bytes are held as another document that
   *  some reader of the page may not see, nothing is said, since the timestamp may be that one's. */
  // canon:m3nb22 — A count is a disclosure
  private isStampedBefore(one: AddressServed, at: Instant, limits: Limits): boolean {
    const { attesting, fileHold } = this.state.given;
    const alike = namingOf(fileHold, one.capture).filter((named) => named.as === "document");
    if (!alike.every((named) => isWithin(this.limits(named.document), limits))) return false;
    const held = attestationsOf(attesting, this.ctx, one.capture);
    return (
      held.ok &&
      held.value.attempts.some(
        (stamp) =>
          stamp.kind === "timestamp" &&
          stamp.outcome === "held" &&
          stamp.states !== null &&
          compareInstants(stamp.states, at) < 0,
      )
    );
  }

  /** Brings the record's edge into step with a link: to its target, once both are in use. One that stands to an earlier
   *  version of the target stays while nothing says that the page pointed at another, so that a new version of what a
   *  whole site links to doesn't rewrite every page of it. */
  // canon:xaka4d — The references of every document are held as edges between documents
  // canon:x02zsb — The address is a comment on a connection, not the connection
  private judgeEdge(
    page: Id<string>,
    address: string,
    named: Set<string>,
    served: readonly AddressServed[],
    verdict: Kept | null,
  ): void {
    const documents = documentsOf(served).filter((one) => one !== page && mayName(this.limits(page), this.limits(one)));
    const standing = documents.filter((one) => named.has(one));
    const target = targetOf(documents, verdict);
    if (target === null || named.has(target)) return;
    const isPointedAt = verdict?.verdict === "contemporaneous";
    if (isPointedAt ? !verdict.held.includes(target) : standing.length > 0) return;
    if (!this.mayStand(page, target) || !this.inUse(target)) return;
    this.name(page, target, true);
    named.add(target);
    for (const one of standing)
      if (!this.isLinkedElsewhere(page, one, address)) {
        this.name(page, one, false);
        named.delete(one);
      }
  }
  /** Whether a page links to a document by another address of that one. */
  private isLinkedElsewhere(page: string, document: Id<string>, address: string): boolean {
    const links = this.state.rows(
      sql`SELECT DISTINCT compared FROM ${LINK} WHERE document = ${page} AND compared IS NOT NULL AND compared <> ${address}`,
    );
    const others = new Set(links.map((row) => String(row.compared)));
    return [...others].some((other) => this.servedAt(other).some((one) => one.document === document));
  }
}

/** Judges the next links of what has waited longest; answers whether there were any. */
export function judgeNext(state: State, ctx: CallContext): boolean {
  const judged = state.transact(null, (tx) => {
    const [owed] = runIn(tx, sql`SELECT * FROM ${TO_JUDGE} ORDER BY since, of_what, what LIMIT 1`);
    if (owed === undefined) return accept(false);
    const { of_what: of = null, what = null, entered = null, document = null, link = null } = owed;
    const judge = new Judge(state, tx, ctx);
    const isDone = (): void => void runIn(tx, sql`DELETE FROM ${TO_JUDGE} WHERE of_what = ${of} AND what = ${what}`);
    if (of === "target") {
      const reached = judge.fitTarget(String(what) as Id<string>, String(document));
      if (reached === null) isDone();
      else runIn(tx, sql`UPDATE ${TO_JUDGE} SET document = ${reached} WHERE of_what = ${of} AND what = ${what}`);
      return accept(true);
    }
    const rows =
      of === "page"
        ? runIn(tx, sql`SELECT * FROM ${LINK} WHERE document = ${what} AND link > ${link} ORDER BY link LIMIT ${STEP}`)
        : runIn(
            tx,
            sql`SELECT * FROM ${LINK} WHERE compared = ${what} AND (entered, document, link) > (${entered}, ${document}, ${link}) ORDER BY entered, document, link LIMIT ${STEP}`,
          );
    for (const row of rows) judge.judge(row);
    const last = rows.at(-1);
    if (last === undefined || rows.length < STEP) isDone();
    else
      runIn(
        tx,
        sql`UPDATE ${TO_JUDGE} SET entered = ${last.entered ?? null}, document = ${last.document ?? null}, link = ${last.link ?? null} WHERE of_what = ${of} AND what = ${what}`,
      );
    return accept(true);
  });
  return judged.value;
}
