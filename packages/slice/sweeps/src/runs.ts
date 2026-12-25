// The runs of a sweep as they are kept: how one is told, and what is usual for it.
import type { InformationId } from "@civicsmith/intake-capture";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { VersionKey } from "@civicsmith/kernel-record";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { Found } from "@civicsmith/slice-operations";
import type { LinkFetched, LinkSkipped, ListingRead, RunEnded, SweepRun } from "../contract.ts";
import { seesDocument } from "./sight.ts";
import type { SweepsState } from "./state.ts";
import { RUN, RUN_LINK, RUN_PAGE } from "./tables.ts";
import { isSet, json, jsonOrNull, textOrNull, YIELD_ANOMALY } from "./values.ts";

/** A sweep's runs numbered below the one given, newest first, each with how many documents it filed. */
export const runNumbered = (sweep: string, before: number) =>
  sql`SELECT r.*, (SELECT count(*) FROM ${RUN_LINK} l WHERE l.sweep = r.sweep AND l.n = r.n AND l.filed = 1) AS filed FROM ${RUN} r WHERE r.sweep = ${sweep} AND r.n < ${before} ORDER BY r.n DESC LIMIT 201`;

/** A sweep's last runs that ended, newest first, each with how many documents it filed. */
export const runsBefore = (sweep: string, most: number) =>
  sql`SELECT r.*, (SELECT count(*) FROM ${RUN_LINK} l WHERE l.sweep = r.sweep AND l.n = r.n AND l.filed = 1) AS filed FROM ${RUN} r WHERE r.sweep = ${sweep} AND r.ended IS NOT NULL ORDER BY r.n DESC LIMIT ${most}`;

export const lastRun = (state: SweepsState, sweep: string): Row | null =>
  state.row(runNumbered(sweep, Number.MAX_SAFE_INTEGER));

const NOT_SENT: Found = { found: "not_sent", why: "act_not_in_force" };
const SKIPPED: Readonly<Record<LinkSkipped, 0>> = {
  already_filed: 0,
  already_held: 0,
  budget_spent: 0,
  format_not_taken_before: 0,
  address_closed: 0,
};

/** A run as the call is told it; with no call, whole. A document out of the call's sight is left out. */
// canon:phyj1j — What a sweep keeps of its runs, and five conditions that may need a member's look
export function runOf(state: SweepsState, ctx: CallContext | null, row: Row): SweepRun {
  const [sweep, n] = [String(row.sweep), Number(row.n)];
  const shown = (document: unknown): InformationId | null => {
    const id = textOrNull<Id<"INFO">>(document);
    return id === null || ctx === null || seesDocument(state, ctx, id) ? id : null;
  };
  const began = String(row.began) as Instant;
  const pages = state.rows(sql`SELECT * FROM ${RUN_PAGE} WHERE sweep = ${sweep} AND n = ${n} ORDER BY place`).map(
    (page): ListingRead => ({
      address: String(page.address),
      found: jsonOrNull<Found>(page.found) ?? (row.ended === null ? pageAhead(began) : NOT_SENT),
      document: shown(page.document),
      read: String(page.read) as ListingRead["read"],
      links: Number(page.links),
    }),
  );
  const fetched = state
    .rows(
      sql`SELECT * FROM ${RUN_LINK} WHERE sweep = ${sweep} AND n = ${n} AND found IS NOT NULL ORDER BY asked_ms, place`,
    )
    .map(
      (link): LinkFetched => ({
        address: String(link.address),
        movedTo: textOrNull(link.moved_to),
        from: String(link.page),
        found: json<Found>(link.found),
        filed: isSet(link.filed),
        document: shown(link.document),
      }),
    );
  const skipped: Record<LinkSkipped, number> = { ...SKIPPED };
  for (const { why, links } of state.rows(
    sql`SELECT why, count(*) AS links FROM ${RUN_LINK} WHERE sweep = ${sweep} AND n = ${n} AND state = 'skipped' GROUP BY why`,
  ))
    skipped[String(why) as LinkSkipped] = Number(links);
  return {
    run: n,
    began,
    ended:
      row.ended === null
        ? null
        : { at: String(row.ended) as Instant, cut: textOrNull<NonNullable<RunEnded["cut"]>>(row.cut) },
    as: String(row.as_member) as Actor,
    version: String(row.version) as VersionKey,
    pages,
    links: Number(row.links),
    cut: Number(row.cut_links),
    matched: Number(row.matched),
    fetched,
    skipped,
    filed: Number(row.filed),
    anomaly: jsonOrNull(row.anomaly),
  };
}

/** A listing page the run has not come to yet. */
const pageAhead = (since: Instant): Found => ({ found: "waiting", for: "capture", since });

export function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const half = sorted.length >> 1;
  const upper = sorted[half] ?? 0;
  return sorted.length % 2 === 1 ? upper : ((sorted[half - 1] ?? 0) + upper) / 2;
}

/** Whether what a run filed departs from the sweep's history, `null` where it does not or there is too little of it. A
 *  run cut short is no part of that history. */
// canon:53wxrc — A sweep's breadth budget is part of its ratified definition and has three parts
export function anomalyOf(state: SweepsState, sweep: string, filed: number): SweepRun["anomaly"] {
  const { runsBefore: enough, over, times, least, noneFrom } = YIELD_ANOMALY;
  const before = state
    .rows(runsBefore(sweep, 200))
    .filter(({ cut }) => cut === null)
    .map((run) => Number(run.filed));
  if (before.length < enough) return null;
  const usual = median(before.slice(0, over));
  const departs = (filed > times * usual && filed > least) || (filed === 0 && usual >= noneFrom);
  return departs ? { filed, usual } : null;
}
