// What differs, row by row, between two versions a follow was served: worked out as it is asked, and kept nowhere.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { PositionMalformed } from "@civicsmith/slice-standing-acts";
import type {
  FollowingPage,
  FollowSubject,
  FollowUnknown,
  NotOfThatKind,
  RowChanged,
  RowCounts,
  RowsUnread,
  VersionsUnknown,
} from "../contract.ts";
import { readable } from "./bytes.ts";
import { registerIn } from "./court.ts";
import { datasetIn, filesOf, orWhy } from "./judging.ts";
import { accept, refuse } from "./outcome.ts";
import { pauseNow } from "./pausing.ts";
import { asRows, listingIn } from "./portal.ts";
import { type NoRows, pageOfDifferences } from "./rows/compare.ts";
import { type Differences, listingDifferences, registerDifferences } from "./rows/listed.ts";
import { subjectOf } from "./schedule.ts";
import { withShelf } from "./shelving.ts";
import { seenFollowed, seesDocument } from "./sight.ts";
import type { FollowingState } from "./state.ts";
import { LOOK } from "./tables.ts";
import { limitOf } from "./values.ts";

type Asked = {
  readonly follow: string;
  readonly before: string;
  readonly after: string;
  readonly position: string | null;
  readonly limit: number;
};
type Told = { readonly rows: readonly RowChanged[]; readonly counts: RowCounts; readonly total: number };

/** The page of what two versions differ in, or why that cannot be told. */
async function differences(
  state: FollowingState,
  ctx: CallContext,
  subject: FollowSubject,
  {
    before,
    after,
    bases,
  }: { readonly before: string; readonly after: string; readonly bases: readonly [string, string] },
  from: number,
  most: number,
): Promise<Told | RowsUnread> {
  const cut = (told: Differences | RowsUnread | NoRows): Told | RowsUnread => {
    if (typeof told === "string") return told === "rows_in_one" ? "no_rows" : told;
    return { rows: told.rows.slice(from, from + most), counts: told.counts, total: told.rows.length };
  };
  if (subject.of === "dataset") {
    const one = await datasetIn(state, ctx, before, subject.key);
    if (typeof one === "string") return one;
    const other = await datasetIn(state, ctx, after, subject.key);
    if (typeof other === "string") return other;
    const files = filesOf(state, ctx, before, after);
    const told = await withShelf(state, (shelf) =>
      pageOfDifferences(one, other, subject.key, files, from, most, shelf),
    );
    return typeof told === "string" ? "no_rows" : told;
  }
  if (subject.of === "policy_portal") {
    const one = await listingIn(state, ctx, before, bases[0], subject.under);
    if (typeof one === "string") return one;
    const other = await listingIn(state, ctx, after, bases[1], subject.under);
    return typeof other === "string" ? other : cut(listingDifferences(asRows(one), asRows(other)));
  }
  const one = await registerIn(state, ctx, before, bases[0]);
  if (typeof one === "string") return one;
  const other = await registerIn(state, ctx, after, bases[1]);
  if (typeof other === "string") return other;
  return cut(registerDifferences(one, other));
}

/** The looks of a follow that met a document, one for each address. */
const metAt = (state: FollowingState, follow: string, document: string): readonly Row[] =>
  state.rows(
    sql`SELECT address, address_key, moved_to, MAX(look) AS look FROM ${LOOK} WHERE followed = ${follow} AND document = ${document} GROUP BY address_key ORDER BY look`,
  );

// canon:v4vvtc — What is followed, and how each is read
// canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
export async function compareVersions(
  state: FollowingState,
  ctx: CallContext,
  { follow, before, after, position, limit }: Asked,
): Promise<
  Outcome<
    FollowingPage<RowChanged> & { readonly counts: RowCounts },
    FollowUnknown | NotOfThatKind | VersionsUnknown | RowsUnread | PositionMalformed
  >
> {
  const row = seenFollowed(state, ctx, follow, "follow");
  if (row === null) return refuse("follow_unknown");
  const subject = subjectOf(row);
  if (subject.of === "body") return refuse("not_of_that_kind");
  const from = position === null ? 0 : /^\d{1,12}$/.test(position) ? Number(position) : null;
  if (from === null) return refuse("position_malformed");
  if (![before, after].every((one) => seesDocument(state, ctx, one))) return refuse("versions_unknown");
  const later = metAt(state, follow, after);
  const pair = metAt(state, follow, before)
    .map((one) => [one, later.find((other) => other.address_key === one.address_key)] as const)
    .find(([, other]) => other !== undefined);
  if (pair?.[1] === undefined) return refuse("versions_unknown");
  if (readable(state, ctx, before) !== null || readable(state, ctx, after) !== null) return refuse("not_readable");
  const bases = pair.map((one) => String(one?.moved_to ?? one?.address)) as unknown as readonly [string, string];
  const most = limitOf(limit);
  const told = await orWhy(() => differences(state, ctx, subject, { before, after, bases }, from, most));
  if (typeof told === "string") return refuse(told);
  const { rows, counts, total } = told;
  const next = from + most < total ? String(from + most) : null;
  return accept({ items: rows, next, counts, paused: pauseNow(state) });
}
