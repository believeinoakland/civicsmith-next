// Runs authority's cases inside workerd, where it runs.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of [
  "members",
  "administrators",
  "access",
  "projects",
  "participation",
  "readers",
  "marks",
  "pauses",
  "put-back",
  "expunge",
])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
