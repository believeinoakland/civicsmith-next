// Runs the cases in workerd, where acquisition reads and writes its own storage object and its files.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of [
  "standing",
  "pages",
  "pictures",
  "naming",
  "stating",
  "measuring",
  "comparing",
  "leaving",
  "edges",
  "faults",
  "places",
])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
