// Linking a breach with what cured it, a later act that followed the norm or the act itself undone, and ending that link.

import type { Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type OffendingItems } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { ContentUnknown, NotCitableNow, PieceAsked } from "@civicsmith/slice-content";
import type * as D from "@civicsmith/slice-determinations";
import { type DatedFactId, datedFactsFor, type Sequence, sequence } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { acting, actOn, onRecord } from "./acts.ts";
import { cureShown, cureStandsSeen, isBefore, tellCures } from "./cures.ts";
import { type ArgsOf, act, type RunOf } from "./declare.ts";
import { Pieces } from "./evidence.ts";
import { cureSeen, determinationSeen, type Eyes } from "./eyes.ts";
import { type CureKept, cureKept, type UndoneKept } from "./kept.ts";
import {
  breachActedOn,
  curesPart,
  eventNow,
  type InLine,
  lineOf,
  type NormInLine,
  normIn,
  officeNow,
  standingOf,
} from "./line.ts";
import { idOf, runIn, type State } from "./state.ts";
import { CURE } from "./tables.ts";
import { canBeRead, isDatedAfter, madeOn, orderSeen, ownBy } from "./undoing.ts";
import { accept, because, either, orNull, parser, piece, reasonGiven, refuse, shape, text } from "./values.ts";
import { type Slot, type Text, textOf } from "./words.ts";

type Judged<T, K extends string> = Outcome<T, K, OffendingItems>;

export const PARSE = {
  link: parser<ArgsOf<typeof C.linkCure>>({
    breach: text,
    norm: text,
    portion: orNull(text),
    cure: either(shape({ by: text }), shape({ undone: piece })),
    why: orNull(reasonGiven),
  }),
  end: parser<ArgsOf<typeof C.endCure>>({ cure: text, why: reasonGiven }),
};
export const linkCure: typeof C.linkCure = act("link_cure", PARSE.link, "reversible");
export const endCure: typeof C.endCure = act("end_cure", PARSE.end, "reasoned");

type LinkRefused = Extract<Awaited<ReturnType<RunOf<typeof C.linkCure>>>, { readonly ok: false }>["code"];
const notCure = (reason: string, thing: string) =>
  refuse<C.NotACure, OffendingItems>("not_a_cure", { ...because(reason), items: [idOf(thing)] });

/** Why a determination is no cure of a breach, or that it is one, by the order in which the two acts came. */
// canon:gvzb94 — An action uses five kinds of link, from a closed list
// canon:8ghvb1 — Undetermined is a first-class answer
function judgeFollowed(
  state: State,
  breach: InLine,
  by: InLine,
  norm: NormInLine,
  { order, by: said, precedes }: Pick<Sequence, "order" | "by" | "precedes">,
): Judged<{ readonly followed: D.DeterminationId }, C.NotACure> {
  const not = (reason: string) => notCure(reason, by.determination);
  if (!curesPart(normIn(by, norm), norm)) return not("not_compliant");
  if (officeNow(state, by.office) !== officeNow(state, breach.office)) return not("another_office");
  if (order === "after" || eventNow(state, by.event) === eventNow(state, breach.event)) return not("not_after");
  // A date moved since the order was asked, or one the member can't see, may say otherwise, and why isn't told. What the
  // dates said they say still; what a member stated, beside the dates too, holds unless the dates say the contrary.
  const isStated = said === "precedes" || precedes?.agrees === true;
  const holds = isStated ? !isBefore(state, by.event, breach.event) : isBefore(state, breach.event, by.event);
  return order === "before" && holds ? accept({ followed: by.determination }) : not("order_untold");
}
/** Why a document doesn't show the act of a breach undone, or that it does: it is the office's own, and dated after the
 *  act. That it says so is the member's word. */
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
// canon:8ghvb1 — Undetermined is a first-class answer
function judgeUndone(
  eyes: Eyes,
  breach: InLine,
  asked: PieceAsked,
  { pieces, dated }: { readonly pieces: Pieces; readonly dated: DatedFactId | null },
): Judged<UndoneKept, C.NotACure | ContentUnknown | NotCitableNow> {
  const { state, ctx } = eyes;
  const piece = pieces.at(eyes, asked);
  if (!piece.ok) return piece;
  const { document } = piece.value;
  const not = (reason: string) => notCure(reason, document);
  if (!canBeRead(state, piece.value)) return not("passage_unread");
  const order = orderSeen(state, ctx, document, breach);
  if (order === "earlier") return not("not_after");
  const shownIn = ownBy(state, ctx, document, breach);
  if (shownIn === null) return not("not_the_office");
  // A date of the act that the member can't see may say otherwise, and why isn't told.
  return order === "later" && dated !== null && isDatedAfter(state, document, breach)
    ? accept({ undone: piece.value, dated, shownIn })
    : not("order_untold");
}

