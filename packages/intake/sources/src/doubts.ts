// A consent in doubt: which of the consents recorded here a withdrawal that came to light with a part of a team's copy
// reaches, and what a member says of each.
import type { ConsentTo, SourceId } from "@civicsmith/intake-inbox";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { ConsentDoubt, ConsentEntry, ConsentId, NotInDoubt } from "../contract.ts";
import { changing } from "./disclose.ts";
import { Consents, ends } from "./history.ts";
import { accept, refuse } from "./outcome.ts";
import { runIn, type SourcesState } from "./state.ts";
import { CONSENT, DOUBT, GIVER } from "./tables.ts";
import { json, msOf, textOrNull } from "./values.ts";
import { entryRow, givenOf, senderHeld, type View } from "./view.ts";

type Of = ConsentEntry["of"];

/** Whether something consented to, or taken back, is that a name or the pseudonym be shown. A name of which nothing is
 *  known here, its entry being in a part still closed, may be one, and is taken for one. */
function isOfNaming(state: SourcesState, of: ConsentTo): boolean {
  if (!("detail" in of)) return false;
  if (of.detail === "pseudonym") return true;
  const entry = entryRow(state, of.detail.entry);
  return entry === null || entry.kind === "name";
}

/** Who else a withdrawal of a source reaches: whoever presented the same secret, and whoever was stated here as the
 *  giver of what an opened part says this source gave, until a member states that giver again. Of what came with parts,
 *  the statement made last alone says who gave it there. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
function alsoReached(state: SourcesState, source: string): ReadonlySet<string> {
  const others = new Set<string>(senderHeld(state, source)?.same);
  const statedHere = (arrival: string): Row | null =>
    state.row(
      sql`SELECT source, at FROM ${GIVER} WHERE arrival = ${arrival} AND opened IS NULL ORDER BY at DESC, seq DESC LIMIT 1`,
    );
  const add = (here: Row | null): void => {
    if (here !== null && here.source !== null && here.source !== source) others.add(String(here.source));
  };
  // A knock's giver can't be stated again, so whatever was stated of one was stated before its item was put back.
  for (const { item } of givenOf(state, source))
    if (item?.source === source && item.filed !== null) add(statedHere(item.filed.arrival));
  for (const { arrival, opened } of state.rows(
    sql`SELECT g.arrival, g.opened FROM ${GIVER} g WHERE g.source = ${source} AND g.opened IS NOT NULL AND NOT EXISTS (SELECT 1 FROM ${GIVER} l WHERE l.arrival = g.arrival AND l.opened IS NOT NULL AND (l.at > g.at OR (l.at = g.at AND l.seq > g.seq)))`,
  )) {
    const here = statedHere(String(arrival));
    if (here !== null && msOf(String(here.at)) <= msOf(String(opened))) add(here);
  }
  return others;
}

/** Whether a withdrawal came to light only after a consent was recorded: with a part opened here since; or, for a
 *  consent from a later copy's part that opened something there, with one of a copy before the Civicsmith it was
 *  recorded in, where no part says that the withdrawal was known. One sent again here, once its part was opened, ends
 *  its own source's consents by its day. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
function isNews(state: SourcesState, withdrawal: Row, consent: Row): boolean {
  const { opened, given, judged, first } = withdrawal;
  if (opened === null) return false;
  if (withdrawal.source === consent.source && msOf(String(given)) > msOf(String(opened))) return false;
  if (consent.opened === null) return msOf(String(consent.recorded)) <= msOf(String(opened));
  return consent.stood !== "[]" && state.heldBy(consent.recorded) > state.heldBy(judged ?? first);
}

/** The consents recorded before a withdrawal came to light that it reaches, but for those another has ended. */
function reached(state: SourcesState, withdrawal: Row): readonly Row[] {
  const taken = json<Of>(withdrawal.given_of);
  const recordedBefore = (source: string): readonly (readonly [Row, ConsentTo])[] => {
    const all = new Consents(state, source);
    return all.rows
      .filter((row) => row.gives === "consent" && isNews(state, withdrawal, row))
      .filter((row) => !all.isEnded(row, (other) => isNews(state, other, row)))
      .map((row) => [row, json<ConsentTo>(row.given_of)]);
  };
  const own = recordedBefore(String(withdrawal.source)).filter(([, of]) => taken === "everything" || ends(taken, of));
  const others =
    taken === "everything" || isOfNaming(state, taken)
      ? [...alsoReached(state, String(withdrawal.source))]
          .flatMap(recordedBefore)
          .filter(([, of]) => isOfNaming(state, of))
      : [];
  return [...own, ...others].map(([row]) => row);
}

/** Takes back each doubt that asks nothing any more and that nobody has settled: where another withdrawal has ended the
 *  consent; and, of one raised here, where a later copy's part says that the withdrawal was known where the consent was
 *  recorded. `here` is this Civicsmith among those that have held the record (`heldBy`). */
