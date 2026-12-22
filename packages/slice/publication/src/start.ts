// Starting the published record: its kind of row registered with the record, and its consumer with the scheduler.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import { registerRowKind } from "@civicsmith/kernel-record";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { fileKindOf } from "@civicsmith/kernel-store";
import type { Publication, PublicationStart, RegistrationRefused } from "../contract.ts";
import { caseFiles } from "./case-files.ts";
import { Kernel } from "./kernel.ts";
import { newestOf } from "./orders.ts";
import { accept, refuse } from "./outcome.ts";
import { CASE_KIND } from "./tables.ts";

export function startPublication(
  start: PublicationStart,
): Outcome<Publication, RegistrationRefused, { readonly kernel?: string; readonly kernelCode?: string }> {
  if (fileKindOf(start.files) !== "published")
    throw new TypeError("publication: the files given are not published ones");
  const kernel = new Kernel(start);
  // canon:t5sg25 — A citation names an edition, and is never silently redirected
  const rows = registerRowKind(start.record, CASE_KIND, (id) => newestOf(kernel, id as Id<"CASE">) !== null);
  if (!rows.ok) return refuse("registration_refused", { kernel: "kernel-record", kernelCode: rows.code });
  const consumer = registerConsumer(start.scheduler, caseFiles(kernel));
  if (!consumer.ok) return refuse("registration_refused", { kernel: "kernel-scheduler", kernelCode: consumer.code });
  return accept(kernel as unknown as Publication);
}
