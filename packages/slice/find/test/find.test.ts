// Runs the cases in workerd, where find reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of [
  "passages",
  "pieces",
  "lanes",
  "sight",
  "scope",
  "selections",
  "finding",
  "changing",
  "bounds",
  "upkeep",
])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
