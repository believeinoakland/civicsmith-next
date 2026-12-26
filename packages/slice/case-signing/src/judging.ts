// The act of an owner who judges what of their project's thinking would tell of a source, and the read of it.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext, RefusalFact } from "@civicsmith/kernel-ops";
import { preparedWithheld } from "@civicsmith/slice-case-preparation";
import type * as C from "../contract.ts";
import { doorFor } from "./door.ts";
import { notHeld, refusedBy, unread } from "./faults.ts";
import { type Mark, marksOf, marksToKeep } from "./marks.ts";
import type { State } from "./state.ts";
import { judge, judgedOf, type ToJudge } from "./thinking.ts";
import { accept, refuse } from "./values.ts";

export const THINKING_AT_ONCE: typeof C.THINKING_AT_ONCE = 200;
/** What an id is written in. Nothing else is kept as one, so that no words of anybody's come to stand here. */
const AN_ID = /^[A-Za-z0-9][A-Za-z0-9._:/#-]{0,199}$/;

const malformed = (...facts: readonly RefusalFact[]) => refuse("arguments_malformed", { facts });
/** What is asked of, or why the things given are none that can be: too many, one that is no id, or one twice. */
function thingsIn(things: readonly string[]) {
  if (things.length > THINKING_AT_ONCE)
    return malformed({ name: "size", value: things.length }, { name: "bound", value: THINKING_AT_ONCE });
  const wrong = things.findIndex((thing, nth) => !AN_ID.test(thing) || things.indexOf(thing) !== nth);
  return wrong === -1 ? null : malformed({ name: "place", value: wrong });
}

/** Admits an owner who may read all of a case that is held or published, and answers what it withholds, by its
 *  marks: those to be compared alone, or to be kept with a judgment. */
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
function caseOver(state: State, ctx: CallContext, args: C.PreparationNamed, to: "compare" | "keep") {
  const door = doorFor(state, ctx, args);
  if (!door.ok) return door;
  const { project, preparation } = door.value;
  const told = preparedWithheld(state.given.preparing, ctx, project, preparation);
  if (!told.ok) return refuse(told.code);
  const { stands, unseen, withheld } = told.value;
  if (unseen) return refuse("case_unseen");
  if (stands.is !== "held" && stands.is !== "published") return refusedBy(notHeld(stands));
  if (withheld === null) return refusedBy(unread());
  const marks = to === "keep" ? marksToKeep(state, ctx, project, withheld) : marksOf(state, project, withheld);
  const over: { readonly project: Id<string>; readonly withheld: readonly Mark[] } = { project, withheld: marks };
  return accept(over);
}

export async function thinkingJudgedRun(
  state: State,
  ctx: CallContext,
  args: C.PreparationNamed & { readonly things: readonly string[] },
) {
  const its = caseOver(state, ctx, args, "compare");
  if (!its.ok) return its;
  const { project, withheld } = its.value;
  return thingsIn(args.things) ?? accept(judgedOf(state, ctx, project, args.things, withheld));
}

export async function judgeThinkingRun(
  state: State,
  ctx: CallContext,
  args: C.PreparationNamed & { readonly things: readonly (ToJudge & { readonly stamp: string })[] },
) {
  const its = caseOver(state, ctx, args, "keep");
  if (!its.ok) return its;
  const { project, withheld } = its.value;
  const things = args.things.map(({ thing }) => thing);
  const wrong = thingsIn(things);
  if (wrong !== null) return wrong;
  // Nothing waits from here, so what is judged is what the stamps are compared with.
  // canon:343836 — A write over a stale base is never silently applied
  const now = judgedOf(state, ctx, project, things, withheld);
  const moved = args.things.flatMap(({ stamp }, nth) => (now[nth]?.stamp === stamp ? [] : [nth]));
  if (moved.length > 0) return refuse("thinking_moved", { facts: moved.map((nth) => ({ name: "place", value: nth })) });
  judge(state, ctx, project, args.things, withheld);
  return accept(judgedOf(state, ctx, project, things, withheld));
}
