// The feed of cascades set off in each team-wide scope, and the replay of one in another scope, where the commit that
// set it off could not flag what rests on its source.
import { type Id, type Instant, instantAt, type Outcome, readDocument } from "@civicsmith/kernel-grammar";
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
import { flagEntry, flagOne, type SetOff } from "./cascade.ts";
import { edgesTo } from "./edges.ts";
import { Hold, type Kernel } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { hidePosition, listKey, readPosition } from "./positions.ts";
import { pageOf } from "./reads.ts";
import { bundleRow, DOCUMENT, edgesIn, query, type Reach, textOf, versionRow } from "./rows.ts";
import { CASCADES, FEED } from "./tables.ts";
import { teamWideReach, writeReach, writerReader } from "./write.ts";

type TeamWide = CascadeSetOff["scope"];

// The list whose positions these are, for its key.
const LIST = "cascades";

function cascadeOf(scope: TeamWide, row: Row, key: string): CascadeSetOff {
  return Object.freeze({
    scope,
    position: hidePosition(key, Number(row.position)) as CascadePosition,
    event: Object.freeze({
      cause: String(row.cause) as CascadeEvent["cause"],
      source: String(row.source) as Id<string>,
    }),
    at: String(row.at) as Instant,
  });
}

// The reach of a team-wide scope, or `null` when no package is bound there; a project's scope keeps no such feed.
function feedReach(hold: Hold, scope: Scope): Reach | null {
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
  const key = reach === null ? null : listKey(reach, LIST);
  if (reach === null || key === null) return accept({ cascades: [], next: after });
  const from = after === null ? 0 : (readPosition(key, after) ?? 0);
  const cascades = query(
    reach,
    sql`SELECT * FROM ${CASCADES} WHERE position > ${from} ORDER BY position LIMIT ${pageOf(limit)}`,
  ).map((row) => cascadeOf(scope, row, key));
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
  const reach = writeReach(hold, tx, ctx);
  const from = feedReach(hold, cascade.scope);
  if (ctx.sight.projects !== "all") return refuse("cascades_unsighted");
  // The event is read from the feed, never taken from the caller, so nothing is flagged for a cascade never set off.
  const key = from === null ? null : listKey(from, LIST);
  if (from === null || key === null) return refuse("cascade_unknown");
  const [row] = query(from, sql`SELECT * FROM ${CASCADES} WHERE position = ${readPosition(key, cascade.position)}`);
  if (row === undefined) return refuse("cascade_unknown");
  const { event, at } = cascadeOf(cascade.scope, row, key);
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
  const setOff: SetOff = { event, at, scope: cascade.scope, number: Number(row.position) };
  const now = instantAt(hold.kernel.clock.now(), "millisecond");
  const flagged = [...dependents]
    .sort()
    .filter((id) => !toldOf(reach, id, setOff) && citedAt(hold.kernel, reach, id, event.source, at));
  for (const id of flagged) flagOne(reach, ctx, id, setOff, now);
  return accept({ flagged: Object.freeze(flagged) });
}

// Whether the cascade flagged the bundle before.
const toldOf = (reach: Reach, bundle: string, setOff: SetOff): boolean =>
  query(
    reach,
    sql`SELECT 1 AS told FROM ${FEED} WHERE bundle = ${bundle} AND change = ${"flagged"} AND entry = ${flagEntry(setOff)}`,
  ).length > 0;

// Whether the bundle cited the source at that instant, read from the document of the version live then, which its
// newest row of the feed by then names (a kept branch's row names the branch, which was never live). A bundle with no
// row by then was created after. Where that version was expunged nothing shows what it cited, so the bundle is flagged
// rather than passed over in silence.
// canon:aef3q8 — What sets off a cascade
// canon:tnxf4b — The removal of cited material is never silent
function citedAt(kernel: Kernel, reach: Reach, bundle: string, source: string, at: Instant): boolean {
  const [row] = query(
    reach,
    sql`SELECT version FROM ${FEED} WHERE bundle = ${bundle} AND change <> ${"diverged"} AND at <= ${at} ORDER BY position DESC LIMIT 1`,
  );
  if (row === undefined) return false;
  const file = versionRow(reach, bundle, String(row.version), writerReader(kernel))?.files.find(
    (one) => one.path === DOCUMENT,
  );
  const text = file === undefined ? null : textOf(reach, bundle, file.sha256);
  return text === null || edgesIn(readDocument(text).fields ?? {}).edges.some((edge) => edge.target === source);
}
