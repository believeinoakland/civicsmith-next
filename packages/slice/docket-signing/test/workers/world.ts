// The world of this package's tests: what stands beneath the docket, by the starter its pieces share, and the docket and
// this package over it; and, for what crosses the three pieces the docket is parted in, `slice/docket-inbox` too.
import { registerPublishedReader, registerRestingReader } from "@civicsmith/intake-withholding";
import type { PackageDeclaration, PackageStore } from "@civicsmith/kernel-store";
import { DOCKET_PACKAGE, type Docket, restingReader, startDocket } from "@civicsmith/slice-docket";
import {
  DOCKET_DOCUMENTS_PACKAGE,
  registerSoldTexts,
  type SoldTextKnown,
  startDocketDocuments,
} from "@civicsmith/slice-docket-documents";
import {
  DOCKET_INBOX_PACKAGE,
  DOCKET_ITEMS,
  type DocketInbox,
  RESPONSE_WORK,
  startDocketInbox,
} from "@civicsmith/slice-docket-inbox";
import { publishedPlaces } from "@civicsmith/slice-publication";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { aboveOf, type World as Beneath, startBeneathDocket, value } from "@civicsmith/world-docket";
import {
  DOCKET_SIGNING_ITEMS,
  DOCKET_SIGNING_PACKAGE,
  type DocketSigning,
  startDocketSigning,
} from "../../contract.ts";

export type World = Beneath & {
  readonly docket: Docket;
  readonly signing: DocketSigning;
  /** What is known of a standard that is sold in each document; of one that a test says nothing of, that none is. */
  readonly sold: Map<string, SoldTextKnown>;
};

/** Starts the docket and this package over what is beneath them, and, before anything falls due, what else is given. */
async function started<T>(
  state: DurableObjectState,
  env: CasesEnv,
  above: readonly PackageDeclaration[],
  also: (w: Beneath, docket: Docket) => T,
): Promise<World & T> {
  const w = await startBeneathDocket(state, env, {
    above: aboveOf([DOCKET_DOCUMENTS_PACKAGE, DOCKET_PACKAGE, ...above, DOCKET_SIGNING_PACKAGE]),
    resting: [DOCKET_PACKAGE.name],
  });
  const beneath = { ...w.gives, docket: w.gives.publicDocket };
  const documents = startDocketDocuments({ ...beneath, record: w.recordOf(DOCKET_DOCUMENTS_PACKAGE) });
  const docket = value(
    startDocket({
      ...beneath,
      ...w.holds(DOCKET_PACKAGE),
      record: w.recordOf(DOCKET_PACKAGE),
      documents,
    }),
  );
  const sold: World["sold"] = new Map();
  const nothing = { heldBack: false, whole: false, lookWith: [], lacking: null };
  value(registerSoldTexts(documents, (asked) => asked.map(({ document }) => sold.get(document) ?? nothing)));
  value(registerRestingReader(w.gives.withholding, DOCKET_PACKAGE.name, restingReader(docket)));
  value(registerPublishedReader(w.gives.withholding, publishedPlaces(w.publication)));
  const more = also(w, docket);
  const signing = value(
    startDocketSigning({
      ...w.gives,
      ...w.holds(DOCKET_SIGNING_PACKAGE),
      record: w.recordOf(DOCKET_SIGNING_PACKAGE),
      items: w.itemsOf(DOCKET_SIGNING_PACKAGE, DOCKET_SIGNING_ITEMS),
      docket,
    }),
  );
  await w.open();
  return { ...w, ...more, docket, signing, sold };
}

export const world = (state: DurableObjectState, env: CasesEnv): Promise<World> => started(state, env, [], () => ({}));

/** The three pieces of the docket as the composition root starts them. `inboxStore` is the store of `slice/docket-inbox`,
 *  by which a case reads the tombstones left in it. */
export type Family = World & { readonly docketInbox: DocketInbox; readonly inboxStore: PackageStore };
export const family = (state: DurableObjectState, env: CasesEnv): Promise<Family> =>
  started(state, env, [DOCKET_INBOX_PACKAGE], (w, docket) => {
    const holds = w.holds(DOCKET_INBOX_PACKAGE);
    const docketInbox = value(
      startDocketInbox({
        ...w.gives,
        ...holds,
        work: w.workOf(DOCKET_INBOX_PACKAGE, [RESPONSE_WORK]),
        items: w.itemsOf(DOCKET_INBOX_PACKAGE, [...DOCKET_ITEMS]),
        docket,
        record: w.recordOf(DOCKET_INBOX_PACKAGE),
      }),
    );
    return { docketInbox, inboxStore: holds.store };
  });
