// The world of this package's tests: everything beneath the docket, by the one starter of it, and this package over it;
// and what a case asks of a document.
import assert from "node:assert/strict";
import type { InformationId } from "@civicsmith/intake-capture";
import { MEMBER_SIGN_INS_PACKAGE } from "@civicsmith/intake-member-sign-ins";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import {
  aboveOf,
  actor,
  type World as Beneath,
  type CallerName,
  startBeneathDocket,
  value,
} from "@civicsmith/world-docket";
import {
  copiesFor,
  DOCKET_DOCUMENTS_PACKAGE,
  type DocumentAsked,
  type DocumentGoes,
  type DocumentSaid,
  documentBars,
  type GoesAs,
  mayGo,
  registerSoldTexts,
  startDocketDocuments,
  weighDocument,
} from "../../contract.ts";

/** A photo that says who made it. */
export const SIGN = Uint8Array.from(
  atob(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACnRFWHRBdXRob3IAQW5u98X+7wAAAA1JREFUeNpjZPjPUA8AA4YBgFo0fWsAAAAASUVORK5CYII=",
  ),
  (one) => one.charCodeAt(0),
);
/** That somebody looked in a document and found nobody's home, and that nothing is said of where it came from. */
export const NONE: DocumentSaid = { origin: null, printed: { is: "none" } };

export type World = Beneath & {
  /** Whether a document may go as that, weighed and judged for bo, who says where anybody can get it: what goes. */
  readonly goes: (document: string, as: GoesAs, said?: DocumentSaid) => Promise<DocumentGoes>;
  /** What stands in its way, each by its code; none where it may go. */
  readonly whyNot: (document: string, as: GoesAs, said?: DocumentSaid) => Promise<readonly string[]>;
  /** What bars it, as whoever reads a filing on it is told. */
  readonly bars: (
    document: string,
    as: GoesAs,
    said: DocumentSaid | null,
    who?: CallerName,
  ) => Promise<readonly string[]>;
};

const CASE = "CASE-2026-2k7m2p9qa3xtn6bw" as Id<"CASE">;
const askedOf = (document: string, as: GoesAs): DocumentAsked => ({
  document: document as InformationId,
  as,
  case: CASE,
  sender: as === "response" || as === "statement" ? "The Port of Oakland" : null,
});

export async function world(state: DurableObjectState, env: CasesEnv): Promise<World> {
  const w = await startBeneathDocket(state, env, {
    above: aboveOf([DOCKET_DOCUMENTS_PACKAGE, MEMBER_SIGN_INS_PACKAGE]),
    resting: [],
  });
  const documents = startDocketDocuments({
    ...w.gives,
    docket: w.gives.publicDocket,
    record: w.recordOf(DOCKET_DOCUMENTS_PACKAGE),
  });
  // No document holds anything of a standard that is sold.
  const nothing = { heldBack: false, whole: false, lookWith: [], lacking: null };
  value(registerSoldTexts(documents, (asked) => asked.map(() => nothing)));
  await w.open();

  const judged = async (document: string, as: GoesAs, said: DocumentSaid) => {
    const [ctx, asked] = [await w.as("bo"), askedOf(document, as)];
    return mayGo(documents, ctx, await weighDocument(documents, ctx, asked, true), asked, said, actor("bo"));
  };
  return {
    ...w,
    goes: async (document, as, said = NONE) => {
      const answer = await judged(document, as, said);
      return answer.may ? answer : assert.fail(JSON.stringify(answer.why));
    },
    whyNot: async (document, as, said = NONE) => {
      const answer = await judged(document, as, said);
      return answer.may
        ? []
        : answer.why.map((one) => ("bar" in one ? one.bar : "unlawful" in one ? "unlawful" : "weigh_again")).sort();
    },
    bars: async (document, as, said, who = "ann") => {
      const [ctx, asked] = [await w.as(who), askedOf(document, as)];
      const { known } = await copiesFor(
        documents,
        ctx,
        () => null,
        () => [asked],
      );
      return [...documentBars(documents, ctx, asked, said, known)].sort();
    },
  };
}
