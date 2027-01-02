// Removing for good why an owner ended a hold and what owners objected to, and what is told of removals that went on
// under a litigation hold.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import { askHoldOf, type ExpungeGround, expunge, sql } from "@civicsmith/kernel-store";
import { CASE_PREPARATION_PAGE_MAX, CASE_PREPARATION_TEXT_MAX } from "@civicsmith/slice-case-evidence";
import type * as C from "../contract.ts";
import type { ArgsOf } from "./declare.ts";
import { isSession, nextAct, positionIn, runIn, State } from "./state.ts";
import { AGREEMENT_WORDS, ENDED_WORDS, EXPUNGED } from "./tables.ts";
import { accept, limitOf, refuse, refuseFor, textOf, textRefused, unique } from "./values.ts";

const REASON_MAX = CASE_PREPARATION_TEXT_MAX.reason;
type Removed = ReturnType<typeof C.preparationsExpungedUnderHold>["expunged"][number];

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export async function expungeRun(
  state: State,
  ctx: CallContext,
  { project, preparations, ground, reason }: ArgsOf<typeof C.expungeFromPreparation>,
) {
  /** The rows that hold what members wrote of a prepared case, each by its table and key. */
  const wordsOn = (preparation: string) => [
    ...state
      .rows(
        project,
        sql`SELECT preparation FROM ${ENDED_WORDS} WHERE project = ${project} AND preparation = ${preparation}`,
      )
      .map(() => ({ table: ENDED_WORDS, key: { project, preparation } })),
    ...state
      .rows(
        project,
        sql`SELECT act FROM ${AGREEMENT_WORDS} WHERE project = ${project} AND preparation = ${preparation} ORDER BY act`,
      )
      .map(({ act }) => ({ table: AGREEMENT_WORDS, key: { project, preparation, act: Number(act) } })),
  ];
  /** Who may, and whether each place holds words: asked before the hold is, and again in the turn that removes. */
  const judge = () => {
    if (!isSession(ctx)) return refuse("not_a_session");
    const position = positionIn(state, ctx, project);
    if (position === null) return refuse("project_unknown");
    if (position !== "owner") return refuse("not_an_owner");
    const place = preparations.findIndex((one) => wordsOn(one).length === 0);
    return place < 0 ? accept(true) : refuseFor("nothing_there", { name: "place", value: place });
  };
  const first = judge();
  if (!first.ok) return first;
  if (ground.ground === "lawful_demand" && !state.given.demandKinds().includes(ground.demandKind))
    return refuse("demand_kind_unlisted");
  const why = textOf(reason, REASON_MAX);
  if (why === null || beginsWithAddress(why)) return textRefused("reason", reason, REASON_MAX);

  // The hold is asked of the whole project: one on any case of it covers what is kept here.
  return askHoldOf(state.store(project), { over: { form: "whole" }, ground: ground.ground }, (hold) => {
    const again = judge();
    if (!again.ok) return again;
    const each = unique(preparations);
    const words = new Map(each.map((one) => [one, wordsOn(one)]));
    return state.transact(ctx, project, (tx) => {
      for (const preparation of each) {
        let under: string | null = null;
        let at = state.instant();
        for (const { table, key } of words.get(preparation) ?? []) {
          const gone = expunge(tx, table, key, ground as ExpungeGround, ctx.caller, hold);
          if (!gone.ok) {
            const { code } = gone;
            if (code === "ground_incomplete" || code === "hold_in_place" || code === "hold_unknown")
              return refuse(code);
            throw new TypeError(`case-preparation: a member's words could not be expunged (${code})`);
          }
          const { stands } = gone.value.hold;
          under = stands === null ? "unknown" : stands ? "in_place" : null;
          at = gone.value.at;
        }
        runIn(
          tx,
          sql`INSERT INTO ${EXPUNGED} (project, position, preparation, ground, reason, by_actor, at, hold) VALUES (${project}, ${nextAct(state, tx, project)}, ${preparation}, ${ground.ground}, ${why}, ${ctx.caller}, ${at}, ${under})`,
        );
      }
      return accept({ expunged: each.length });
    });
  });
}

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const preparationsExpungedUnderHold: typeof C.preparationsExpungedUnderHold = (
  preparing,
  project,
  after,
  limit,
) => {
  const most = limitOf(limit, CASE_PREPARATION_PAGE_MAX);
  const expunged = State.of(preparing)
    .rows(
      project,
      sql`SELECT position, ground, by_actor, at, hold FROM ${EXPUNGED} WHERE project = ${project} AND position > ${after ?? 0} AND hold IS NOT NULL ORDER BY position LIMIT ${most}`,
    )
    .map((row) => ({
      position: Number(row.position) as C.PreparationPosition,
      over: project as Id<string>,
      ground: String(row.ground) as Removed["ground"],
      by: String(row.by_actor) as Removed["by"],
      at: String(row.at) as Removed["at"],
      hold: String(row.hold) as Removed["hold"],
    }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
};
