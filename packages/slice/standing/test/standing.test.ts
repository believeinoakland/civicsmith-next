// Runs the cases in workerd, where standing questions are kept beside the index they ask.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["asking", "looking", "reading", "ending", "telling"])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
