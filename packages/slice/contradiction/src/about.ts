// What pairs and candidates are asked for: those with a side that is, or is of, one thing; those one entity joins or
// concerns; or those of what a project holds.
import type { Outcome } from "@civicsmith/kernel-grammar";
import { entityOf } from "@civicsmith/substrate-entities";
import { normOf } from "@civicsmith/substrate-norms";
import type { AboutAsked, AboutUnknown, Side } from "../contract.ts";
import type { Joining } from "./candidate.ts";
import { entitiesOf } from "./facts.ts";
import { holdersOf } from "./holders.ts";
import { accept, refuse } from "./outcome.ts";
import { amountSide, passageSide, questionIn } from "./sides.ts";
import type { Eyes } from "./sight.ts";

export type About = AboutAsked | null;

/** What is asked about, or that the call may not see it, or it is not held. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function aboutRead(eyes: Eyes, about: About): Outcome<About, AboutUnknown> {
  const { state, ctx } = eyes;
  const isSeen = (): boolean => {
    if (about === null) return true;
    if ("question" in about) return eyes.question(about.question) !== null;
    if ("document" in about) return eyes.thing(about.document);
    if ("passage" in about) return eyes.piece(about.passage.document, about.passage.address) !== null;
    if ("norm" in about) return normOf(state.given.norms, ctx, about.norm as never).ok;
    if ("amount" in about) return eyes.fact(about.amount) !== null;
    if ("entity" in about) return entityOf(state.given.entities, ctx, about.entity).ok;
    return eyes.reads(about.project) && state.given.position(ctx, about.project as never) !== null;
  };
  return isSeen() ? accept(about) : refuse("about_unknown");
}

/** Whether what is asked about is in a document that holds a text kept from the call, so that what is kept of any pair
 *  over it is for members alone; `false` of what is in no document. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:8ghvb1 — Undetermined is a first-class answer
export function isInKept(eyes: Eyes, about: About): boolean {
  if (about === null) return false;
  if ("document" in about) return eyes.keptIn(about.document) !== null;
  if ("passage" in about) return eyes.keptIn(about.passage.document) !== null;
  return "amount" in about && eyes.isInKept(amountSide(about.amount));
}

type Two = { readonly a: Side; readonly b: Side; readonly through: Joining["through"] | null };
/** Whether two sides are of what is asked about. */
export function isOf(eyes: Eyes, about: About, { a, b, through }: Two): boolean {
  if (about === null) return true;
  const some = (test: (side: Side) => boolean): boolean => test(a) || test(b);
  if ("question" in about)
    return (
      some((side) => questionIn(side) === about.question) ||
      (through !== null && "question" in through && through.question === about.question)
    );
  if ("document" in about) return some((side) => eyes.documentsOf(side).some((one) => one === about.document));
  if ("passage" in about) {
    const { document, address } = about.passage;
    return some((side) => "passage" in side && eyes.isWithin(side, passageSide(document, address)));
  }
  if ("norm" in about) return some((side) => "rule" in side && side.rule.norm === about.norm);
  if ("amount" in about) return some((side) => "amount" in side && side.amount === about.amount);
  if ("entity" in about)
    return (
      (through !== null && "entity" in through && through.entity === about.entity) ||
      some((side) => entitiesOf(eyes, side).some((one) => one === about.entity))
    );
  return some((side) => holdersOf(eyes.whole, side).some(({ project }) => project === about.project));
}
