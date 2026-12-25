// Runs the cases in workerd, where the package reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["allowed", "catalog", "checks", "migrating", "own-ai", "put-back"])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
