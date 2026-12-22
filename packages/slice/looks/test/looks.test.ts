// Runs the cases in workerd, where looks reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["record", "carry", "sight", "runs", "reads", "leads", "expunge", "cut", "frontier", "leaving"]) {
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
}
