import { createHash } from "node:crypto";
import { formOf, type Job, type Values } from "@civicsmith/found-ai-exchange";
import type { Handed } from "../contract.ts";

const digest = (text: string): string => createHash("sha256").update(text).digest("hex");
export const HANDED: Handed = { rules: { work: "The rules.", short: "Few rules." }, digest };

/** The digest of every word that a job itself tells an AI: its rules, its question with the sources, its forms, and its
 *  question after the end, for the answers that stand. Where it is another, the job has another version. */
export function pinOf(job: Job, standing: Values): string {
  const later = job.later?.asks(standing) ?? null;
  const formsOf = (elements: Job["elements"]) => elements.map(({ id, words, form }) => [id, words, form]);
  // The form's own lines are told by `found/ai-exchange`, whose version covers them.
  const asked =
    later === null ? null : [later.said.replace(formOf(later.elements, "first"), ""), formsOf(later.elements)];
  return digest(JSON.stringify([job.told, job.asks(null), formsOf(job.elements), job.later?.told ?? null, asked]));
}
