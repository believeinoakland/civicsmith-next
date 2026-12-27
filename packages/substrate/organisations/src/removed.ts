// What is told of a line removed for good: that it was, to whoever might have seen it; and, for the package that keeps
// the litigation holds, that an expunging went on under one.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { purgedBundle, wholeRestriction } from "@civicsmith/kernel-record";
import { type ExpungeGround, sql, tombstones, tombstonesFor } from "@civicsmith/kernel-store";
import type { Page } from "@civicsmith/substrate-entities";
import { eventAttestedOnce, eventOf } from "@civicsmith/substrate-time";
import type { ExpungedDespiteHold, Organisations, RemovedForGood, UnderHoldPosition } from "../contract.ts";
import { seenByRemoved } from "./above.ts";
import { seesProject } from "./acts.ts";
import { PACKAGE_NAME, parseLinesRemovedOf } from "./declare.ts";
import { entityAt } from "./lines.ts";
import { accept, must, refuse } from "./outcome.ts";
import { pageLimit, text } from "./shapes.ts";
import { OrgState } from "./state.ts";
import { EXPUNGED, LINE, LINE_REMOVED, MEMBER_TIE } from "./tables.ts";

/** Whether the call sees a document that something removed was seen by, or, where the document is itself gone, would
 *  have by its limits as it went; one purged is seen by nobody. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
function mightSee(state: OrgState, ctx: CallContext, document: Id<string>): boolean {
  if (state.sees(ctx, document)) return true;
  if (purgedBundle(state.record, document)) return false;
  const limits = wholeRestriction(state.record, document);
  if (limits === null || ctx.sight.projects === "all") return true;
  // As the record judges a bundle still held: one of its projects is seen, and the material of none is kept away.
  const keptAway = ctx.sight.keptAway ?? [];
  return limits.some((one) => seesProject(ctx, one)) && !limits.some((one) => keptAway.includes(one));
}

/** Whether the call sees an event; one whose day is to be worked out again is seen still. */
function seesEvent(state: OrgState, ctx: CallContext, event: Id<string>): boolean {
  const read = eventOf(state.time, ctx, event);
  return read.ok || read.code === "when_stale";
}

/** Whether the call sees an event, or saw it till what attested it went, where it sees the documents of any one
 *  attestation of it still. */
export const sawEvent = (state: OrgState, ctx: CallContext, event: Id<string>): boolean =>
  seesEvent(state, ctx, event) ||
  eventAttestedOnce(state.time, event).some((on) => on.length > 0 && on.every((one) => state.sees(ctx, one)));

/** What a ground names: the court order, or the kind of demand. */
const namedBy = (ground: ExpungeGround): string | null =>
  ground.ground === "court_order" ? ground.order : ground.ground === "lawful_demand" ? ground.demandKind : null;

/** A page of the lines expunged that led from an entity, the latest first, each to a call that might see it if it still
 *  stood. Its position is an opaque id kept beside the tombstone, so it tells of none passed over. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:ttfbje — A member's ties are seen by that member and by administrators
export async function linesRemovedOfRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Promise<
  Outcome<Page<RemovedForGood>, "arguments_malformed" | "entity_refused" | "position_malformed", OffendingItems>
> {
  const args = parseLinesRemovedOf(given);
  if (!args.ok) return args;
  const limit = pageLimit(args.value.limit);
  if (limit === null) return refuse("arguments_malformed");
  const entity = entityAt(state, ctx, args.value.entity);
  if (entity === null) return refuse("entity_refused");
  const told: { readonly id: string; readonly removed: RemovedForGood }[] = [];
  for (const row of state.rows(sql`SELECT * FROM ${LINE_REMOVED} WHERE entity = ${entity.id}`)) {
    const { purged, documents, events } = seenByRemoved(state, row);
    if (purged || !documents.every((one) => mightSee(state, ctx, one))) continue;
    if (!events.every((one) => sawEvent(state, ctx, one))) continue;
    // The ground, the member and the instant stand on the tombstone alone, whose key holds the line's id.
    const left = must(tombstonesFor(state.store, LINE, { id: text(row.line) }, 0, 1), "a line's tombstone");
    for (const { ground, by, at } of left.tombstones)
      told.push({
        id: text(row.id),
        removed: { what: "line", ground: ground.ground, named: namedBy(ground), by, at },
      });
  }
  const order = (one: (typeof told)[number]): string => `${one.removed.at}\u0000${one.id}`;
  told.sort((a, b) => (order(a) < order(b) ? 1 : -1));
  const { after } = args.value;
  const last = after === null ? -1 : told.findIndex(({ id }) => id === after);
  if (after !== null && last === -1) return refuse("position_malformed");
  const page = told.slice(last + 1, last + 1 + limit);
  return accept({
    items: page.map(({ removed }) => removed),
    next: last + 1 + limit < told.length ? (page.at(-1)?.id ?? null) : null,
  });
}

/** The most one read of the feed answers, and how many tombstones it takes from storage at a time. */
const FEED_MAX = 1000;

/** The tables whose tombstones each stand for one act: a line, a declared tie, and what else was read of a file. */
const ACTS: ReadonlySet<string> = new Set([LINE, MEMBER_TIE, EXPUNGED.gaveWay].map(({ name }) => name));

/** This package's expungings that went on while a hold stood or could not be asked, each once, by the tombstone of the
 *  line or the tie itself, or of a file's mark. One on the confidential ground never goes on so: such a tombstone that holds no answer is
 *  from before a copy was put back, and says that no hold stood. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function linesExpungedUnderHold(
  organisations: Organisations,
  after: UnderHoldPosition | null,
  limit: number,
): { readonly expunged: readonly ExpungedDespiteHold[]; readonly next: UnderHoldPosition | null } {
  const state = OrgState.of(organisations).serve();
  const most = Math.min(limit, FEED_MAX);
  const expunged: ExpungedDespiteHold[] = [];
  const next = () => expunged.at(-1)?.position ?? after;
  for (let from: number = after ?? 0; expunged.length < most; ) {
    const page = tombstones(state.store, from, FEED_MAX);
    if (page.tombstones.length === 0) break;
    for (const [at, { owner, table, ground, by, at: instant, hold }] of page.tombstones.entries()) {
      if (owner !== PACKAGE_NAME || !ACTS.has(table)) continue;
      if (hold.stands === false || ground.ground === "confidential") continue;
      // The store gives the position after a page, so a tombstone's own is that after a page ending with it.
      const position = tombstones(state.store, from, at + 1).next as UnderHoldPosition;
      const answered = hold.stands === null ? "unknown" : "in_place";
      const over = hold.over.form === "bundle" ? { over: hold.over.bundle } : {};
      expunged.push({ position, ...over, ground: ground.ground, by, at: instant, hold: answered });
      if (expunged.length === most) break;
    }
    from = page.next;
  }
  return { expunged, next: next() };
}
