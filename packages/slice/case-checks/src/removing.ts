// Removing for good the reason an owner gave for relying on what nothing confirms. The act leaves that it was done, on
// what ground, by whom and when, and never what went.

import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import { type Actor, askHoldOf, type ExpungeGround, expunge, type HoldAnswer, sql } from "@civicsmith/kernel-store";
import { CASE_PREPARATION_TEXT_MAX } from "@civicsmith/slice-case-evidence";
import { limitedTo } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { FEED_PAGE_MAX } from "./closing.ts";
import { seesMaterial } from "./seen.ts";
import { isSession, nextAct, runIn, State } from "./state.ts";
import { ACKNOWLEDGED, ACKNOWLEDGED_WORDS, EXPUNGED } from "./tables.ts";
import { accept, limitOf, refuse, refuseFor, textOf, textRefused } from "./values.ts";

const REASON_MAX = CASE_PREPARATION_TEXT_MAX.reason;
type Place = { readonly draft: string; readonly document: string };
export type ExpungeArgs = {
  readonly project: string;
  readonly places: readonly Place[];
  readonly ground: ExpungeGround;
  readonly reason: string;
};

/** Whether the act says what it must: a ground that names what it needs, a kind of demand that is listed, and a reason
 *  that nothing need ever cut. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function whyOf({ given }: State, { ground, reason }: ExpungeArgs) {
  const isBlank = (words: string) => words.trim() === "";
  if (ground.ground === "court_order" && isBlank(ground.order)) return refuse("ground_incomplete");
  if (ground.ground === "lawful_demand") {
    if (isBlank(ground.demandKind) || isBlank(ground.demand)) return refuse("ground_incomplete");
    if (!given.demandKinds().includes(ground.demandKind)) return refuse("demand_kind_unlisted");
  }
  const words = textOf(reason, REASON_MAX);
  if (words === null) return textRefused("reason", reason, REASON_MAX);
  if (beginsWithAddress(words)) return refuseFor("text_malformed", { name: "field", code: "reason" });
  return accept({ ground, reason: words });
}
/** The acts whose reasons stand at a place, none where nothing does, or where the caller may not see the document: one
 *  limited since to others. Of a document that is gone the reasons are still an owner's to remove. */
function actsAt(state: State, ctx: CallContext, project: string, { draft, document }: Place): readonly number[] {
  const id = document as Id<string>;
  const isOpen = limitedTo(state.given.time, id).length === 0;
  if (!isOpen && !seesMaterial(state, ctx, id)) return [];
  return state
    .rows(
      project,
      sql`SELECT a.act FROM ${ACKNOWLEDGED} a JOIN ${ACKNOWLEDGED_WORDS} w ON w.project = a.project AND w.act = a.act WHERE a.project = ${project} AND a.draft = ${draft} AND a.kind = 'self_attested' AND a.thing = ${document} ORDER BY a.act`,
    )
    .map(({ act }) => Number(act));
}
const heldAs = ({ stands }: HoldAnswer) => (stands === false ? null : stands === null ? "unknown" : "in_place");

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
export async function expungeRun(state: State, ctx: CallContext, args: ExpungeArgs) {
  const project = args.project as Id<string>;
  const judge = () => {
    if (!isSession(ctx)) return refuse("not_a_session");
    const position = state.given.position(ctx, project);
    if (position !== "owner" && position !== "joined") return refuse("project_unknown");
    if (position !== "owner") return refuse("not_an_owner");
    const why = whyOf(state, args);
    if (!why.ok) return why;
    const found = args.places.map((place) => actsAt(state, ctx, project, place));
    const none = found.findIndex((acts) => acts.length === 0);
    if (none >= 0) return refuseFor("nothing_there", { name: "place", value: none });
    return accept({ ...why.value, acts: [...new Set(found.flat())] });
  };
  const first = judge();
  if (!first.ok) return first;
  // Rows of no bundle are asked of the whole of the project's store.
  const asking = { over: { form: "whole" }, ground: args.ground.ground } as const;
  return askHoldOf(state.store(project), asking, (hold) =>
    state.transact(ctx, project, (tx) => {
      const again = judge();
      if (!again.ok) return again;
      const { ground, reason, acts } = again.value;
      // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
      if (ground.ground === "confidential" && hold.stands !== false)
        return refuse(hold.stands === null ? "hold_unknown" : "hold_in_place");
      for (const act of acts) {
        const left = expunge(tx, ACKNOWLEDGED_WORDS, { project, act }, ground, ctx.caller, hold);
        if (!left.ok) throw new TypeError(`case-checks: an expunging was refused (${left.code})`);
        runIn(tx, sql`UPDATE ${ACKNOWLEDGED} SET gone = 1 WHERE project = ${project} AND act = ${act}`);
        const position = nextAct(state, tx, project);
        runIn(
          tx,
          sql`INSERT INTO ${EXPUNGED} (project, position, act, ground, reason, by_actor, at, hold) VALUES (${project}, ${position}, ${act}, ${ground.ground}, ${reason}, ${ctx.caller}, ${state.instant()}, ${heldAs(hold)})`,
        );
      }
      return accept({ expunged: acts.length });
    }),
  );
}

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const checksExpungedUnderHold: typeof C.checksExpungedUnderHold = (checking, project, after, limit) => {
  const state = State.of(checking);
  const expunged = state
    .rows(
      project,
      sql`SELECT position, ground, by_actor, at, hold FROM ${EXPUNGED} WHERE project = ${project} AND hold IS NOT NULL AND position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, FEED_PAGE_MAX)}`,
    )
    .map((row) => ({
      position: Number(row.position),
      over: project,
      ground: String(row.ground),
      by: String(row.by_actor) as Actor,
      at: String(row.at),
      hold: String(row.hold),
    }));
  return { expunged, next: expunged.at(-1)?.position ?? after } as unknown as ReturnType<
    typeof C.checksExpungedUnderHold
  >;
};
