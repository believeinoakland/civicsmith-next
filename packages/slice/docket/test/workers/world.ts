// The world the cases run in: everything the docket is built on, with callers known by name and an owner's throwaway
// keys, by the starter that every piece of the docket's family shares; and the docket started over it, last.
import { registerRestingReader } from "@civicsmith/intake-withholding";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { aboveOf, startBeneathDocket, value } from "@civicsmith/world-docket";
import {
  DOCKET_ITEMS,
  DOCKET_PACKAGE,
  type DocketStart,
  restingReader as docketResting,
  RESPONSE_WORK,
  startDocket,
} from "../../contract.ts";

/** A package above, through which the cases call ops. */
export const ABOVE = aboveOf([DOCKET_PACKAGE]);

/** What a case may change of what the docket is given. */
export type Options = {
  readonly start?: Partial<DocketStart>;
  readonly first?: (start: DocketStart) => void;
};

export async function world(state: DurableObjectState, env: CasesEnv, options: Options = {}) {
  const w = await startBeneathDocket(state, env, { above: ABOVE, resting: [DOCKET_PACKAGE.name] });
  const start: DocketStart = {
    ...w.gives,
    ...w.holds(DOCKET_PACKAGE),
    record: w.recordOf(DOCKET_PACKAGE),
    work: w.workOf(DOCKET_PACKAGE, [RESPONSE_WORK]),
    items: w.itemsOf(DOCKET_PACKAGE, DOCKET_ITEMS),
    docket: w.publicDocket,
    ...options.start,
  };
  options.first?.(start);
  const docket = value(startDocket(start));
  value(registerRestingReader(w.withholding, DOCKET_PACKAGE.name, docketResting(docket)));
  await w.open();
  return { ...w, docket };
}
