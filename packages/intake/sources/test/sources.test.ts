// Runs the cases in workerd, where sources reads and writes its own storage object and capture its bucket.
import { workersSuite } from "@civicsmith/workers-test";

const CASES = [
  "through-inbox",
  "history",
  "consent",
  "told",
  "arrivals",
  "copies",
  "parts",
  "doubts",
  "removing",
  "refusals",
];
for (const cases of CASES) workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
