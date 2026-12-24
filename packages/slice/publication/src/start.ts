// Starting the published record: its kind of row registered with the record, and its consumers with the scheduler.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import { registerRowKind } from "@civicsmith/kernel-record";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { fileKindOf } from "@civicsmith/kernel-store";
import type { Publication, PublicationStart, RegistrationRefused } from "../contract.ts";
import { caseFiles } from "./case-files.ts";
import { deletedEditions, takeUpRemovals } from "./deletion.ts";
import { type CasePart, Kernel } from "./kernel.ts";
import { newestOf } from "./orders.ts";
import { accept, refuse } from "./outcome.ts";
import { CASE_PART } from "./publish.ts";
import { CASE_KIND } from "./tables.ts";

type Started = Outcome<Publication, RegistrationRefused, { readonly kernel?: string; readonly kernelCode?: string }>;

export const startPublication = (start: PublicationStart): Started => startWith(start, CASE_PART);

/** Starts it with parts of a case file of another size, so that a test can have several without some hundred
 *  megabytes. */
export function startWith(start: PublicationStart, part: CasePart): Started {
  if (fileKindOf(start.files) !== "published")
    throw new TypeError("publication: the files given are not published ones");
  const kernel = new Kernel(start, part);
  // canon:t5sg25 — A citation names an edition, and is never silently redirected
  const rows = registerRowKind(start.record, CASE_KIND, (id) => newestOf(kernel, id as Id<"CASE">) !== null);
  if (!rows.ok) return refuse("registration_refused", { kernel: "kernel-record", kernelCode: rows.code });
  for (const consumer of [deletedEditions(kernel), caseFiles(kernel)]) {
    const registered = registerConsumer(start.scheduler, consumer);
    if (!registered.ok)
      return refuse("registration_refused", { kernel: "kernel-scheduler", kernelCode: registered.code });
  }
  takeUpRemovals(kernel);
  return accept(kernel as unknown as Publication);
}
