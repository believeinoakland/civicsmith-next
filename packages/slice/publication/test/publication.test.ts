// Runs the published record's cases inside workerd, where it runs.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of [
  "publish",
  "reads",
  "orders",
  "documents",
  "case-files",
  "deletion",
  "document-deletion",
  "export",
  "numbers",
  "rebuilt",
]) {
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
}
