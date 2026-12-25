import type { SideAsked } from "@civicsmith/slice-contradiction";
import { flagCandidate } from "@civicsmith/slice-contradiction-acts";
import { startContradictionFamily } from "@civicsmith/world-contradiction";
import { interpretingOf, textKeepingOf } from "./intake-acquisition.ts";
import { reviewingOf, withholdingOf } from "./intake-capture.ts";
import { safetyOf } from "./intake-file-safety.ts";
import { dimensionOf } from "./kernel-dimension.ts";
import { contentsOf } from "./slice-content.ts";
import { citingOf, inquiriesOf, openerOf, questionReadingOf } from "./slice-inquiry.ts";
import { entitiesOf } from "./substrate-entities.ts";
import { moneyOf } from "./substrate-money.ts";
import { normsOf } from "./substrate-policies.ts";
import { starter, type Who, type World } from "./world.ts";

/** Contradiction and the package that shares its work, with what they make for the packages beneath registered. */
const started = starter("slice-contradiction", (w) =>
  startContradictionFamily({
    holds: (of) => w.holds(of),
    recordOf: (of) => w.holds(of).record(),
    dimensionOf: (of) => dimensionOf(w, of),
    workOf: (of, kinds) => w.holds(of).work(kinds),
    itemsOf: (of, kinds) => w.holds(of).items(kinds),
    openerOf: (owner) => openerOf(w, owner),
    resting: w.resting,
    inquiries: inquiriesOf(w),
    reading: questionReadingOf(w),
    citing: citingOf(w),
    contents: contentsOf(w),
    reviewing: reviewingOf(w),
    withholding: withholdingOf(w),
    safety: safetyOf(w),
    text: textKeepingOf(w),
    interpreting: interpretingOf(w),
    entities: entitiesOf(w),
    money: moneyOf(w),
    norms: normsOf(w),
    contribute: w.authority.contribute,
    position: w.authority.position,
    fence: w.authority.fence,
    hidden: w.authority.hidden,
    ownMatter: w.authority.ownMatter,
    demandKinds: w.demandKinds,
    whole: w.whole,
    clock: w.clock,
    randomness: w.randomness,
  }),
);
/** Where the record disagrees with itself: what a conflict is, how it stands and what it marks. */
export const contradictionsOf = (w: World) => started(w).contradictions;
/** What members do with a conflict. */
export const contradictionActsOf = (w: World) => started(w).acts;

/** Has a member say that two things conflict, and answers the candidate. */
export const conflict = async (w: World, a: SideAsked, b: SideAsked, who: Who = "ann") =>
  (await w.done(who, flagCandidate, { a, b, reason: "They cannot both be so." })).candidate;