function dropDoubts(state: SourcesState, tx: Transaction, here: number): void {
  for (const row of state.rows(
    sql`SELECT c.*, d.withdrawal, d.since FROM ${DOUBT} d JOIN ${CONSENT} c ON c.consent = d.consent WHERE d.holds IS NULL`,
  )) {
    const withdrawal = state.row(sql`SELECT * FROM ${CONSENT} WHERE consent = ${row.withdrawal ?? null}`);
    const wasKnown = withdrawal !== null && state.heldBy(row.since) >= here && !isNews(state, withdrawal, row);
    const isOver = new Consents(state, String(row.source)).isEnded(row, (other) => isNews(state, other, row));
    if (!wasKnown && !isOver) continue;
    changing(state, tx, String(row.source), () =>
      runIn(
        tx,
        sql`DELETE FROM ${DOUBT} WHERE consent = ${row.consent ?? null} AND withdrawal = ${row.withdrawal ?? null}`,
      ),
    );
  }
}

/** Puts in doubt each consent that a withdrawal which came to light reaches, and tells of what its source gave. A doubt
 *  there is already, or was, stays as it is, so it may be judged again whenever more comes to light or is recorded. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
// canon:f5684r — A consent covers one entry for one audience
export function judgeDoubts(state: SourcesState, tx: Transaction): void {
  const since = state.instant();
  dropDoubts(state, tx, state.heldBy(since));
  for (const withdrawal of state.rows(
    sql`SELECT * FROM ${CONSENT} WHERE gives = 'withdrawal' AND opened IS NOT NULL ORDER BY seq`,
  )) {
    const given = state.given.localDay(String(withdrawal.given) as typeof since);
    for (const { consent, source } of reached(state, withdrawal)) {
      const known = sql`SELECT 1 FROM ${DOUBT} WHERE consent = ${consent ?? null} AND withdrawal = ${withdrawal.consent ?? null}`;
      if (runIn(tx, known).length > 0) continue;
      changing(state, tx, String(source), () =>
        runIn(
          tx,
          sql`INSERT INTO ${DOUBT} (consent, withdrawal, given, since) VALUES (${consent ?? null}, ${withdrawal.consent ?? null}, ${given}, ${since})`,
        ),
      );
    }
  }
}

const doubtsOf = (state: SourcesState, consent: string): readonly Row[] =>
  state.rows(sql`SELECT * FROM ${DOUBT} WHERE consent = ${consent} ORDER BY since, withdrawal`);

/** The doubts of a consent as a call is told them: of each withdrawal whose it is only where the call may see that. */
export const doubtsTold = (
  view: View,
  consent: string,
  isSeen: (withdrawal: Row) => boolean,
): readonly ConsentDoubt[] =>
  doubtsOf(view.state, consent).map((row) => {
    const { state } = view;
    const withdrawal = state.row(sql`SELECT * FROM ${CONSENT} WHERE consent = ${row.withdrawal ?? null}`);
    return {
      withdrawal: String(row.withdrawal) as ConsentId,
      given: String(row.given),
      source: withdrawal !== null && isSeen(withdrawal) ? textOrNull<SourceId>(withdrawal.source) : null,
      since: String(row.since) as ConsentDoubt["since"],
      settled:
        row.holds === null
          ? null
          : ({ holds: row.holds, by: row.by_member, at: row.at, reason: row.reason } as ConsentDoubt["settled"]),
    };
  });

/** Records which of the two holds, once. */
export function settle(
  state: SourcesState,
  ctx: CallContext,
  row: Row,
  withdrawal: string,
  { holds, reason }: { readonly holds: "consent" | "withdrawal"; readonly reason: string },
): Outcome<true, NotInDoubt> {
  return state.commit(ctx.caller, (tx) => {
    const settled = changing(state, tx, String(row.source), () =>
      runIn(
        tx,
        sql`UPDATE ${DOUBT} SET holds = ${holds}, by_member = ${ctx.caller}, at = ${state.instant()}, reason = ${reason} WHERE consent = ${row.consent ?? null} AND withdrawal = ${withdrawal} AND holds IS NULL RETURNING consent`,
      ),
    );
    return settled.length > 0 ? accept(true as const) : refuse("not_in_doubt");
  });
}

/** Each consent in doubt, with the instant since when, the first first. */
export const inDoubt = (state: SourcesState): readonly { readonly consent: Row; readonly since: string }[] =>
  state
    .rows(
      sql`SELECT c.*, min(d.since) AS doubted FROM ${DOUBT} d JOIN ${CONSENT} c ON c.consent = d.consent WHERE d.holds IS NULL GROUP BY c.consent ORDER BY doubted, c.consent`,
    )
    .map(({ doubted, ...consent }) => ({ consent, since: String(doubted) }));
