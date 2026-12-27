// Runs provenance's cases inside workerd, where provenance runs.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of [
  "register",
  "receipts",
  "fetches",
  "authority",
  "checks",
  "restriction",
  "expunge",
  "removals",
  "gave-way",
  "cut",
  "readings",
  "homes",
  "made",
  "migrations",
  "source-digest",
]) {
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
}
