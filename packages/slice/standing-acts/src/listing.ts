// Acts listed: in the order of their next turn, those due first, then by when they are next due, and last those with no
// turn to come; or newest first. The page is filled with what the call may see, and its position tells nothing of what
// it passed over.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type {
  ActsAsked,
  OperationsPage,
  PositionMalformed,
  ProjectUnknown,
  StandingAct,
  StandingActs,
} from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { pauseNow } from "./pausing.ts";
import { type Held, projectsSeen, readable, seesAct, seesHeldProject } from "./sight.ts";
import { ActsState } from "./state.ts";
import { ACT } from "./tables.ts";
import { pageOf, writtenOrNull } from "./values.ts";

/** A due time past every one there is, for an act with no turn to come. */
const NEVER = Number.MAX_SAFE_INTEGER;
const BATCH = 100;

/** A place in a list: by the turn and then the order made; newest first, by the order made backwards alone. */
type Place = { readonly turn: number; readonly seq: number };
const START: Place = { turn: -NEVER, seq: 0 };

const placeOf = (state: ActsState, { order }: ActsAsked, { turn, seq }: Place): string =>
  order === "turn" ? `${turn}.${state.shown(seq)}` : state.shown(seq);

function placeIn(state: ActsState, { order, after }: ActsAsked): Place | null {
  if (after === null) return START;
  const [, due, shown] = /^(?:(\d{1,16})\.)?(\d{1,16})$/.exec(after) ?? [];
  if (shown === undefined || (due === undefined) === (order === "turn")) return null;
  const seq = state.orderOf(shown);
  return seq === null ? null : { turn: due === undefined ? -seq : Number(due), seq };
}

type Placed = { readonly held: Held; readonly place: Place };

/** The acts asked for that the call may see, in order, from after a place. */
function* actsFrom(state: ActsState, ctx: CallContext, asked: ActsAsked, from: Place): Generator<Placed> {
  const { all, list } = projectsSeen(ctx);
  const { project, order } = asked;
  const kinds = state.supplied(asked.kinds);
  const among = writtenOrNull(asked.among);
  const [now, byTurn] = [state.now(), order === "turn" ? 1 : 0];
  let { turn, seq } = from;
  for (;;) {
    const rows: readonly Row[] = state.rows(
      sql`SELECT * FROM (SELECT *, CASE WHEN ${byTurn} = 0 THEN -seq WHEN due IS NULL OR (ended_ms IS NOT NULL AND ended_ms <= ${now}) THEN ${NEVER} ELSE due END AS turn FROM ${ACT} WHERE kind IN (SELECT value FROM json_each(${kinds})) AND state <> 'expunged' AND (${among} IS NULL OR act IN (SELECT value FROM json_each(${among ?? "[]"}))) AND (${project} IS NULL OR project = ${project}) AND (project IS NULL OR ${all} = 1 OR project IN (SELECT value FROM json_each(${list})))) WHERE turn > ${turn} OR (turn = ${turn} AND seq > ${seq}) ORDER BY turn, seq LIMIT ${BATCH}`,
    );
    for (const row of rows) {
      const held = readable(state, row);
      if (held !== null && seesAct(state, ctx, held))
        yield { held, place: { turn: Number(row.turn), seq: Number(row.seq) } };
    }
    const last = rows.at(-1);
    if (last === undefined || rows.length < BATCH) return;
    [turn, seq] = [Number(last.turn), Number(last.seq)];
  }
}

// canon:m3nb22 — A count is a disclosure
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function actsInOrder<T>(
  acts: StandingActs,
  ctx: CallContext,
  asked: ActsAsked,
  tell: (act: StandingAct) => T | null,
): Outcome<OperationsPage<T>, ProjectUnknown | PositionMalformed> {
  const state = ActsState.of(acts);
  if (asked.project !== null && !seesHeldProject(state, ctx, asked.project)) return refuse("project_unknown");
  const from = placeIn(state, asked);
  if (from === null) return refuse("position_malformed");
  const page = pageOf(
    actsFrom(state, ctx, asked, from),
    asked.limit,
    ({ held }) => tell(held.act),
    ({ place }) => placeOf(state, asked, place),
  );
  return accept({ ...page, paused: pauseNow(state) });
}
