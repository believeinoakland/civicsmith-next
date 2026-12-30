// Runs the store's cases inside workerd, where the store runs.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of [
  "binding",
  "statements",
  "transactions",
  "writes",
  "ids",
  "leases",
  "claims",
  "expunge",
  "purge",
  "fulltext",
  "export",
  "restore",
  "files",
]) {
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
}
