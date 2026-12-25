// Runs the cases in workerd, where the inbox reads and writes its own storage object and its files wait in the bucket.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["door", "inbox", "answers", "removing", "copies", "refusals"])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
