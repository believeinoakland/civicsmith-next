// Runs the cases in workerd, where import-keeping reads and writes its own storage object and its files.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["files", "keeping", "checking", "publisher", "removing", "filing"])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
