// Removing for good what a member wrote. What goes is named by the act that wrote it; it goes record by record, each in
// one commit, and with the words of a success go the earlier versions of its document, which hold them too.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import { expungeHistory, type MechanicalOperation } from "@civicsmith/kernel-record";
import {
  type Actor,
  askHoldOf,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import { DETERMINATIONS_PAGE_MAX, DETERMINATIONS_TEXT_MAX } from "@civicsmith/slice-determinations";
import type * as C from "../contract.ts";
import { earlierVersions, renewBundle } from "./bundles.ts";
import { actRefused, mayAct, readsProject } from "./eyes.ts";
import { carriedHeld } from "./outcomes.ts";
import { idOf, placeAfter, runIn, type State, tell } from "./state.ts";
import { documentHeld, type Held, successHeld } from "./successes.ts";
import { EXPUNGING, SUCCESS, UNDER_HOLD, WORDS } from "./tables.ts";
import { accept, fieldRefused, limitOf, lineOf, refuse } from "./values.ts";

/** Words to go: the acts that wrote them, the project they are of, and what their rows go with, by which the hold is
 *  asked: the success, or for an outcome carried its project. */
type Going = {
  readonly over: string;
  readonly project: string;
  readonly acts: readonly string[];
  readonly success: Held | null;
};

/** Which record an act wrote in, or `null` where it wrote none that the call may see. */
function wroteIn(state: State, ctx: CallContext, act: string): Omit<Going, "acts"> | null {
  const [row] = state.rows(sql`SELECT success FROM ${SUCCESS} WHERE act = ${act}`);
  const success = row === undefined ? null : successHeld(state, row.success);
  const one = success ?? carriedHeld(state, act);
  if (one === null || readsProject(state, ctx, one.project) === null) return null;
  return { over: success?.success ?? one.project, project: one.project, success };
}

/** Judges what is asked, and gathers it by the record it goes from. */
function goingJudged(state: State, ctx: CallContext, acts: readonly string[]) {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refused;
  const going = new Map<string, Going>();
  const none: string[] = [];
  for (const act of new Set(acts)) {
    const one = wroteIn(state, ctx, act);
    if (one === null) none.push(act);
    else going.set(one.over, { ...one, acts: [...(going.get(one.over)?.acts ?? []), act] });
  }
  if (none.length > 0) return refuse("nothing_there", { items: none.map(idOf) });
  for (const { project } of going.values()) {
    const not = mayAct(state, ctx, project);
    if (not !== null) return not;
  }
  return accept([...going.values()]);
}

/** Why a ground can't be taken, whatever it is for. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function groundRefused(state: State, ground: ExpungeGround) {
  if (ground.ground === "court_order" && ground.order.trim() === "") return refuse("ground_incomplete");
  if (ground.ground !== "lawful_demand") return null;
  if (ground.demand.trim() === "" || ground.demandKind.trim() === "") return refuse("ground_incomplete");
  return state.given.demandKinds().includes(ground.demandKind) ? null : refuse("demand_kind_unlisted");
}

/** Whether a hold stops the ground: it does the confidential one alone, also where none can be told. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
const heldBack = ({ ground }: ExpungeGround, hold: HoldAnswer, over: string) =>
  ground !== "confidential" || hold.stands === false
    ? null
    : // What the hold was asked over: a member's answer whether it bears on a dispute goes by that.
      hold.stands === null
      ? refuse("hold_unknown", { items: [idOf(over)] })
      : refuse("hold_in_place");

type Why = { readonly act: string; readonly ground: ExpungeGround; readonly reason: string };
/** Takes the words of one record out, wherever they stand, and keeps that they went and why. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function takeOut(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  { over, project, acts, success }: Going,
  { act: by, ground, reason }: Why,
  hold: HoldAnswer,
  operation: MechanicalOperation,
) {
  const gone: string[] = [];
  for (const act of acts) {
    const left = expunge(tx, WORDS, { act, bundle: over }, ground, ctx.caller, hold);
    if (left.ok) gone.push(act);
    else if (left.code === "ground_incomplete" || left.code === "hold_in_place" || left.code === "hold_unknown")
      return refuse(left.code);
    else if (left.code !== "nothing_to_expunge")
      throw new TypeError(`success-records: an expunging was refused (${left.code})`);
  }
  if (gone.length === 0) return accept(true);
  if (success !== null) {
    renewBundle(state, tx, success.success, documentHeld(state, success).text, operation);
    const versions = earlierVersions(state, success.success);
    const history = expungeHistory(state.given.record, tx, ctx, { bundle: success.success, versions, ground, hold });
    if (!history.ok) throw new TypeError(`success-records: a success's history was not expunged (${history.code})`);
  }
  const at = state.instant();
  const stood = hold.stands === false ? "none" : hold.stands === null ? "unknown" : "in_place";
  runIn(
    tx,
    sql`INSERT INTO ${EXPUNGING} (act, over, project, acts, ground, reason, hold, by_actor, at) VALUES (${by}, ${over}, ${project}, ${JSON.stringify(gone)}, ${JSON.stringify(ground)}, ${reason}, ${stood}, ${ctx.caller}, ${at})`,
  );
  if (stood !== "none") {
    const [last] = runIn(tx, sql`SELECT max(position) AS position FROM ${UNDER_HOLD}`);
    runIn(
      tx,
      sql`INSERT INTO ${UNDER_HOLD} (position, act, over) VALUES (${placeAfter(state, last?.position)}, ${by}, ${over})`,
    );
  }
  if (success !== null) tell(state, tx, "success_expunged", { project, what: success.success, case: null });
  else
    for (const act of gone)
      tell(state, tx, "carried_expunged", { project, what: act, case: carriedHeld(state, act)?.case ?? null });
  return accept(true);
}

export async function expungeRun(
  state: State,
  ctx: CallContext,
  asked: { readonly acts: readonly string[]; readonly ground: ExpungeGround; readonly reason: string },
  operation: MechanicalOperation,
) {
  const { ground } = asked;
  const going = goingJudged(state, ctx, asked.acts);
  if (!going.ok) return going;
  const reason = lineOf(asked.reason, DETERMINATIONS_TEXT_MAX.statement);
  // Nothing could cut this reason later, so an address may not stand in it alone.
  if (reason === null || beginsWithAddress(reason)) return fieldRefused("text_malformed", "reason");
  const refused = groundRefused(state, ground);
  if (refused !== null) return refused;
  const { store } = state.given;
  const asking = (over: string) => ({ over: { form: "bundle", bundle: idOf(over) }, ground: ground.ground }) as const;
  for (const { over } of going.value) {
    const back = await askHoldOf(store, asking(over), (hold) => heldBack(ground, hold, over));
    if (back !== null) return back;
  }
  const why = { act: state.drawn(), ground, reason };
  for (const { over } of going.value) {
    const removed = await askHoldOf(store, asking(over), (hold) =>
      state.transact(ctx, (tx) => {
        const again = goingJudged(state, ctx, asked.acts);
        if (!again.ok) return again;
        const one = again.value.find((each) => each.over === over);
        return one === undefined ? accept(true) : takeOut(state, tx, ctx, one, why, hold, operation);
      }),
    );
    if (!removed.ok) return removed;
  }
  return accept({ expunged: true as const });
}

/** What went on under a hold, in the order it did, for the package that keeps the holds. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function expungedUnderHold(state: State, after: number | null, limit: number) {
  const expunged = state
    .rows(
      sql`SELECT u.position, e.* FROM ${UNDER_HOLD} u JOIN ${EXPUNGING} e ON e.act = u.act AND e.over = u.over WHERE u.position > ${after ?? 0} ORDER BY u.position LIMIT ${limitOf(limit, DETERMINATIONS_PAGE_MAX)}`,
    )
    .map((row) => ({
      position: Number(row.position) as C.SuccessPosition,
      project: idOf(row.project),
      over: idOf(row.over),
      ground: (JSON.parse(String(row.ground)) as ExpungeGround).ground,
      by: String(row.by_actor) as Actor,
      at: String(row.at) as Instant,
      hold: String(row.hold) as "in_place" | "unknown",
    }));
  return { expunged, next: expunged.at(-1)?.position ?? (after as C.SuccessPosition | null) };
}
