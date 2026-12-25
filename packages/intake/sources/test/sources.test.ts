// Runs the cases in workerd, where sources reads and writes its own storage object and capture its bucket.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["through-inbox", "history", "consent", "told", "arrivals", "copies", "removing", "refusals"])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
