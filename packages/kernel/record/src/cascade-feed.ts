// The feed of cascades set off in each team-wide scope, and the replay of one in another scope, where the commit that
// set it off could not flag what rests on its source.
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, type Scope, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  CascadeEvent,
  CascadePosition,
  CascadeSetOff,
  CascadesUnsighted,
  CascadeUnknown,
  RecordHold,
} from "../contract.ts";
import { flagEntry, flagOne } from "./cascade.ts";
import { edgesTo } from "./edges.ts";
import { Hold } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { pageOf } from "./reads.ts";
import { bundleRow, query, type Reach } from "./rows.ts";
import { CASCADES, FEED } from "./tables.ts";
import { teamWideReach, writeReach } from "./write.ts";

type TeamWide = CascadeSetOff["scope"];

function cascadeOf(scope: TeamWide, row: Row): CascadeSetOff {
  return Object.freeze({
    scope,
    position: Number(row.position) as CascadePosition,
    event: Object.freeze({
      cause: String(row.cause) as CascadeEvent["cause"],
      source: String(row.source) as Id<string>,
    }),
    at: String(row.at) as Instant,
  });
}

// The reach of a team-wide scope, or `null` when no package is bound there; a project's scope keeps no such feed.
function feedReach(hold: Hold, scope: Scope): Reach | null {
  hold.kernel.serve();
  if (scope === "project") throw new TypeError("record: a feed of cascades is a team-wide scope's");
  return teamWideReach(hold.kernel, scope);
}

// canon:7yx7ha — The change feed is the only thing that crosses scopes on its own initiative
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export function cascadesSetOff(
  given: RecordHold,
  ctx: CallContext,
  scope: TeamWide,
  after: CascadePosition | null,
  limit: number,
): Outcome<{ readonly cascades: readonly CascadeSetOff[]; readonly next: CascadePosition | null }, CascadesUnsighted> {
  const reach = feedReach(Hold.of(given), scope);
  if (ctx.sight.projects !== "all") return refuse("cascades_unsighted");
  const cascades =
    reach === null
      ? []
      : query(
          reach,
          sql`SELECT * FROM ${CASCADES} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${pageOf(limit)}`,
        ).map((row) => cascadeOf(scope, row));
  return accept({ cascades, next: cascades.at(-1)?.position ?? after });
}

// canon:cqpe2q — A cascade flags every direct dependent
// canon:byg757 — A cascade goes one hop
// canon:75741y — Severing an edge discharges support, never connection
// canon:jhfs3f — The outbox is delivered at least once, and each projection is idempotent, keyed by the message's id
export function replayCascade(
  given: RecordHold,
  tx: Transaction,
  ctx: CallContext,
  cascade: CascadeSetOff,
): Outcome<{ readonly flagged: readonly Id<string>[] }, CascadesUnsighted | CascadeUnknown> {
  const hold = Hold.of(given);
  const reach = writeReach(hold, tx);
  const from = feedReach(hold, cascade.scope);
  if (ctx.sight.projects !== "all") return refuse("cascades_unsighted");
  // The event is read from the feed, never taken from the caller, so nothing is flagged for a cascade never set off.
  const [row] = from === null ? [] : query(from, sql`SELECT * FROM ${CASCADES} WHERE position = ${cascade.position}`);
  if (from === null || row === undefined) return refuse("cascade_unknown");
  const { event, at } = cascadeOf(cascade.scope, row);
  if (event.cause !== cascade.event.cause || event.source !== cascade.event.source || at !== cascade.at) {
    return refuse("cascade_unknown");
  }
  if (cascade.scope === reach.scope) return accept({ flagged: [] });
  const dependents = new Set<Id<string>>();
  for (const held of edgesTo(hold.kernel, reach, event.source, null)) {
    if (held.project === reach.project && bundleRow(reach, held.derived.from) !== null) {
      dependents.add(held.derived.from);
    }
  }
  const now = instantAt(hold.kernel.clock.now(), "millisecond");
  const flagged = [...dependents].sort().filter((id) => !settled(reach, id, event, at));
  for (const id of flagged) flagOne(reach, ctx, id, event, now, at);
  return accept({ flagged: Object.freeze(flagged) });
}

// Whether the cascade has nothing to say to the bundle: it flagged it before, or the bundle was created after it.
function settled(reach: Reach, bundle: string, event: CascadeEvent, at: Instant): boolean {
  const [row] = query(
    reach,
    sql`SELECT EXISTS (SELECT 1 FROM ${FEED} WHERE bundle = ${bundle} AND change = ${"flagged"} AND entry = ${flagEntry(event, at)}) AS told, EXISTS (SELECT 1 FROM ${FEED} WHERE bundle = ${bundle} AND change = ${"created"} AND at <= ${at}) AS earlier`,
  );
  return Number(row?.told) === 1 || Number(row?.earlier) !== 1;
}
