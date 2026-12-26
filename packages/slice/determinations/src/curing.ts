// Linking a breach with the later act that cured it, and ending that link.
import type { Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type OffendingItems } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { type Sequence, sequence } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { acting, actOn, onRecord } from "./acts.ts";
import { cureShown, cureStandsSeen, isBefore, tellCures } from "./cures.ts";
import { type ArgsOf, act, type RunOf } from "./declare.ts";
import { EFFECTS } from "./effects.ts";
import { cureSeen, determinationSeen } from "./eyes.ts";
import { type CureKept, cureKept, type DeterminationKept, lineOf, type NormKept } from "./kept.ts";
import { eventNow, officeNow, sameNorm } from "./spelling.ts";
import { breachActedOn, standingOf } from "./standing.ts";
import { idOf, runIn, type State } from "./state.ts";
import { CURE } from "./tables.ts";
import { accept, because, orNull, parser, refuse, text, wording } from "./values.ts";
import { type Slot, type Text, textOf } from "./words.ts";

type Judged<T, K extends string> = Outcome<T, K, OffendingItems>;

export const PARSE = {
  link: parser<ArgsOf<typeof C.linkCure>>({
    breach: text,
    norm: text,
    portion: orNull(text),
    by: text,
    why: orNull(wording),
  }),
  end: parser<ArgsOf<typeof C.endCure>>({ cure: text, why: wording }),
};
export const linkCure: typeof C.linkCure = act("link_cure", PARSE.link, "reversible");
export const endCure: typeof C.endCure = act("end_cure", PARSE.end, "reasoned");

/** The order of the two acts, and whether it is their dates that say so, or a member who stated it where the dates leave
 *  it open. */
type Order = Pick<Sequence, "order" | "by">;
/** Why a determination is no cure of a breach, or that it is one, by the order in which the two acts came. */
// canon:gvzb94 — An action uses five kinds of link, from a closed list
// canon:8ghvb1 — Undetermined is a first-class answer
function judgeCure(
  state: State,
  breach: DeterminationKept,
  by: DeterminationKept,
  norm: NormKept,
  { order, by: said }: Order,
): Judged<true, C.NotACure> {
  const not = (reason: string) => refuse("not_a_cure", { ...because(reason), items: [by.determination] });
  if (!by.norms.some((one) => one.outcome === "compliant" && sameNorm(one, norm))) return not("not_compliant");
  if (officeNow(state, by.office) !== officeNow(state, breach.office)) return not("another_office");
  if (order === "after" || eventNow(state, by.event) === eventNow(state, breach.event)) return not("not_after");
  // A date moved since the order was asked, or one the member can't see, may say otherwise, and why isn't told. What the
  // dates said they say still; what a member stated holds unless the dates say the contrary.
  const holds = said === "dates" ? isBefore(state, breach.event, by.event) : !isBefore(state, by.event, breach.event);
  return order === "before" && holds ? accept(true) : not("order_untold");
}

/** The breach, on the determination it is read under; and the determination of the later act, which must be the newest of
 *  its line and live, since the cure would stand by no other. Whoever links the two need not have joined its project. */
function onBoth(state: State, ctx: CallContext, args: ArgsOf<typeof C.linkCure>) {
  const on = onRecord(state, ctx, determinationSeen(state, ctx, args.breach), "determination_unknown");
  if (!on.ok) return on;
  const { eyes, kept } = on.value;
  const breach = breachActedOn(eyes, kept, args);
  if (!breach.ok) return breach;
  const by = determinationSeen(state, ctx, args.by);
  if (by === null) return refuse("determination_unknown", { items: [idOf(args.by)] });
  const newest = lineOf(state, by.kept.line).at(-1) ?? by.kept;
  if (newest.determination !== by.kept.determination)
    return refuse<C.DeterminationSuperseded, OffendingItems>("determination_superseded", {
      items: [newest.determination],
    });
  if (standingOf(state, newest).is === "undetermined")
    return refuse<C.DeterminationUnsettled, OffendingItems>("determination_unsettled", {
      items: [newest.determination],
    });
  return accept({ eyes, kept, norm: breach.value, by: newest });
}
// canon:gvzb94 — An action uses five kinds of link, from a closed list
export const runLink: RunOf<typeof C.linkCure> = (state, ctx, args) =>
  acting(
    state,
    ctx,
    () => onBoth(state, ctx, args),
    async ({ kept, by }) => {
      const read = await call(state.given.ops, ctx, sequence, { a: kept.event, b: by.event });
      return accept<Order>(read.ok ? read.value : { order: "undetermined", by: null });
    },
    (tx, { eyes, kept, norm, by }, order) => {
      const why = args.why === null ? accept(null) : textOf(args.why, "why", "statement");
      if (!why.ok) return why;
      const judged = judgeCure(state, kept, by, norm, order);
      if (!judged.ok) return judged;
      if (cureStandsSeen(state, ctx, lineOf(state, kept.line), norm)) return refuse("cure_stands");
      const texts = new Map<Slot, Text>(why.value === null ? [] : [["reason", why.value]]);
      const cure = actOn(state, tx, eyes, "link_cure", kept.determination, kept.determination, texts);
      runIn(
        tx,
        sql`INSERT INTO ${CURE} (cure, breach, norm, portion, cured_by, ended) VALUES (${cure}, ${kept.determination}, ${norm.norm}, ${norm.portion}, ${by.determination}, NULL)`,
      );
      if (EFFECTS.link_cure.ofCured) tellCures(state, tx, by.line);
      return accept({ cure: cureShown(eyes.showing(), cureKept(state, cure) as CureKept) });
    },
  );

export const runEnd: RunOf<typeof C.endCure> = (state, ctx, args) =>
  acting(
    state,
    ctx,
    () => {
      const on = onRecord(state, ctx, cureSeen(state, ctx, args.cure), "cure_unknown");
      return !on.ok || on.value.kept.ended === null ? on : refuse("cure_unknown");
    },
    async () => accept(null),
    (tx, { kept, eyes }) => {
      const why = textOf(args.why, "why", "statement");
      if (!why.ok) return why;
      const { cure, breach } = kept;
      const told = cureShown(eyes.showing(), kept).breach;
      const ended = actOn(state, tx, eyes, "end_cure", breach, told, new Map([["reason", why.value]]));
      runIn(tx, sql`UPDATE ${CURE} SET ended = ${ended} WHERE cure = ${cure}`);
      return accept({ cure: cureShown(eyes.showing(), { ...kept, ended }) });
    },
  );
