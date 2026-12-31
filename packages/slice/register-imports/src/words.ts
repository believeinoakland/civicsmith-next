// The older words of a register that a member named, removed for good; and what is told of it to whoever keeps the holds.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { despiteHoldWithWords } from "@civicsmith/kernel-passages";
import { askHold, type ExpungeGround, sql } from "@civicsmith/kernel-store";
import { registerRead } from "@civicsmith/slice-register-list";
import { forgetNamedWords } from "@civicsmith/slice-registers";
import type * as C from "../contract.ts";
import { REGISTER_IMPORTS_PACKAGE } from "./declare.ts";
import { lookAtLeaving } from "./reading.ts";
import { endedIn, hasCome, underWay, workOf } from "./runs.ts";
import { reasonRefused } from "./settled.ts";
import { mayAct, runIn, State } from "./state.ts";
import { PROPOSAL, UNDER_HOLD, WORDS_EXPUNGED, WORK } from "./tables.ts";
import { accept, limitOf, parsed, refuse } from "./values.ts";

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export async function expungeWordsRun(
  state: State,
  ctx: CallContext,
  asked: { readonly of: C.RegisterWordsItem; readonly ground: ExpungeGround; readonly reason: string },
): Promise<
  Outcome<
    { readonly expunged: C.RegisterWordsItem; readonly underHold: boolean },
    | "arguments_malformed"
    | "not_a_session"
    | "capability_missing"
    | "nothing_to_expunge"
    | "demand_kind_unlisted"
    | "ground_incomplete"
    | "reason_malformed"
    | "hold_in_place"
    | "hold_unknown",
    OffendingItems
  >
> {
  const { register } = asked.of;
  const { ground } = asked;
  const refused = () => {
    const may = mayAct(state, ctx, null);
    // A register is of no project, so none can be unknown or not joined here.
    if (!may.ok) return refuse(may.code as "not_a_session" | "capability_missing");
    if (ground.ground === "lawful_demand" && !state.given.demandKnown(ground.demandKind))
      return refuse("demand_kind_unlisted");
    return reasonRefused(asked.reason);
  };
  const first = refused();
  if (first !== null) return first;
  // A register belongs to no project, so any hold in the team covers what was said of it.
  return askHold(state.given.store, { form: "whole" }, (hold) =>
    state.transact(ctx, (tx) => {
      const still = refused();
      if (still !== null) return still;
      const gone = forgetNamedWords(state.given.registers, tx, register, ground, ctx.caller, hold);
      if (!gone.ok) return gone;
      if (!gone.value) return refuse("nothing_to_expunge");
      // What a reading under way keeps of the register is what stands now: where that is another description, the
      // reading ends at its next step.
      const now = registerRead(state.given.list, register);
      if (now.ok) runIn(tx, sql`UPDATE ${WORK} SET read = ${JSON.stringify(now.value)} WHERE register = ${register}`);
      else {
        for (const run of underWay(state, (row) => row.register === register)) {
          const came = hasCome(run, workOf(state, run.run));
          endedIn(state, tx, run, { why: "register_changed" }, (joined) =>
            lookAtLeaving(state, joined, ctx, run, came),
          );
        }
      }
      const act = `RWORDS-${state.drawn(32)}`;
      runIn(
        tx,
        sql`INSERT INTO ${WORDS_EXPUNGED} (act, register, ground, reason, by_actor, at) VALUES (${act}, ${register}, ${JSON.stringify(ground)}, ${asked.reason.trim()}, ${ctx.caller}, ${state.instant()})`,
      );
      const isUnderHold = hold.stands !== false;
      if (isUnderHold)
        runIn(
          tx,
          sql`INSERT INTO ${UNDER_HOLD} (act, hold) VALUES (${act}, ${hold.stands === null ? "unknown" : "in_place"})`,
        );
      return accept({ expunged: { register }, underHold: isUnderHold });
    }),
  );
}

const ACTS_MOST = 200;
export const registerWordsExpungedUnderHold: typeof C.registerWordsExpungedUnderHold = (importing, after, limit) => {
  const expunged = State.of(importing)
    .rows(
      sql`SELECT h.position, h.hold, w.ground, w.by_actor, w.at FROM ${UNDER_HOLD} h JOIN ${WORDS_EXPUNGED} w ON w.act = h.act WHERE h.position > ${after ?? 0} ORDER BY h.position LIMIT ${limitOf(limit, ACTS_MOST)}`,
    )
    .map((row) => ({
      position: Number(row.position),
      ground: parsed<ExpungeGround>(row.ground).ground,
      by: String(row.by_actor),
      at: String(row.at),
      hold: String(row.hold),
    }));
  return { expunged, next: expunged.at(-1)?.position ?? after } as unknown as ReturnType<
    typeof C.registerWordsExpungedUnderHold
  >;
};
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const registerProposalsExpungedUnderHold: typeof C.registerProposalsExpungedUnderHold = (
  importing,
  after,
  limit,
) =>
  despiteHoldWithWords(
    State.of(importing).given.store,
    REGISTER_IMPORTS_PACKAGE.name,
    [],
    [PROPOSAL],
    after,
    limitOf(limit, ACTS_MOST),
  );
