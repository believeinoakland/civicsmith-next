// The world of this package's tests: what it rests on, started by the shared starters, and itself over it.
import { localDay } from "@civicsmith/found-civil-time";
import { instantAt } from "@civicsmith/kernel-grammar";
import { INQUIRY_PACKAGE } from "@civicsmith/slice-inquiry";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { world as begin, type Given, starter, TIPS, value, type World } from "@civicsmith/world";
import { type About, published } from "@civicsmith/world/editions";
import { bring, capturingOf } from "@civicsmith/world/intake-capture";
import { fetchingOf } from "@civicsmith/world/intake-fetch";
import { safetyOf } from "@civicsmith/world/intake-file-safety";
import { sourcesOf } from "@civicsmith/world/intake-sources";
import { contentsOf } from "@civicsmith/world/slice-content";
import { concluded, inquiriesOf } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { DOCKET_PACKAGE, type FilingStated, startDocket } from "../../contract.ts";

export const docketOf = starter("slice-docket", (w) => {
  const own = w.holds(DOCKET_PACKAGE);
  return value(
    startDocket({
      store: own.store,
      ops: own.ops,
      scheduler: own.scheduler,
      record: own.record(),
      work: own.work([]),
      items: own.items([]),
      sources: sourcesOf(w),
      capturing: capturingOf(w),
      fetching: fetchingOf(w),
      safety: safetyOf(w),
      contents: contentsOf(w),
      publication: publicationOf(w),
      contribute: w.authority.contribute,
      owners: w.authority.owners,
      hidden: w.authority.hidden,
      jurisdiction: w.jurisdiction,
      demandKinds: w.demandKinds,
      today: () => String(localDay(instantAt(w.clock.now(), "second"), "America/Halifax")),
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
});

export function world(state: DurableObjectState, env: CasesEnv, given: Omit<Given, "resting"> = {}) {
  const w = begin(state, env, { ...given, resting: [INQUIRY_PACKAGE.name] });
  inquiriesOf(w);
  docketOf(w);
  return w;
}

/** A case of one edition, published. */
export async function aCase(w: World, names: Pick<About, "office" | "people"> = {}) {
  const paper = await bring(w, "The Board approved the lease.\n");
  const { question } = await concluded(w, "Was it put to a vote?", "It was not", paper.document as never);
  const about = { project: TIPS, question, papers: [paper] };
  return { ...(await published(w, { ...about, ...names })), about };
}
export const response = (of: string, over: object = {}) =>
  ({
    kind: "response",
    case: of,
    edition: 1,
    reason: "They answered us.",
    from: { who: "subject", name: "The Port Board" },
    received: "2026-12-22",
    origin: "A letter to the team",
    contests: true,
    namesPrivatePerson: false,
    where: { on: "public" },
    inPlaceOf: null,
    homeDetails: "none",
    ...over,
  }) as unknown as FilingStated & { readonly kind: "response" };
export const NEIGHBOR = { from: { who: "other", name: "A neighbor" } } as const;
/** How a member states and weighs what somebody sent. */
export const STATED = {
  evidence: "document",
  letter: "B",
  weighing: { classification: "fact", criticality: "supporting" },
} as const;
