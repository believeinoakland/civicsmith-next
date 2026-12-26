// What two feeds beneath have told that no read of theirs answers: which filings contest an edition, and which case an
// imported edition's own id stands for. What was read of a feed is folded into a table by the consumer; a reading adds
// what the feed has told since, so that it is never behind the feed.
import type { Instant } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { type DocketMoved, docketMovedAfter, type FilingId } from "@civicsmith/slice-docket";
import { type ImportChange, importChangesAfter } from "@civicsmith/slice-import";
import { type QuestionChanged, questionsChangedAfter } from "@civicsmith/slice-inquiry";
import type { Feed } from "./causes.ts";
import { runIn, type State } from "./state.ts";
import { CONTESTING, EDITION } from "./tables.ts";

const PAGE = 200;
/** Where the position in a feed is kept (`State.kept`). */
export const positionOf = (feed: Feed): string => `position of ${feed}`;
const numbered = (state: State, feed: Feed): never => {
  const held = state.kept(positionOf(feed));
  return (held === null ? null : Number(held)) as never;
};
/** Everything a feed has told since the consumer last read it. */
export function since<T>(
  state: State,
  feed: Feed,
  page: (after: never) => { readonly items: readonly T[]; readonly next: unknown },
): readonly T[] {
  const all: T[] = [];
  let after = numbered(state, feed);
  for (;;) {
    const { items, next } = page(after);
    all.push(...items);
    if (items.length < PAGE || next === null) return all;
    after = next as never;
  }
}

/** Whether a change of a question is an act of a member's on its basis or its conclusion. */
export const isAct = (what: QuestionChanged["what"]): boolean => what === "basis" || what === "conclusion";
/** When each question was last acted on so, of what the consumer hasn't read yet. The feed is in order. */
export function actsSince(state: State): ReadonlyMap<string, Instant> {
  const told = since<QuestionChanged>(state, "questions", (after) => {
    const { changes, next } = questionsChangedAfter(state.given.inquiries, after, PAGE);
    return { items: changes, next };
  });
  return new Map(told.flatMap(({ what, question, at }) => (isAct(what) ? [[question, at] as const] : [])));
}

type Contest = { readonly filing: FilingId; readonly case: string; readonly edition: number; readonly since: Instant };

/** Folds one thing the docket told into what is held. */
export function hearDocket(tx: Transaction, moved: DocketMoved): void {
  if (moved.happened !== "contests") return;
  runIn(tx, sql`DELETE FROM ${CONTESTING} WHERE filing = ${moved.filing}`);
  if (moved.stands)
    runIn(
      tx,
      sql`INSERT INTO ${CONTESTING} (filing, published, edition, since) VALUES (${moved.filing}, ${moved.case}, ${moved.edition}, ${moved.at})`,
    );
}
/** The filings that contest an edition now, each since it last began to. */
export function contestsOf(state: State, of: string, edition: number): readonly Contest[] {
  const all = new Map<string, Contest>(
    state
      .rows(sql`SELECT * FROM ${CONTESTING} WHERE published = ${of}`)
      .map((row) => [
        String(row.filing),
        { filing: row.filing, case: row.published, edition: Number(row.edition), since: row.since } as Contest,
      ]),
  );
  const told = since<DocketMoved>(state, "docket", (after) => {
    const { moved, next } = docketMovedAfter(state.given.docket, after, PAGE);
    return { items: moved, next };
  });
  for (const one of told) {
    if (one.happened !== "contests" || one.case !== of) continue;
    all.delete(one.filing);
    if (one.stands) all.set(one.filing, { filing: one.filing, case: one.case, edition: one.edition, since: one.at });
  }
  return [...all.values()].filter((one) => one.edition === edition);
}

/** Folds one thing import told into what is held. */
export function hearImport(tx: Transaction, { edition, at, happened, when }: ImportChange): void {
  const raised = happened === "flagged" ? 1 : 0;
  const open = happened === "flag_cleared" ? -1 : raised;
  runIn(
    tx,
    sql`INSERT INTO ${EDITION} (edition, imported, number, flags, raised, flagged) VALUES (${edition}, ${at.imported}, ${at.edition}, ${raised}, ${raised}, ${raised === 1 ? when : null}) ON CONFLICT (edition) DO UPDATE SET flags = max(flags + ${open}, 0), raised = raised + ${raised}, flagged = coalesce(excluded.flagged, flagged)`,
  );
}
/** The flags on an imported edition, for the consumer, which import lets read none: how many are open, how many ever
 *  were, and when the last was raised. No call is told of them. */
export function flagsOn(state: State, edition: string) {
  const [row] = state.rows(sql`SELECT flags, raised, flagged FROM ${EDITION} WHERE edition = ${edition}`);
  const last = (row?.flagged ?? null) as Instant | null;
  return { open: Number(row?.flags ?? 0), raised: Number(row?.raised ?? 0), last };
}
/** The case and number of an imported edition a leg names, `null` where import has told of nothing done to it. */
export function editionNamed(state: State, edition: string): ImportChange["at"] | null {
  const [row] = state.rows(sql`SELECT imported, number FROM ${EDITION} WHERE edition = ${edition}`);
  if (row !== undefined) return { imported: row.imported, edition: Number(row.number) } as ImportChange["at"];
  const told = since<ImportChange>(state, "imports", (after) => importChangesAfter(state.given.importing, after, PAGE));
  return told.find((one) => one.edition === edition)?.at ?? null;
}
