// Runs the cases in workerd, where inquiry reads and writes its own storage object and its files.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of [
  "asking",
  "citing",
  "versions",
  "life",
  "newer",
  "moving",
  "kinds",
  "published",
  "leaving",
  "handle",
])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
