// Removing words for good: all that was said of pressure recorded here, of a hold, or of why none was needed. The acts
// stay, by whom and when, and so does what each hold covers.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  askHoldOf,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  type Row,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { ArgsOf } from "./declare.ts";
import { idOf } from "./held.ts";
import { judged } from "./judge.ts";
import { holdFor, pressureFor, pressureSeenHere } from "./sight.ts";
import { add, drawnId, partRefused, State, workRefused } from "./state.ts";
import type { Did } from "./states.ts";
import { DEED, EXPUNGED, WORDS } from "./tables.ts";
import { concerning, reasoned } from "./texts.ts";
import { accept, refuse } from "./values.ts";

type Named = ArgsOf<typeof C.expungeFromHolds>["what"][number];
type Unworkable = NonNullable<ReturnType<typeof workRefused> | ReturnType<typeof partRefused>> | "nothing_there";
/** What is to go: the thing its words stand with, which is what the hold is asked of, whose project it is of, and which
 *  acts wrote them. */
type Going = { readonly thing: Id<string>; readonly project: Id<string> | null; readonly of: readonly Did[] };

/** Whose words are named, for a member who may remove them; one the call may not see is not there. */
function goingOf(state: State, ctx: CallContext, named: Named): Outcome<Going, Unworkable, OffendingItems> {
  const found = ((): Going | null => {
    if ("hold" in named) {
      const hold = holdFor(state, ctx, named.hold, "look");
      return hold && { thing: hold.hold, project: hold.project, of: ["placed", "released", "notice", "told"] };
    }
    if ("pressure" in named) {
      const held = pressureSeenHere(state, ctx, named.pressure);
      return held && { thing: held.pressure, project: held.project, of: ["recorded", "marked", "not_needed"] };
    }
    const threat = pressureFor(state, ctx, named.notNeeded, "look");
    const thing = idOf(named.notNeeded) as Id<string>;
    const [said] = state.rows(sql`SELECT 1 FROM ${DEED} WHERE thing = ${thing} AND did = 'not_needed' LIMIT 1`);
    return threat === null || said === undefined ? null : { thing, project: threat.project, of: ["not_needed"] };
  })();
  if (found === null)
    return refuse(
      "nothing_there",
      concerning("hold" in named ? named.hold : "pressure" in named ? named.pressure : idOf(named.notNeeded)),
    );
  const outside = partRefused(state, ctx, found.project);
  return outside === null ? accept(found) : refuse(outside, concerning(found.thing));
}
/** The words of it that still stand, by their keys. */
const wordsOf = (state: State, { thing, of }: Going): readonly Row[] =>
  state
    .rows(sql`SELECT w.act, w.slot, d.did FROM ${WORDS} w JOIN ${DEED} d ON d.act = w.act WHERE w.thing = ${thing}`)
    .filter(({ did }) => (of as readonly unknown[]).includes(did))
    .map(({ act, slot }) => ({ act: String(act), slot: String(slot) }));

function remove(
  state: State,
  tx: Transaction,
  { act, by, ground, reason }: { act: string; by: Actor; ground: ExpungeGround; reason: string },
  going: Going,
  hold: HoldAnswer,
): Outcome<true, "ground_incomplete" | "hold_in_place" | "hold_unknown", OffendingItems> {
  const words = wordsOf(state, going);
  if (words.length === 0) return accept(true);
  for (const key of words) {
    const left = expunge(tx, WORDS, key, ground, by, hold);
    if (left.ok) continue;
    const { code } = left;
    if (code === "hold_in_place" || code === "hold_unknown") return refuse(code, concerning(going.thing));
    if (code === "ground_incomplete") return refuse(code);
    throw new TypeError(`litigation-holds: an expunging was refused (${code})`);
  }
  const stood = hold.stands === false ? null : hold.stands === null ? "unknown" : "in_place";
  const { thing, project } = going;
  const at = state.instant();
  add(tx, EXPUNGED, { act, thing, project, ground: ground.ground, reason, by_actor: by, at, hold: stood });
  return accept(true);
}

/** Every thing named is judged before any goes; then each goes in a commit of its own, since the hold is asked of one
 *  thing at a time and its answer holds for no other. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export async function expungeRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.expungeFromHolds>) {
  const none = workRefused(state, ctx);
  if (none !== null) return refuse(none);
  const ground: ExpungeGround = args.ground;
  const all: Going[] = [];
  for (const named of args.what) {
    const one = goingOf(state, ctx, named);
    if (!one.ok) return one;
    all.push(one.value);
  }
  const reason = reasoned(args.reason, "reason");
  if (!reason.ok) return reason;
  if (ground.ground === "lawful_demand" && !state.given.demandKinds().includes(ground.demandKind))
    return refuse("demand_kind_unlisted");
  if (ground.ground === "confidential") {
    // One that a member is still to be asked of bars the others too, so that nothing goes before they answered.
    for (const one of all) {
      if (wordsOf(state, one).length === 0) continue;
      const over = { form: "bundle", bundle: one.thing } as const;
      const is = judged(state, { over, about: [], own: null, ground: ground.ground });
      if (is === "covered" || is === "unknown")
        return refuse(is === "covered" ? "hold_in_place" : "hold_unknown", concerning(one.thing));
    }
  }
  const by = { act: drawnId(state), by: ctx.caller, ground, reason: reason.value };
  // One thing may be named twice, as pressure and why no hold was needed for it: it goes once, with all that was named.
  for (const over of new Set(all.map(({ thing }) => thing))) {
    const named = args.what.filter((_, i) => all[i]?.thing === over);
    const asking = { over: { form: "bundle", bundle: over }, ground: ground.ground } as const;
    const done = await askHoldOf(state.given.store, asking, (hold) =>
      state.transact(ctx, (tx) => {
        const refused = workRefused(state, ctx);
        if (refused !== null) return refuse(refused);
        const going: Going[] = [];
        for (const what of named) {
          const one = goingOf(state, ctx, what);
          if (!one.ok) return one;
          going.push(one.value);
        }
        const [first] = going;
        if (first === undefined) return accept(true);
        return remove(state, tx, by, { ...first, of: going.flatMap(({ of }) => of) }, hold);
      }),
    );
    if (!done.ok) return done;
  }
  await arm(state.given.scheduler);
  return accept({ expunged: true as const });
}

export const holdsExpungedUnderHold: typeof C.holdsExpungedUnderHold = (handle) => {
  const state = State.of(handle);
  return (after, limit) => {
    const rows = state.rows(
      sql`SELECT * FROM ${EXPUNGED} WHERE hold IS NOT NULL AND write_order > ${after === null ? 0 : Number(after)} ORDER BY write_order LIMIT ${limit}`,
    );
    const last = rows.at(-1);
    return {
      removed: rows.map(({ thing, project, ground, by_actor, at, hold }) => ({
        over: thing as Id<string>,
        project: project as Id<string> | null,
        ground: ground as ExpungeGround["ground"],
        by: by_actor as Actor,
        at: at as C.RemovedUnderHold["at"],
        hold: hold as "in_place" | "unknown",
      })),
      next: last === undefined ? after : String(last.write_order),
    };
  };
};
