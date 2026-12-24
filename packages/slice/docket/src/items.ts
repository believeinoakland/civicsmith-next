// Section E: what members are told. An item is derived at each reading, under the caller's own sight.
import { discardItems } from "@civicsmith/intake-sources";
import { declareItemKind, type ItemProducerSpec } from "@civicsmith/kernel-notice";
import type * as C from "../contract.ts";
import { declineFiling, enterCourtOrder, fileToDocket, PACKAGE_NAME, placeEntry, setClaimAside } from "./declare.ts";
import type { State } from "./state.ts";
import { must } from "./values.ts";

// An id is never given to another kind: what members did with items is kept under it.
const base = { owner: PACKAGE_NAME, aboutBody: false, machineWork: false } as const;
export const SUBMISSION_WAITS = must(
  declareItemKind<C.SubmissionWaitsCode>({
    ...base,
    name: "docket_submission",
    id: "docket-1",
    says: ["claimed_response_waits", "submission_waits"],
    class: "to_do",
    resolves: [fileToDocket, setClaimAside, discardItems],
  }),
  "the kind of item for what was sent",
);
export const DOCKET_OWES = must(
  declareItemKind<C.DocketOwesCode>({
    ...base,
    name: "docket_owes",
    id: "docket-2",
    says: [
      "response_owed",
      "statement_owed",
      "edition_owed",
      "disclosure_owed",
      "order_to_enter",
      "contradiction_found",
      "late_disclosure",
      "listing_chosen",
    ],
    class: "to_do",
    resolves: [placeEntry, enterCourtOrder, declineFiling],
  }),
  "the kind of item for what is owed",
);
export const PLACING_STOPPED = must(
  declareItemKind<C.PlacingStoppedCode>({
    ...base,
    name: "docket_placing_stopped",
    id: "docket-3",
    says: ["sign_again"],
    class: "to_do",
    resolves: "general_resolve",
  }),
  "the kind of item for a placing that stopped",
);
export const PUBLISHED_CITATION = must(
  declareItemKind<C.PublishedCitationCode>({
    ...base,
    name: "docket_citation_moved",
    id: "docket-4",
    aboutBody: true,
    says: ["changed", "not_found", "undetermined", "newer_copy", "by_comparison"],
    class: "noticed",
    setAside: true,
  }),
  "the kind of item for a cited passage",
);
export const STILL_PUBLISHED = must(
  declareItemKind<C.StillPublishedCode>({
    ...base,
    name: "docket_still_published",
    id: "docket-5",
    says: ["unlawful_still_published", "ordered_still_published", "demanded_still_published"],
    class: "to_do",
    resolves: "general_resolve",
  }),
  "the kind of item for what is still published",
);
export const STILL_HELD = must(
  declareItemKind<C.StillHeldCode>({
    ...base,
    name: "docket_still_held",
    id: "docket-6",
    says: ["unlawful_still_held", "ordered_still_held"],
    class: "to_do",
    resolves: "general_resolve",
  }),
  "the kind of item for what is still held",
);
export const DOCKET_ITEMS: typeof C.DOCKET_ITEMS = Object.freeze([
  SUBMISSION_WAITS,
  DOCKET_OWES,
  PLACING_STOPPED,
  PUBLISHED_CITATION,
  STILL_PUBLISHED,
  STILL_HELD,
] as const);

export const producer = (_state: State): ItemProducerSpec => ({
  name: "docket",
  raises: DOCKET_ITEMS,
  read(_ctx, _after, _limit) {
    throw new Error("not built");
  },
});
