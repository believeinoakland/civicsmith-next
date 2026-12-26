// Runs the cases in workerd, where this package reads and writes its own storage object and its files.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["expunging", "enduring"]) workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
