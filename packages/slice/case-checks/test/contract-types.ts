// What the contract's types must refuse, and that what this package gives fits the slots it fills. The compiler is the
// test: a line below that starts to compile fails the type-check, and so does one that must compile and stops to.

import type { ForeignCode } from "@civicsmith/kernel-ops";
import type { CaseNotice } from "@civicsmith/slice-case-check-forms";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import type { DeterminationsForCases, LateDisclosureCode, OutwardActsReader } from "../contract.ts";

declare const acts: NonNullable<ReturnType<OutwardActsReader>>;

/** The actions and the risk class are the document's own. */
export const stated: Pick<CaseDocument, "actions" | "risk"> = {
  actions: acts.acts.map(({ act }) => act),
  risk: acts.risk,
};

/** What determinations give is in the document's own form, as their outcomes are. */
// canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
declare const determined: NonNullable<Awaited<ReturnType<DeterminationsForCases["read"]>>>;
export const concluded: Pick<CaseDocument, "determinations" | "outcomes"> = determined;

/** A late disclosure's code is a code of this package's, and no other package's by accident. */
// @ts-expect-error a plain code is branded where it crosses
export const late: ForeignCode = "calculation_differs" satisfies LateDisclosureCode;

/** What waits for a held case to be published is told, by the determination or by the act that carried an outcome. */
// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
declare const waiting: (typeof determined)["waiting"][number];
export const waits: CaseNotice = { notice: "waits_for_publication", what: waiting };
