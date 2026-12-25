// Runs the record's cases inside workerd, where the record runs.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of [
  "binding",
  "promote",
  "state",
  "lifecycle",
  "reads",
  "audit",
  "restriction",
  "restrict",
  "held",
  "use",
  "capture",
  "files",
  "focus",
  "newer",
  "versions",
  "cascades",
  "expunge",
  "projector",
  "purged",
  "readings",
  "rebuilt",
]) {
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
}
