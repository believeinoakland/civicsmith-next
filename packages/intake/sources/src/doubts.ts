// A consent in doubt: which of the consents recorded here a withdrawal that came to light with a part of a team's copy
// reaches, and what a member says of each.
import type { ConsentTo, SourceId } from "@civicsmith/intake-inbox";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { ConsentDoubt, ConsentEntry, ConsentId, NotInDoubt } from "../contract.ts";
import { changing } from "./disclose.ts";
import { ends } from "./history.ts";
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
 *  giver of what an opened part says this source gave, until a member states that giver again. */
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
    sql`SELECT arrival, opened FROM ${GIVER} WHERE source = ${source} AND opened IS NOT NULL`,
  )) {
    const here = statedHere(String(arrival));
    if (here !== null && msOf(String(here.at)) <= msOf(String(opened))) add(here);
  }
  return others;
}

/** The consents recorded here, before a withdrawal came to light, that it reaches. */
function reached(state: SourcesState, withdrawal: Row): readonly Row[] {
  const taken = json<Of>(withdrawal.given_of);
  const recordedHere = (source: string): readonly (readonly [Row, ConsentTo])[] =>
    state
      .rows(sql`SELECT * FROM ${CONSENT} WHERE source = ${source} AND gives = 'consent' AND opened IS NULL`)
      .filter(({ recorded }) => msOf(String(recorded)) <= msOf(String(withdrawal.opened)))
      .map((row) => [row, json<ConsentTo>(row.given_of)]);
  const own = recordedHere(String(withdrawal.source)).filter(([, of]) => taken === "everything" || ends(taken, of));
  const others =
    taken === "everything" || isOfNaming(state, taken)
      ? [...alsoReached(state, String(withdrawal.source))]
          .flatMap(recordedHere)
          .filter(([, of]) => isOfNaming(state, of))
      : [];
  return [...own, ...others].map(([row]) => row);
}

/** Puts in doubt each consent recorded here that a withdrawal which came to light reaches, and tells of what its source
 *  gave. A doubt there is already, or was, stays as it is, so it may be judged again whenever more comes to light. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
// canon:f5684r — A consent covers one entry for one audience
export function judgeDoubts(state: SourcesState, tx: Transaction): void {
  const since = state.instant();
  for (const withdrawal of state.rows(
    sql`SELECT * FROM ${CONSENT} WHERE gives = 'withdrawal' AND opened IS NOT NULL ORDER BY write_order`,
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
