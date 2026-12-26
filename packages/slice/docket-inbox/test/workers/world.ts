// The world of this package's tests: everything beneath the docket, by the one starter of it; `slice/docket` over that;
// and this package over both.
import type { PackageStore } from "@civicsmith/kernel-store";
import { DOCKET_PACKAGE, type Docket, startDocket } from "@civicsmith/slice-docket";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { aboveOf, type World as Beneath, type CallerName, startBeneathDocket, value } from "@civicsmith/world-docket";
import { OFFICE } from "@civicsmith/world-docket/cases";
import {
  DOCKET_INBOX_PACKAGE,
  DOCKET_ITEMS,
  type DocketInbox,
  RESPONSE_WORK,
  type SenderClaims,
  sendToDocket,
  startDocketInbox,
} from "../../contract.ts";

type Given = Parameters<typeof startDocket>[0];

/** What is beneath the docket; the two handles over it; this package's own store, by which a case reads the tombstones
 *  left in it; and what somebody outside sends in words about a case's first
 *  edition, by who they say they are: its receipt. */
export type World = Beneath & {
  readonly docket: Docket;
  readonly docketInbox: DocketInbox;
  readonly own: PackageStore;
  readonly sent: (of: string, text: string, as?: SenderClaims, name?: string, by?: CallerName) => Promise<string>;
};

export async function world(state: DurableObjectState, env: CasesEnv): Promise<World> {
  const above = aboveOf([DOCKET_PACKAGE, DOCKET_INBOX_PACKAGE]);
  const w = await startBeneathDocket(state, env, { above, resting: [] });
  const beneath: Omit<Given, "store" | "ops" | "record" | "docket"> = w.gives;
  const { publicDocket } = w.gives;
  const docket = value(
    startDocket({
      ...beneath,
      ...w.holds(DOCKET_PACKAGE),
      record: w.recordOf(DOCKET_PACKAGE),
      docket: publicDocket,
    }),
  );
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
  await w.open();

  const sent: World["sent"] = async (of, text, as = "subject", name = OFFICE, by = "guest-1") => {
    const args = { case: of, edition: 1, as, name, handed: { text }, contact: null };
    return (await w.done(by, sendToDocket, args)).receipt;
  };
  return { ...w, docket, docketInbox, own: holds.store, sent };
}
