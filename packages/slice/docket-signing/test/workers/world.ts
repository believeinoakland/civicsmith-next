// The world of this package's tests: what stands beneath the docket, by the starter its pieces share, and the docket and
// this package over it.
import { registerPublishedReader, registerRestingReader } from "@civicsmith/intake-withholding";
import type { CallContext } from "@civicsmith/kernel-ops";
import { DOCKET_PACKAGE, type Docket, restingReader, startDocket } from "@civicsmith/slice-docket";
import { publishedPlaces } from "@civicsmith/slice-publication";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { aboveOf, type World as Beneath, startBeneathDocket, value } from "@civicsmith/world-docket";
import {
  DOCKET_SIGNING_ITEMS,
  DOCKET_SIGNING_PACKAGE,
  type DocketSigning,
  startDocketSigning,
} from "../../contract.ts";

const ABOVE = aboveOf([DOCKET_PACKAGE, DOCKET_SIGNING_PACKAGE]);

export type World = Beneath & { readonly docket: Docket; readonly signing: DocketSigning };

/** `whole` is the context that sees everything as this package is given it, where a case has one of its own. */
export async function world(
  state: DurableObjectState,
  env: CasesEnv,
  whole: (() => CallContext | null) | null = null,
): Promise<World> {
  const w = await startBeneathDocket(state, env, { above: ABOVE, resting: [DOCKET_PACKAGE.name] });
  const docket = value(
    startDocket({
      ...w.gives,
      ...w.holds(DOCKET_PACKAGE),
      record: w.recordOf(DOCKET_PACKAGE),
      docket: w.gives.publicDocket,
    }),
  );
  value(registerRestingReader(w.gives.withholding, DOCKET_PACKAGE.name, restingReader(docket)));
  value(registerPublishedReader(w.gives.withholding, publishedPlaces(w.publication)));
  const signing = value(
    startDocketSigning({
      ...w.gives,
      ...w.holds(DOCKET_SIGNING_PACKAGE),
      record: w.recordOf(DOCKET_SIGNING_PACKAGE),
      items: w.itemsOf(DOCKET_SIGNING_PACKAGE, DOCKET_SIGNING_ITEMS),
      whole: () => whole?.() ?? w.gives.whole(),
      docket,
    }),
  );
  await w.open();
  return { ...w, docket, signing };
}
