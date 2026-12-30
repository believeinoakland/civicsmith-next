// Starting the published record: the docket's slot filled, its kind of row registered with the record, and its consumers
// with the scheduler.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import { registerRowKind } from "@civicsmith/kernel-record";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { fileKindOf } from "@civicsmith/kernel-store";
import { registerEditions } from "@civicsmith/slice-public-docket";
import type { Publication, PublicationStart, RegistrationRefused } from "../contract.ts";
import { caseFiles } from "./case-files.ts";
import { deletedDocuments } from "./deletion.ts";
import { takeUpRemovals } from "./dropping.ts";
import { type AsStarted, Kernel } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { CASE_PART } from "./publish.ts";
import { ruleFiles } from "./rule-files.ts";
import { editionsAsked } from "./slot.ts";
import { newestOf } from "./standing.ts";
import { CASE_KIND } from "./tables.ts";

type Started = Outcome<Publication, RegistrationRefused, { readonly kernel?: string; readonly kernelCode?: string }>;

export const startPublication = (start: PublicationStart): Started => startWith(start, { part: CASE_PART, ruleFiles });

/** Starts it with parts of a case file of another size, so that a test can have several without some hundred
 *  megabytes, or with the lists of another release. */
export function startWith(start: PublicationStart, as: AsStarted): Started {
  if (fileKindOf(start.files) !== "published")
    throw new TypeError("publication: the files given are not published ones");
  const kernel = new Kernel(start, as);
  const slot = registerEditions(start.docket, editionsAsked(kernel));
  if (!slot.ok) return refuse("registration_refused", { kernel: "slice-public-docket", kernelCode: slot.code });
  // canon:t5sg25 — A citation names an edition, and is never silently redirected
  const rows = registerRowKind(start.record, CASE_KIND, (id) => newestOf(kernel, id as Id<"CASE">) !== null);
  if (!rows.ok) return refuse("registration_refused", { kernel: "kernel-record", kernelCode: rows.code });
  for (const consumer of [deletedDocuments(kernel), caseFiles(kernel)]) {
    const registered = registerConsumer(start.scheduler, consumer);
    if (!registered.ok)
      return refuse("registration_refused", { kernel: "kernel-scheduler", kernelCode: registered.code });
  }
  takeUpRemovals(kernel);
  return accept(kernel as unknown as Publication);
}
