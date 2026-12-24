// What cured a breach: a link from the determination that a later act of the same office complied with the same norm,
// and the end of one.
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { sequence } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { type Barred, determinationActed, judgedOf, unlive } from "./acting.ts";
import { rewriteDetermination } from "./bundles.ts";
import { heldNow, kept, retie } from "./determining.ts";
import { type Cure, cureHeld, curesWhere } from "./held.ts";
import { DETERMINATIONS_TEXT_MAX } from "./limits.ts";
import { type Answer, accept, type Judged, refuse, refuseOf } from "./outcome.ts";
import { Penned } from "./penned.ts";
import { cureShown, cureStands } from "./shown.ts";
import { Eyes } from "./sight.ts";
import { type DeterminationsState, runIn } from "./state.ts";
import { CURE } from "./tables.ts";
import { act, keepAct, newAct, tell } from "./write.ts";

const { statement: STATEMENT } = DETERMINATIONS_TEXT_MAX;
type ActRefused = "arguments_malformed" | Barred | C.TextMalformed;
type LinkRefused =
  | ActRefused
  | C.DeterminationUnknown
  | C.DeterminationSuperseded
  | C.DeterminationUnsettled
  | C.NotABreach
  | C.NotACure
  | C.CureStands;

const shown = (state: DeterminationsState, ctx: CallContext, id: string): C.CureShown => {
  const eyes = new Eyes(state, ctx);
  const cure = cureHeld(state, id);
  const read = cure === null ? null : cureShown(eyes.view(heldNow(state, cure.breach).project), cure);
  if (read === null) throw new TypeError("determinations: a cure just written is not seen");
  return read;
};

/** Whether the act of the one determination came after that of the other. */
// canon:8ghvb1 — Undetermined is a first-class answer
async function cameAfter(state: DeterminationsState, ctx: CallContext, breach: string, by: string): Promise<boolean> {
  const read = await call(state.given.ops, ctx, sequence, { a: breach, b: by });
  return read.ok && read.value.order === "before";
}

// canon:gvzb94 — An action uses five kinds of link, from a closed list
export async function linkRun(
  state: DeterminationsState,
  ctx: CallContext,
  args: {
    readonly breach: string;
    readonly norm: string;
    readonly portion: string | null;
    readonly by: string;
    readonly why: C.Wording | null;
  },
): Answer<{ readonly cure: C.CureShown }, LinkRefused> {
  const judge = (eyes: Eyes): Judged<{ breach: C.DeterminationId; by: C.DeterminationId }, LinkRefused> => {
    const breach = determinationActed(eyes, args.breach);
    if (!breach.ok) return breach;
    // The cure is told on both, so the member has joined the project of each.
    const by = determinationActed(eyes, args.by);
    if (!by.ok) return by;
    for (const one of [breach.value, by.value]) {
      const live = unlive(eyes, one);
      if (!live.ok) return live;
    }
    const broken = judgedOf(breach.value, args.norm, args.portion);
    if (broken?.outcome !== "noncompliant") return refuse("not_a_breach");
    if (judgedOf(by.value, args.norm, args.portion)?.outcome !== "compliant")
      return refuseOf("not_a_cure", ["not_compliant"]);
    if (by.value.office !== breach.value.office) return refuseOf("not_a_cure", ["another_office"]);
    const cures = curesWhere(state, { breach: breach.value.id });
    const isHeld = cures.some(
      (cure) => cure.norm === broken.norm && cure.portion === broken.portion && cureStands(eyes, cure),
    );
    return isHeld ? refuse("cure_stands") : accept({ breach: breach.value.id, by: by.value.id });
  };
  const first = judge(new Eyes(state, ctx));
  if (!first.ok) return first;
  const events = [first.value.breach, first.value.by].map((id) => heldNow(state, id).event);
  if (!(await cameAfter(state, ctx, String(events[0]), String(events[1]))))
    return refuseOf("not_a_cure", ["not_later"]);
  const done = await act(state, ctx, (tx) => {
    const eyes = new Eyes(state, ctx);
    const again = judge(eyes);
    if (!again.ok) return again;
    const breach = heldNow(state, again.value.breach);
    const broken = judgedOf(breach, args.norm, args.portion);
    const penned = new Penned(newAct(state));
    const why = penned.takeOrNull("why", args.why, STATEMENT);
    if (!why.ok) return why;
    runIn(
      tx,
      sql`INSERT INTO ${CURE} (cure, breach, norm, portion, cured_by, by_actor, at, says) VALUES (${penned.act}, ${breach.id}, ${broken?.norm ?? null}, ${broken?.portion ?? null}, ${again.value.by}, ${ctx.caller}, ${state.instant()}, ${kept(why.value)})`,
    );
    keepAct(state, tx, ctx, { bundle: breach.id, project: breach.project }, "cure_linked", penned);
    rewriteDetermination(state, tx, ctx, heldNow(state, again.value.by));
    tell(state, tx, breach, "cured");
    return accept(penned.act);
  });
  return done.ok ? accept({ cure: shown(state, ctx, done.value) }) : done;
}

/** A cure nobody ended that a member may act on, or why they may not. */
export function cureActed(eyes: Eyes, id: string): Judged<Cure, Barred | C.CureUnknown> {
  const cure = cureHeld(eyes.state, id);
  const isSeen = cure !== null && cure.ended === null && eyes.determination(cure.curedBy) !== null;
  // Whether the caller may act at all is told before whether a cure is held.
  const acted = determinationActed(eyes, isSeen ? cure.breach : null);
  if (acted.ok) return cure === null ? refuse("cure_unknown") : accept(cure);
  return acted.code === "determination_unknown" ? refuseOf("cure_unknown", [id]) : refuse(acted.code);
}

export async function endRun(
  state: DeterminationsState,
  ctx: CallContext,
  args: { readonly cure: string; readonly why: C.Wording },
): Answer<{ readonly cure: C.CureShown }, ActRefused | C.CureUnknown> {
  const done = await act(state, ctx, (tx) => {
    const acted = cureActed(new Eyes(state, ctx), args.cure);
    if (!acted.ok) return acted;
    const { id, breach, curedBy } = acted.value;
    const penned = new Penned(newAct(state));
    const why = penned.take("why", args.why, STATEMENT);
    if (!why.ok) return why;
    const { project } = heldNow(state, breach);
    runIn(
      tx,
      sql`UPDATE ${CURE} SET ended_by = ${ctx.caller}, ended_at = ${state.instant()}, ended_says = ${kept(why.value)} WHERE cure = ${id}`,
    );
    keepAct(state, tx, ctx, { bundle: breach, project }, "cure_ended", penned);
    retie(state, tx, ctx, curedBy);
    tell(state, tx, { id: breach, project }, "cure_ended");
    return accept(id);
  });
  return done.ok ? accept({ cure: shown(state, ctx, done.value) }) : done;
}
