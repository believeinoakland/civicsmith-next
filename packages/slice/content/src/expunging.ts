// Removing a member's own account, with what the packages of this scope keep by its id; and the feeds that tell of
// accounts taken back and removed.
import type { WordsMalformed } from "@civicsmith/intake-capture";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { deleteBundle, expungeHistory, readBundle } from "@civicsmith/kernel-record";
import {
  type Actor,
  askHoldOf,
  type ExpungeGround,
  type GroundIncomplete,
  type HoldAnswer,
  type HoldInPlace,
  type HoldUnknown,
  type PackageName,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type {
  Contents,
  DemandKindUnlisted,
  ExpungedPosition,
  ObservationChanged,
  ObservationExpunged,
  ObservationForgetter,
  ObservationForgetterRegistered,
  ObservationForgetterUnexpected,
  ObservationId,
  ObservationPosition,
  ObservationUnknown,
} from "../contract.ts";
import { forgetRows } from "./forget.ts";
import { accept, refuse } from "./outcome.ts";
import { add, ContentState, nextPosition } from "./state.ts";
import { EXPUNGED, OBSERVED_WITHDRAWN } from "./tables.ts";
import { FEED_MOST, isRecordReason, json, limitOf, textOrNull, written } from "./values.ts";

// ---- the packages that keep the ids of observations ----

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function registerObservationForgetter(
  contents: Contents,
  owner: PackageName,
  forget: ObservationForgetter,
): Outcome<true, ObservationForgetterRegistered | ObservationForgetterUnexpected> {
  const { given, forgetters } = ContentState.of(contents);
  if (given.forgetters?.includes(owner) !== true) return refuse("observation_forgetter_unexpected");
  if (forgetters.has(owner)) return refuse("observation_forgetter_registered");
  forgetters.set(owner, forget);
  return accept(true);
}

/** What each package that must forget an expunged observation does, in the order they are named; a throw while one of
 *  them has not said. */
function everyForgetter({ given, forgetters }: ContentState): readonly ObservationForgetter[] {
  return (given.forgetters ?? []).map((owner) => {
    const forget = forgetters.get(owner);
    if (forget === undefined) throw new TypeError(`content: ${owner} does not forget an observation that is expunged`);
    return forget;
  });
}

// ---- expunging ----

/** What is wrong with the ground by itself: it doesn't name the order or the demand it rests on, or no active profile
 *  lists a demand of its kind. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function groundRefused(state: ContentState, ground: ExpungeGround): GroundIncomplete | DemandKindUnlisted | null {
  if (!Object.values(ground).every((value) => value.trim() !== "")) return "ground_incomplete";
  return ground.ground === "lawful_demand" && !state.given.demandKnown(ground.demandKind)
    ? "demand_kind_unlisted"
    : null;
}

type ExpungeRefused =
  ObservationUnknown | GroundIncomplete | DemandKindUnlisted | WordsMalformed | HoldInPlace | HoldUnknown;

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export async function expungeObservation(
  state: ContentState,
  ctx: CallContext,
  asked: { readonly observation: string; readonly ground: ExpungeGround; readonly reason: string },
): Promise<Outcome<ObservationExpunged, ExpungeRefused>> {
  const { observation, ground, reason } = asked;
  const forgetters = everyForgetter(state);
  const refused = groundRefused(state, ground);
  if (refused !== null) return refuse(refused);
  if (!isRecordReason(reason)) return refuse("words_malformed");
  const id = observation as ObservationId;
  const over = { form: "bundle", bundle: id } as const;
  return askHoldOf(state.given.store, { over, ground: ground.ground }, (hold) =>
    state.commit(ctx.caller, (tx) => expungeIn(state, tx, ctx, { id, ground, reason, hold, forgetters })),
  );
}

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:tnxf4b — The removal of cited material is never silent
function expungeIn(
  state: ContentState,
  tx: Transaction,
  ctx: CallContext,
  asked: {
    readonly id: ObservationId;
    readonly ground: ExpungeGround;
    readonly reason: string;
    readonly hold: HoldAnswer;
    readonly forgetters: readonly ObservationForgetter[];
  },
): Outcome<ObservationExpunged, ExpungeRefused> {
  const { id, ground, reason, hold, forgetters } = asked;
  const { record } = state.given;
  if (ground.ground === "confidential" && hold.stands !== false)
    return refuse(hold.stands === true ? "hold_in_place" : "hold_unknown");
  const view = readBundle(record, ctx, id);
  // Another call may have removed it while this one waited for the hold to be asked.
  if (!view.ok) return refuse("observation_unknown");
  const deleted = deleteBundle(record, tx, ctx, { bundle: id, base: view.value.version, reason });
  if (!deleted.ok) throw new TypeError(`content: an observation's deletion was refused (${deleted.code})`);
  const history = expungeHistory(record, tx, ctx, { bundle: id, versions: "every", ground, hold });
  if (!history.ok) {
    if (history.code === "ground_incomplete") return refuse(history.code);
    throw new TypeError(`content: the expunging of an observation's history was refused (${history.code})`);
  }
  const gone = forgetRows(tx, id, ground, ctx.caller, hold);
  if (!gone.ok) return gone;
  for (const forget of forgetters) forget(tx, id, ground, ctx.caller, hold);
  const underHold = hold.stands !== false;
  add(tx, EXPUNGED, {
    observation: id,
    position: nextPosition(state, tx, "observations"),
    ground: written(ground),
    by_member: ctx.caller,
    at: state.instant(),
    hold: underHold ? (hold.stands === true ? "in_place" : "unknown") : null,
  });
  return accept({ expunged: id, ground, underHold });
}

// ---- the feeds ----

export function observationsExpungedUnderHold(contents: Contents, after: ExpungedPosition | null, limit: number) {
  const rows = ContentState.of(contents).rows(
    sql`SELECT * FROM ${EXPUNGED} WHERE position > ${after ?? 0} AND hold IS NOT NULL ORDER BY position LIMIT ${limitOf(limit, FEED_MOST)}`,
  );
  const expunged = rows.map((row) => ({
    position: Number(row.position) as ExpungedPosition,
    observation: String(row.observation) as ObservationId,
    ground: json<ExpungeGround>(row.ground).ground,
    by: String(row.by_member) as Actor,
    at: String(row.at) as Instant,
    hold: String(row.hold) as "in_place" | "unknown",
  }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
}

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:tnxf4b — The removal of cited material is never silent
export function observationsChangedAfter(contents: Contents, after: ObservationPosition | null, limit: number) {
  const from = after ?? 0;
  const rows = ContentState.of(contents).rows(
    sql`SELECT position, document AS observation, at, NULL AS ground, NULL AS by_member FROM ${OBSERVED_WITHDRAWN} WHERE position > ${from} UNION ALL SELECT position, observation, at, ground, by_member FROM ${EXPUNGED} WHERE position > ${from} ORDER BY position LIMIT ${limitOf(limit, FEED_MOST)}`,
  );
  const changes = rows.map((row): ObservationChanged => {
    const told = {
      position: Number(row.position) as ObservationPosition,
      observation: String(row.observation) as ObservationId,
      at: String(row.at) as Instant,
    };
    const ground = textOrNull(row.ground);
    return ground === null
      ? { ...told, did: "withdrawn" }
      : { ...told, did: "expunged", ground: json<ExpungeGround>(ground), by: String(row.by_member) as Actor };
  });
  return { changes, next: changes.at(-1)?.position ?? after };
}
