// Runs the published record's cases inside workerd, where it runs.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of [
  "publish",
  "reads",
  "docket",
  "orders",
  "documents",
  "case-files",
  "deletion",
  "export",
  "rebuilt",
]) {
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
}
