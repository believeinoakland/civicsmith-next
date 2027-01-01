// Removing for good what a proposal states and why it was set aside; and what was so removed though a hold stood.
import type { CallContext } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import { askHoldOf, type ExpungeGround, expunge, type HoldAsking, sql } from "@civicsmith/kernel-store";
import { PLAN_MAX, type PlanId } from "@civicsmith/slice-plans";
import type * as C from "../contract.ts";
import { tellingTo } from "./free-words.ts";
import { type Held, planSeen, proposalOf, runIn, State } from "./state.ts";
import { REMOVAL, WORDS } from "./tables.ts";
import { accept, limitOf, refuse, refuseField, refuseOf, refuseText, wordsOf } from "./values.ts";

type Asked = { readonly proposals: readonly string[]; readonly ground: ExpungeGround; readonly reason: string };
/** What goes in one commit, by one hold's answer: of one plan, an AI's proposals apart from members' own. */
type Removing = {
  readonly plan: PlanId;
  readonly project: string | null;
  readonly machine: boolean;
  readonly held: readonly Held[];
};

/** What the member may remove of what they named, in the turns it goes in. One whose words are its option's has none
 *  here, but why it had been set aside before, where a reason was given and they are told it. */
function judged(state: State, ctx: CallContext, proposals: readonly string[]) {
  const turns = new Map<string, Removing>();
  const missing: string[] = [];
  const telling = tellingTo(state, ctx);
  for (const proposal of new Set(proposals)) {
    const held = proposalOf(state, proposal);
    const at = held === null ? null : planSeen(state, ctx, held.plan);
    const { told, why } = held === null || at === null ? { told: null, why: null } : telling(at, held);
    if (
      held === null ||
      at === null ||
      told === null ||
      told === "withheld" ||
      (held.option !== null && why === null)
    ) {
      missing.push(proposal);
      continue;
    }
    if (!at.acts.may) return refuse(at.acts.why);
    const { plan, project } = at;
    const { machine } = held;
    const turn = `${machine ? "ai" : "own"}/${plan}`;
    turns.set(turn, { plan, project, machine, held: [...(turns.get(turn)?.held ?? []), held] });
  }
  return missing.length > 0 ? refuseOf("nothing_there", missing) : accept([...turns.values()]);
}

/** What the hold is asked of: the plan of a member's own; but of an AI's the whole team, whatever the ground, since its
 *  words, and why it was set aside, may rest on anything that its run had read. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
const asking = ({ plan, machine }: Removing, { ground }: ExpungeGround): HoldAsking => ({
  over: machine ? { form: "whole" } : { form: "bundle", bundle: plan },
  ground,
  about: [plan],
});
/** Whether a hold stood, as `REMOVAL` keeps it: where the whole team was asked, in a word of its own. */
const stoodOf = ({ machine }: Removing, stands: boolean | null): string | null =>
  stands === false ? null : `${stands === null ? "unknown" : "in_place"}${machine ? "_in_team" : ""}`;

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export async function expungeRun(state: State, ctx: CallContext, { proposals, ground, reason }: Asked) {
  const { store, demandKinds } = state.given;
  const first = judged(state, ctx, proposals);
  if (!first.ok) return first;
  if (ground.ground === "court_order" && ground.order.trim() === "") return refuseField("ground_incomplete", "order");
  if (ground.ground === "lawful_demand") {
    if (ground.demand.trim() === "") return refuseField("ground_incomplete", "demand");
    if (!demandKinds().includes(ground.demandKind)) return refuseField("demand_kind_unlisted", "demand_kind");
  }
  const why = wordsOf(reason, PLAN_MAX.note);
  if (why === null || beginsWithAddress(why)) return refuseText("reason", reason, PLAN_MAX.note);
  if (ground.ground === "confidential")
    for (const of of first.value) {
      const stands = await askHoldOf(store, asking(of, ground), (hold) => hold.stands);
      if (stands !== false) return refuseOf(stands === null ? "hold_unknown" : "hold_in_place", [of.plan]);
    }
  for (const of of first.value) {
    const { plan } = of;
    const removed = await askHoldOf(store, asking(of, ground), (hold) =>
      state.transact(ctx, (tx) => {
        // This turn's alone: one of another that was adopted has nothing left here once its turn came.
        const its = of.held.map(({ proposal }) => proposal);
        const now = judged(state, ctx, its);
        if (!now.ok) return now;
        const [one] = now.value;
        let gone = 0;
        for (const { proposal } of one?.held ?? []) {
          const left = expunge(tx, WORDS, { proposal }, ground, ctx.caller, hold);
          if (left.ok) gone += 1;
          else if (left.code === "hold_in_place" || left.code === "hold_unknown") return refuseOf(left.code, [plan]);
          else if (left.code === "ground_incomplete") return refuse(left.code);
          else if (left.code !== "nothing_to_expunge")
            throw new TypeError(`plan-replies: an expunging was refused (${left.code})`);
        }
        if (gone > 0)
          runIn(
            tx,
            sql`INSERT INTO ${REMOVAL} (plan, project, ground, reason, by_actor, at, hold) VALUES (${plan}, ${one?.project ?? null}, ${ground.ground}, ${why}, ${ctx.caller}, ${state.instant()}, ${stoodOf(of, hold.stands)})`,
          );
        return accept(true);
      }),
    );
    if (!removed.ok) return removed;
  }
  return accept({ expunged: true } as const);
}

const REMOVED_AT_ONCE = 200;
/** Of members' own alone: what went by the whole team's answer is told, over no one plan, by `optionWordsExpungedUnderHold`,
 *  from the tombstones. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const proposalsExpungedUnderHold: typeof C.proposalsExpungedUnderHold = (handle, after, limit) => {
  const from = after === null ? 0 : Number(after);
  const rows = State.of(handle).rows(
    sql`SELECT * FROM ${REMOVAL} WHERE hold IN ('in_place', 'unknown') AND n > ${from} ORDER BY n LIMIT ${limitOf(limit, REMOVED_AT_ONCE)}`,
  );
  const last = rows.at(-1);
  return {
    removed: rows.map((row) => ({
      over: String(row.plan),
      project: row.project === null ? null : String(row.project),
      ground: String(row.ground),
      by: String(row.by_actor),
      at: String(row.at),
      hold: String(row.hold),
    })),
    next: last === undefined ? after : String(last.n),
  } as unknown as ReturnType<typeof C.proposalsExpungedUnderHold>;
};
