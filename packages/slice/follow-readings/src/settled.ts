// What settled readings found that a member may be told of, in the order they were settled. A reading has one entry, and
// a file that was held out of use as its reading settled has one of its own once it is judged. What an entry tells is
// worked out as it is asked for, from the looks that the call may see.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { interestSeen, projectOf } from "./interests.ts";
import { entriesOf, heldAt } from "./listings.ts";
import { goneSince, keptOf, type LookKept, looksBefore, placeOf } from "./looks.ts";
import { ASKED_MOST, documentSight, kindOf, State, seenOf, standingOf } from "./state.ts";
import { ADDRESS, LOOK, PORTAL, SETTLED } from "./tables.ts";
import { isLookSeen } from "./told.ts";
import { limitOf } from "./values.ts";

type Sees = (document: string) => boolean;

// canon:m3nb22 — A count is a disclosure
// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
export const readingsSettledAfter: typeof C.readingsSettledAfter = (handle, ctx, of, after, limit) => {
  const state = State.of(handle);
  const most = limitOf(limit, Number.MAX_SAFE_INTEGER);
  const sees = documentSight(state, ctx);
  const settled: C.ReadingSettled[] = [];
  for (let last: number = after ?? 0; settled.length < most; ) {
    const rows = entriesAfter(state, of, last);
    const ids = [...new Set(rows.map((row) => String(row.of)))];
    const followed = ids.filter((id) => kindOf(id) !== null);
    const seen = seenOf(state, ctx, followed);
    const standing = standingOf(state, followed);
    const told = new Map(followed.map((id, i) => [id, seen[i] === true ? (standing[i] ?? null) : null]));
    for (const row of rows) {
      last = Number(row.position);
      const id = String(row.of);
      const one = told.get(id) ?? null;
      const found =
        row.rows !== null
          ? interestSeen(state, ctx, id)
            ? [{ found: "rows", rows: JSON.parse(String(row.rows)) as C.RowCounts } as const]
            : []
          : one === null
            ? []
            : foundBy(state, ctx, sees, one, row);
      const [first, ...others] = found;
      if (first === undefined) continue;
      settled.push({
        position: last as C.SettledPosition,
        of: id as Id<string>,
        project: one === null ? projectOf(state, id) : one.project,
        reading: String(row.reading),
        at: String(row.at) as Instant,
        found: [first, ...others],
      });
      if (settled.length === most) break;
    }
    if (rows.length < ASKED_MOST) break;
  }
  return { settled, next: settled.at(-1)?.position ?? after };
};

/** The next entries after a position that may tell something, of whatever is asked for: of one thing, or of each whose
 *  reading met a document. */
function entriesAfter(
  state: State,
  of: { readonly id: Id<string> } | { readonly document: Id<string> } | null,
  after: number,
): readonly Row[] {
  const id = of !== null && "id" in of ? of.id : null;
  const document = of !== null && "document" in of ? of.document : null;
  // Most readings find nothing, and are passed over by what their looks came to.
  return state.rows(
    sql`SELECT s.* FROM ${SETTLED} s WHERE s.position > ${after} AND (${id} IS NULL OR s.of = ${id})
        AND (${document} IS NULL OR s.reading IN (SELECT reading FROM ${LOOK} WHERE document = ${document} UNION SELECT reading FROM ${LOOK} WHERE before = ${document}))
        AND (s.rows IS NOT NULL OR EXISTS (SELECT 1 FROM ${LOOK} l WHERE l.reading = s.reading AND (l.came IN ('changed', 'removed')
             OR EXISTS (SELECT 1 FROM ${PORTAL} p WHERE p.followed = l.followed AND p.listing = l.address AND p.since = l.at))))
        ORDER BY s.position LIMIT ${ASKED_MOST}`,
  );
}

/** What an entry tells a call: of the one look it is of, or of each of its reading's that has no entry of its own. */
function foundBy(state: State, ctx: CallContext, sees: Sees, one: C.Followed, entry: Row): readonly C.ReadingFound[] {
  const own = entry.look === null || entry.look === undefined ? null : Number(entry.look);
  const looks = state
    .rows(
      sql`SELECT l.*, a.address AS asked FROM ${LOOK} l JOIN ${ADDRESS} a ON a.n = l.address WHERE l.reading = ${String(entry.reading)} AND l.state = 'judged'
          AND ((${own} IS NULL AND l.n NOT IN (SELECT look FROM ${SETTLED} WHERE reading = ${String(entry.reading)} AND look IS NOT NULL)) OR l.n = ${own}) ORDER BY l.n`,
    )
    .map(keptOf)
    .filter((look) => isLookSeen(sees, look));
  const found = looks.flatMap((look) => toldOf(state, look) ?? []);
  if (one.reads.of !== "policy_portal") return found;
  const entries = newlyListed(state, ctx, one.followed, looks);
  return entries === 0 ? found : [...found, { found: "listed", entries }];
}

/** What one look found that is told: another version, or a removal it confirmed; `null` for neither, and for what the
 *  looks before it told already. */
// canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
// canon:vxyv0j — Detecting change is mechanical, what a change means is not, and a change raises a flag for a member
function toldOf(state: State, look: LookKept): C.ReadingFound | null {
  const { found, address, before, document, at } = look.look;
  if (found.found === "removed") {
    if (!found.confirmed || goneSince(state, placeOf(look)).isConfirmed) return null;
    return { found: "removed", address, document: before, looks: [found.first, at] };
  }
  if (found.found !== "changed" || before === null || document === null || isToldAlready(state, look)) return null;
  return { found: "changed", address, before, now: document, judged: found.judged, rows: look.rows };
}
/** Whether the look that met a version there before this one met the same, and judged it alike: one of which it can't be
 *  told is compared anew at every look. */
function isToldAlready(state: State, { look, ...place }: LookKept): boolean {
  for (const { look: earlier, state: stands } of looksBefore(state, { ...place, at: look.at })) {
    const { found } = earlier;
    if (stands !== "judged" || !["first", "unchanged", "changed"].includes(found.found)) continue;
    const isSame = earlier.document === look.document && earlier.before === look.before;
    return isSame && found.found === "changed" && look.found.found === "changed" && found.judged === look.found.judged;
  }
  return false;
}

/** How many entries some looks at a portal's pages first found listed, of which the call sees no copy. */
// canon:b3kt11 — A member may follow a whole policy portal, within each site's terms
function newlyListed(state: State, ctx: CallContext, followed: string, looks: readonly LookKept[]): number {
  const since = new Set(looks.map(({ look }) => look.at));
  return entriesOf(state, ctx, followed).filter(
    (entry) => entry.listed && since.has(entry.since) && heldAt(state, ctx, entry.address) === null,
  ).length;
}
