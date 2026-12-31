// What a sweep supplies to `slice/standing-acts`, by which it is judged, takes its turns and is told; and the words of a
// proposal, which an expunging may name beside an act's own.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Actor,
  type ExpungeGround,
  expunge,
  type GroundIncomplete,
  type HoldAnswer,
  type HoldInPlace,
  type HoldUnknown,
  type Row,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import {
  type ActId,
  type ActKindSpec,
  INTERVAL_HOURS,
  registerActKind,
  registerWords,
  type SlotFilled,
  stopAct,
  type WordsHeld,
} from "@civicsmith/slice-standing-acts";
import type { SweepFields } from "../contract.ts";
import { backlogOf } from "./backlog.ts";
import { sweepRuns } from "./declare.ts";
import { sweepFaults } from "./fields.ts";
import { isSilent, isWordTold, putBack, readsAllOf, runsAlone, toldOf, withoutRuns } from "./free-words.ts";
import { accept } from "./outcome.ts";
import { proposalSeen } from "./proposing.ts";
import { fieldsOf } from "./sight.ts";
import type { SweepsState } from "./state.ts";
import { PROPOSAL } from "./tables.ts";
import { textOrNull } from "./values.ts";

/** How often it runs. */
// canon:3sh80y — The cadence vocabulary is closed, and an unknown value in a degraded record is treated as monthly
const hoursOf = ({ cadence }: SweepFields): number =>
  INTERVAL_HOURS[Object.hasOwn(INTERVAL_HOURS, cadence) ? cadence : "monthly"];

const sweepKind = (state: SweepsState): ActKindSpec => ({
  kind: "sweep",
  words: ["title"],
  offers: [sweepRuns, stopAct],
  faults: sweepFaults,
  // It passes a closed one over.
  addresses: () => [],
  // Nothing that is fetched rests on what a member calls it.
  fetched: (fields) => {
    const { title: _title, ...fetched } = fields as Readonly<Record<string, JsonValue>>;
    return fetched;
  },
  over: () => null,
  pace: (act) => ({ turns: "every", hours: hoursOf(fieldsOf(act)), ends: null }),
  withProject: () => true,
  // canon:4r17eb — A sweep at or over its backlog ceiling is held, and an unreadable backlog counts as over it
  holds: (act) => {
    const waiting = backlogOf(state, act.act);
    if (waiting === null) return "backlog_unread";
    return waiting >= fieldsOf<SweepFields>(act).budget.backlog ? "backlog_full" : null;
  },
  // A run under way is cut by the version it was begun with.
  moved: () => {},
  // It keeps no reason: that of its stop is its act's own.
  forget: () => null,
  arm: () => state.armOwn(),
});

/** Removes a proposal, leaving a tombstone and what stays of it, or refuses. */
function removeProposal(
  tx: Transaction,
  { id, stays }: { readonly id: string; readonly stays: Row | null },
  ground: ExpungeGround,
  by: Actor,
  hold: HoldAnswer,
): GroundIncomplete | HoldInPlace | HoldUnknown | null {
  const done = expunge(tx, PROPOSAL, { id }, ground, by, hold);
  if (done.ok) {
    if (stays !== null) putBack(tx, stays);
    return null;
  }
  const { code } = done;
  if (code === "ground_incomplete" || code === "hold_in_place" || code === "hold_unknown") return code;
  throw new TypeError(`sweeps: an expunging was refused (${code})`);
}

/** A proposal's words, which are all of it, for a call that is told any of them (`isTold`) or not. An AI's own are covered by
 *  any hold in the team. Of a call that may not be told all of those it is what it is told that goes, and then the rest by
 *  itself, that it was proposed and decided staying each time: so the call finds the same whether a hold keeps them. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function proposalHeld(state: SweepsState, ctx: CallContext, row: Row, isTold: boolean): WordsHeld {
  const id = String(row.id);
  const held = (stays: Row | null): WordsHeld => ({
    project: textOrNull(row.project),
    act: textOrNull<ActId>(row.act),
    take: (open, ground, by, hold) => removeProposal(state.join(open), { id, stays }, ground, by, hold),
  });
  const left = withoutRuns(row);
  if (left === row) return held(null);
  if (readsAllOf(state, ctx, row)) return { ...held(null), rests: true };
  if (!isTold) return { ...held(left), rests: true };
  const beneath = (): WordsHeld | null => {
    const [now] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${id}`);
    return now === undefined || withoutRuns(now) === now ? null : proposalHeld(state, ctx, now, false);
  };
  return { ...held(runsAlone(row, ctx.caller)), left: beneath };
}

/** Registers the kind, and the words of a proposal, or refuses. */
export function registerKind(state: SweepsState): Outcome<true, SlotFilled> {
  const hold = registerActKind(state.given.acts, sweepKind(state));
  if (!hold.ok) return hold;
  state.held = hold.value;
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  const proposals = registerWords(hold.value, {
    of: "proposal",
    find: (ctx, { proposal }) => {
      const seen = proposalSeen(state, ctx, proposal);
      // Nobody removes by itself what they are told no word of.
      return seen === null || !isWordTold(seen.told) ? null : proposalHeld(state, ctx, seen.row, true);
    },
    under: (ctx, act) =>
      state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE act = ${act} ORDER BY seq`).flatMap((row) => {
        // One of an AI's that says nothing any more has nothing to be taken.
        if (isSilent(row)) return [];
        const told = toldOf(row, proposalSeen(state, ctx, String(row.id))?.told ?? null);
        return [{ ...proposalHeld(state, ctx, row, told !== "to_others"), told }];
      }),
  });
  return proposals.ok ? accept(true) : proposals;
}
