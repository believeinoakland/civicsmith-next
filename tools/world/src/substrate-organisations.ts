import { registerLineReader } from "@civicsmith/substrate-money";
import {
  lineReader,
  linesConcerning,
  ORGANISATIONS_PACKAGE,
  ORGANISATIONS_WORK_KINDS,
  officeReadAs,
  officesReadAlike,
  registerHypothesisTest,
  startOrganisations,
} from "@civicsmith/substrate-organisations";
import { ownDaysOf } from "@civicsmith/substrate-time";
import { dimensionOf } from "./kernel-dimension.ts";
import { entitiesOf } from "./substrate-entities.ts";
import { moneyOf } from "./substrate-money.ts";
import { timeOf } from "./substrate-time.ts";
import { readAsOf, starter, value } from "./world.ts";

export const organisationsOf = starter("substrate-organisations", (w) => {
  const own = w.holds(ORGANISATIONS_PACKAGE);
  const organisations = value(
    startOrganisations({
      store: own.store,
      ops: own.ops,
      dimension: dimensionOf(w, ORGANISATIONS_PACKAGE),
      record: own.record(),
      scheduler: own.scheduler,
      work: own.work(ORGANISATIONS_WORK_KINDS),
      entities: entitiesOf(w),
      time: timeOf(w),
      money: moneyOf(w),
      jurisdiction: w.jurisdiction,
      cover: w.authority.cover,
      randomness: w.randomness,
      clock: w.clock,
    }),
  );
  value(registerLineReader(moneyOf(w), lineReader(organisations)));
  value(registerHypothesisTest(organisations, () => false));
  readAsOf(w).office = (body) => officeReadAs(organisations, body);
  readAsOf(w).parts = (ctx, body) => {
    const read = officesReadAlike(organisations, body).map((one) =>
      value(linesConcerning(organisations, ctx, one, ["part_of"], "from", null, 1000)),
    );
    const lines = read.flatMap((one) => one.lines);
    const paperOf = ({ basis }: (typeof lines)[number]) =>
      "passage" in basis ? ownDaysOf(timeOf(w), ctx, [basis.passage.document])[0] : null;
    return {
      lines: lines.map((one) => ({
        ...{ line: one.id, of: one.to.entity, valid: one.valid, shownOn: paperOf(one) ?? null },
      })),
      removed: read.flatMap((one) => one.removed),
    };
  };
  return organisations;
});
