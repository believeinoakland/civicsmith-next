import { registerContested } from "@civicsmith/intake-review";
import { registerRestingReader } from "@civicsmith/intake-withholding";
import {
  CONTRADICTION_PACKAGE,
  contestedReader,
  restingReader,
  type SideAsked,
  startContradiction,
} from "@civicsmith/slice-contradiction";
import { CONTRADICTION_ITEMS, CONTRADICTION_WORK, flagCandidate } from "@civicsmith/slice-contradiction-acts";
import { interpretingOf, textKeepingOf } from "./intake-acquisition.ts";
import { reviewingOf, withholdingOf } from "./intake-capture.ts";
import { dimensionOf } from "./kernel-dimension.ts";
import { contentsOf } from "./slice-content.ts";
import { citingOf, inquiriesOf, openerOf, questionReadingOf } from "./slice-inquiry.ts";
import { entitiesOf } from "./substrate-entities.ts";
import { moneyOf } from "./substrate-money.ts";
import { normsOf } from "./substrate-policies.ts";
import { starter, value, type Who, type World } from "./world.ts";

export const contradictionsOf = starter("slice-contradiction", (w) => {
  const own = w.holds(CONTRADICTION_PACKAGE);
  const contradictions = value(
    startContradiction({
      store: own.store,
      ops: own.ops,
      record: own.record(),
      scheduler: own.scheduler,
      work: own.work(CONTRADICTION_WORK),
      items: own.items(CONTRADICTION_ITEMS),
      dimension: dimensionOf(w, CONTRADICTION_PACKAGE),
      opener: openerOf(w, CONTRADICTION_PACKAGE.name),
      inquiries: inquiriesOf(w),
      reading: questionReadingOf(w),
      citing: citingOf(w),
      contents: contentsOf(w),
      withholding: withholdingOf(w),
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
  if (w.resting.includes(CONTRADICTION_PACKAGE.name))
    value(registerRestingReader(withholdingOf(w), CONTRADICTION_PACKAGE.name, restingReader(contradictions)));
  value(registerContested(reviewingOf(w), contestedReader(contradictions)));
  return contradictions;
});

/** Has a member say that two things conflict, and answers the candidate. */
export const conflict = async (w: World, a: SideAsked, b: SideAsked, who: Who = "ann") =>
  (await w.done(who, flagCandidate, { a, b, reason: "They cannot both be so." })).candidate;
