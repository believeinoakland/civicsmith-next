// What `slice/breach-effects` is answered of determinations, and what it is asked in its turn (`State.effects`).
import type { PortionPath } from "@civicsmith/found-passages";
import { joinTransaction } from "@civicsmith/kernel-store";
import { noteNorms, wasTold } from "@civicsmith/slice-norm-answers";
import type { NormId } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { heldFor, pairOf, readWhole } from "./answers.ts";
import { determinationSeen } from "./eyes.ts";
import { tell } from "./feed.ts";
import { figureNow, figurePin } from "./figures.ts";
import { flaggedBy } from "./flags.ts";
import { isPending } from "./for-above.ts";
import { determinationKept, lineOf } from "./kept.ts";
import { textKept } from "./norms.ts";
import { markOf } from "./reading.ts";
import { without } from "./shown.ts";
import { eventNow, officeNow } from "./spelling.ts";
import { actToCall, isActSeen, isWithdrawnFor, lineTold, readTold, standingOf, wentAt } from "./standing.ts";
import { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

export const registerBreachEffects: typeof C.registerBreachEffects = (handle, effects) => {
  const state = State.of(handle);
  if (state.effects !== null) return refuse("effects_registered");
  state.effects = effects;
  return accept(true);
};
export const determinationLine: typeof C.determinationLine = (handle, id, within) => {
  const state = State.of(handle);
  const kept = determinationKept(state, id);
  return (kept === null ? [] : lineOf(state, kept.line)).map((one) => {
    const { determination, project, event, office, norms } = one;
    const held = heldFor(state, one, norms, within ?? null);
    return {
      ...{ determination, project, event: eventNow(state, event), office: officeNow(state, office) },
      norms: norms.map(({ norm, portion }, at) => {
        const { reads = null, part = null, broken = [], noted = [], rests = [], rested = [] } = held[at] ?? {};
        return { norm, portion, reads, part, broken, noted, rests, rested };
      }),
    };
  });
};
export const determinationStands: typeof C.determinationStands = (handle, id) => {
  const state = State.of(handle);
  const kept = determinationKept(state, id);
  return kept === null ? null : standingOf(state, kept).is;
};
export const restsOnHeld: typeof C.restsOnHeld = (handle, id) => isPending(State.of(handle), id);
export const determinationsMark: typeof C.determinationsMark = (handle, of, within) => {
  const state = State.of(handle);
  return markOf(
    state,
    of.flatMap((id) => determinationKept(state, id) ?? []),
    within ?? null,
  );
};
export const determinationSight: typeof C.determinationSight = (handle, ctx, id) => {
  const state = State.of(handle);
  const seen = determinationSeen(state, ctx, id);
  if (seen === null) return null;
  const { eyes, kept } = seen;
  const { determination, norms } = kept;
  return {
    determination,
    gate: eyes.gate,
    kept: norms.flatMap(({ norm }) => textKept(state, ctx, norm)),
    seesAct: isActSeen(eyes, kept),
    act: actToCall(eyes, kept),
    line: lineTold(eyes, kept).map((one) => one.determination),
    mayTell: ({ norm, portion }, that) => {
      // The whole record's own context is shown everything, and to nobody.
      if (ctx.class === "scheduler") return true;
      if (isWithdrawnFor(eyes, kept) || !isActSeen(eyes, kept) || !eyes.sees(norm)) return false;
      const one = [{ norm: norm as NormId, portion: portion as PortionPath | null }];
      const [read = null] = readTold(eyes, kept, one);
      // What is gone for everybody, as after a purge, is withheld from nobody.
      if (read === null) return (readWhole(state, ctx, kept, one)[0] ?? null) === null;
      return !read.withheld || read.reads === that;
    },
    toldBefore: (norm, that) => {
      const became = actToCall(eyes, kept);
      // Where it isn't known when its papers went, what was recorded since can't be told apart, so none is told.
      const at = typeof became === "object" ? became.withdrawn : became === "gone" ? wentAt(eyes, kept) : null;
      if (at === null || !eyes.sees(norm.norm)) return null;
      const of = pairOf(kept, { norm: norm.norm as NormId, portion: norm.portion as PortionPath | null });
      return wasTold(state.given.answers, ctx, of, that, at) ? at : null;
    },
  };
};
/** The eyes of a call on a determination that it was found to see. */
function eyesOf(state: State, ctx: Parameters<typeof determinationSeen>[1], id: string) {
  const seen = determinationSeen(state, ctx, id);
  if (seen === null) throw new TypeError("determinations: asked by a call that doesn't see the determination");
  return seen.eyes;
}
export const figureOnDetermination: typeof C.figureOnDetermination = (handle, ctx, id, from, stood) => {
  const state = State.of(handle);
  const read = figureNow(eyesOf(state, ctx, id), from, stood);
  return read.ok ? accept({ ...read.value, now: figurePin(state, from) }) : read;
};
export const flaggedUnder: typeof C.flaggedUnder = (handle, ctx, id, bundle, known) => {
  const state = State.of(handle);
  return flaggedBy(eyesOf(state, ctx, id), bundle, known);
};
export const copiesWithout: typeof C.copiesWithout = (handle, document, settled, compared, sees) =>
  without(State.of(handle), document, settled, compared, sees);
export const noteReadings: typeof C.noteReadings = (handle, tx, id) => {
  const state = State.of(handle);
  const kept = determinationKept(state, id);
  if (kept === null) throw new TypeError("determinations: asked to note no such determination");
  const pairs = kept.norms.map((one) => pairOf(kept, one));
  noteNorms(state.given.answers, tx, pairs);
};
export const tellOfBreach: typeof C.tellOfBreach = (handle, tx, id, did) => {
  const state = State.of(handle);
  const kept = determinationKept(state, id);
  if (kept === null) throw new TypeError("determinations: told of no such determination");
  tell(state, joinTransaction(tx, state.given.store), kept, did);
};
