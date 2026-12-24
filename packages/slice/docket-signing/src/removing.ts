// Expunging the reasons held here.
import type { InformationId } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import {
  askHold,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  type OneBundle,
  type Row,
  type TableDeclaration,
  type WholeStore,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { reasonOf } from "./letting-in.ts";
import { actRefused, addTo, type Gone, type Run, type State, saw, underHoldIn } from "./state.ts";
import { LET_IN_REASON, VISIBLE_REASON, WHY_GONE } from "./tables.ts";
import { addressLeft, takeAddressLeft } from "./underway.ts";
import { accept, refuse } from "./values.ts";

/** One reason held: its row, and the document it is about, `null` where that isn't known. */
type Going = {
  readonly what: Gone;
  readonly table: TableDeclaration;
  readonly key: Row;
  readonly document: Id<string> | null;
};
/** What is held at a place that the call may see; `null` for nothing. */
function goingAt(state: State, ctx: CallContext, place: C.ReasonPlace): Going | null {
  if (place.at === "address_left_visible") {
    const placing = place.placing as C.PlacingId;
    const document: InformationId | null = addressLeft(state, placing)?.document ?? null;
    if (document === null || !saw(state, ctx, document)) return null;
    return { what: { placing }, table: VISIBLE_REASON, key: { placing }, document };
  }
  const { case: case_id, entry, cause } = place;
  const held = reasonOf(state, case_id, entry, cause);
  if (held === null || (held.document !== null && !saw(state, ctx, held.document))) return null;
  const what = { letIn: { case: case_id, entry }, cause } as Gone;
  return { what, table: LET_IN_REASON, key: { case_id, entry, cause }, document: held.document };
}
/** What the hold is asked of: the one document that all the rows go with, or else the whole store. */
function overOf(going: readonly Going[]): OneBundle | WholeStore {
  const [document, ...others] = new Set(going.map((one) => one.document));
  return others.length > 0 || document === null || document === undefined
    ? { form: "whole" }
    : { form: "bundle", bundle: document };
}

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const expungeReasonsRun: Run<typeof C.expungeReasons> = async (state, ctx, asked) => {
  const ground = asked.ground as ExpungeGround;
  const places = new Map(asked.places.map((place) => [JSON.stringify(Object.entries(place).sort()), place]));
  const judged = () => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const going = [...places.values()].flatMap((place) => goingAt(state, ctx, place) ?? []);
    if (going.length < places.size) return refuse("nothing_there");
    if (ground.ground === "lawful_demand" && !state.given.demandKinds().includes(ground.demandKind))
      return refuse("demand_kind_unlisted");
    const reason = state.words(asked.reason, "reason");
    return reason === null ? refuse("text_malformed") : accept({ going, reason });
  };
  const remove = (hold: HoldAnswer, going: readonly Going[], reason: string) =>
    state.transact(ctx, (tx) => {
      const at = state.instant();
      for (const { what, table, key } of going) {
        if ("placing" in what) takeAddressLeft(state, tx, what.placing);
        const left = expunge(tx, table, key, ground, ctx.caller, hold);
        if (!left.ok) {
          const { code } = left;
          if (code === "hold_in_place" || code === "hold_unknown" || code === "ground_incomplete") return refuse(code);
          throw new TypeError(`docket signing: an expunging was refused (${code})`);
        }
        addTo(tx, WHY_GONE, { what: JSON.stringify(what), words: reason, by_actor: ctx.caller, at });
        underHoldIn(state, tx, what, ground.ground, ctx.caller, hold);
      }
      return accept({ at });
    });

  for (;;) {
    const first = judged();
    if (!first.ok) return first;
    const over = overOf(first.value.going);
    const done = await askHold(state.given.store, over, (hold) => {
      const now = judged();
      if (!now.ok) return now;
      // An answer about one document covers no row that has come to go with another meanwhile: it is asked again.
      if (JSON.stringify(overOf(now.value.going)) !== JSON.stringify(over)) return null;
      return remove(hold, now.value.going, now.value.reason);
    });
    if (done === null) continue;
    // What was put of a stopped placing's file is dropped by its consumer.
    if (done.ok) await arm(state.given.scheduler);
    return done;
  }
};