/** The determination of the later act, which must be the newest of its line and live, since the cure would stand by no
 *  other. Whoever links the two need not have joined its project. One of which it is withheld from the member how the norm
 *  reads is refused as one that doesn't read that it was followed, and before how it stands, which would differ by a later
 *  one that they aren't told of. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function laterAct(state: State, ctx: CallContext, asked: string, norm: NormInLine) {
  const by = determinationSeen(state, ctx, asked);
  if (by === null) return refuse("determination_unknown", { items: [idOf(asked)] });
  const line = lineOf(state, by.kept.determination).filter(({ determination }) => by.eyes.line.has(determination));
  const newest = line.at(-1) ?? by.kept;
  if (newest.determination !== by.kept.determination)
    return refuse<D.DeterminationSuperseded, OffendingItems>("determination_superseded", {
      items: [newest.determination],
    });
  if (!by.eyes.tellsFollowed(norm)) return notCure("not_compliant", newest.determination);
  if (standingOf(state, newest.determination) === "undetermined")
    return refuse<C.DeterminationUnsettled, OffendingItems>("determination_unsettled", {
      items: [newest.determination],
    });
  return accept(newest);
}
type On = { readonly eyes: Eyes; readonly kept: InLine; readonly norm: NormInLine; readonly later: InLine | null };
/** The breach, on the determination it is read under; and the determination of a later act that is given as its cure, `null`
 *  where a document is. */
function onBoth(
  state: State,
  ctx: CallContext,
  { breach, norm, portion, cure }: ArgsOf<typeof C.linkCure>,
): Judged<On, LinkRefused> {
  const on = onRecord(state, ctx, determinationSeen(state, ctx, breach), "determination_unknown");
  if (!on.ok) return on;
  const { eyes, kept } = on.value;
  const broken = breachActedOn(eyes, kept, { norm, portion });
  if (!broken.ok) return broken;
  const both = { eyes, kept, norm: broken.value };
  if ("undone" in cure) return accept({ ...both, later: null });
  const later = laterAct(state, ctx, cure.by, broken.value);
  return later.ok ? accept({ ...both, later: later.value }) : later;
}
/** Asks what only waiting answers of what is given as a cure, and returns what judges it in the act's transaction. Of a
 *  later act that is the order of the two; of a document, whether it may be cited, and the date it states of itself. */
async function judgeOf(state: State, ctx: CallContext, { kept, later }: On, { cure }: ArgsOf<typeof C.linkCure>) {
  const { ops } = state.given;
  if ("undone" in cure) {
    const pieces = await Pieces.taken(state, ctx, [cure.undone]);
    const dates = await call(ops, ctx, datedFactsFor, { document: cure.undone.document });
    const known = { pieces, dated: dates.ok ? await madeOn(state, ctx, dates.value) : null };
    return (on: On): Judged<CureKept["by"], LinkRefused> => judgeUndone(on.eyes, on.kept, cure.undone, known);
  }
  const read = await call(ops, ctx, sequence, { a: kept.event, b: later?.event ?? "" });
  const order = read.ok ? read.value : ({ order: "undetermined", by: null, precedes: null } as const);
  return (on: On): Judged<CureKept["by"], LinkRefused> => {
    if (on.later === null) throw new TypeError("breach-effects: a later act that was given is gone");
    return judgeFollowed(state, on.kept, on.later, on.norm, order);
  };
}
// canon:gvzb94 — An action uses five kinds of link, from a closed list
// canon:c3fsvd — Cure
export const runLink: RunOf<typeof C.linkCure> = (state, ctx, args) =>
  acting(
    state,
    ctx,
    () => onBoth(state, ctx, args),
    async (on) => accept(await judgeOf(state, ctx, on, args)),
    (tx, on, judge) => {
      const { eyes, kept, norm } = on;
      const why = args.why === null ? accept(null) : textOf(args.why, "why", "statement");
      if (!why.ok) return why;
      const judged = judge(on);
      if (!judged.ok) return judged;
      if (cureStandsSeen(state, ctx, lineOf(state, kept.determination), norm)) return refuse("cure_stands");
      const texts = new Map<Slot, Text>(why.value === null ? [] : [["reason", why.value]]);
      const cure = actOn(state, tx, eyes, "link_cure", kept.determination, kept.determination, texts);
      const by = judged.value;
      const [curing, paper] = "followed" in by ? [by.followed, null] : [null, by];
      runIn(
        tx,
        sql`INSERT INTO ${CURE} (cure, breach, norm, portion, curing, undone_document, undone_address, dated, shown_in, ended) VALUES (${cure}, ${kept.determination}, ${norm.norm}, ${norm.portion}, ${curing}, ${paper?.undone.document ?? null}, ${paper?.undone.address ?? null}, ${paper?.dated ?? null}, ${paper?.shownIn ?? null}, NULL)`,
      );
      tellCures(state, tx, kept.determination);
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
