// The world of this package's tests: what it rests on, started by the shared starters, and itself over it.
import { localDay } from "@civicsmith/found-civil-time";
import { registerRestingReader } from "@civicsmith/intake-capture";
import { instantAt } from "@civicsmith/kernel-grammar";
import { CONTRADICTION_PACKAGE } from "@civicsmith/slice-contradiction";
import { INQUIRY_PACKAGE } from "@civicsmith/slice-inquiry";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { world as begin, type Given, starter, value } from "@civicsmith/world";
import { capturingOf } from "@civicsmith/world/intake-capture";
import { fetchingOf } from "@civicsmith/world/intake-fetch";
import { safetyOf } from "@civicsmith/world/intake-file-safety";
import { sourcesOf } from "@civicsmith/world/intake-sources";
import { contentsOf } from "@civicsmith/world/slice-content";
import { contradictionsOf } from "@civicsmith/world/slice-contradiction";
import { inquiriesOf } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { DOCKET_ITEMS, DOCKET_PACKAGE, RESPONSE_WORK, restingReader, startDocket } from "../../contract.ts";

export const docketOf = starter("slice-docket", (w) => {
  const own = w.holds(DOCKET_PACKAGE);
  const docket = value(
    startDocket({
      store: own.store,
      ops: own.ops,
      scheduler: own.scheduler,
      record: own.record(),
      work: own.work([RESPONSE_WORK]),
      items: own.items(DOCKET_ITEMS),
      sources: sourcesOf(w),
      capturing: capturingOf(w),
      fetching: fetchingOf(w),
      safety: safetyOf(w),
      contents: contentsOf(w),
      inquiries: inquiriesOf(w),
      contradictions: contradictionsOf(w),
      publication: publicationOf(w),
      contribute: w.authority.contribute,
      owners: w.authority.owners,
      counselMatter: w.authority.counselMatter,
      hidden: w.authority.hidden,
      team: w.team,
      jurisdiction: w.jurisdiction,
      demandKinds: w.demandKinds,
      today: () => String(localDay(instantAt(w.clock.now(), "second"), "America/Halifax")),
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  value(registerRestingReader(capturingOf(w), DOCKET_PACKAGE.name, restingReader(docket)));
  return docket;
});

export function world(state: DurableObjectState, env: CasesEnv, given: Omit<Given, "resting"> = {}) {
  const w = begin(state, env, {
    ...given,
    resting: [DOCKET_PACKAGE, INQUIRY_PACKAGE, CONTRADICTION_PACKAGE].map(({ name }) => name),
  });
  docketOf(w);
  return w;
}
