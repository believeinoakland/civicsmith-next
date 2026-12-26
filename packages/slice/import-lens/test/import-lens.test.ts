// Runs the cases in workerd, where import-lens reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["weighing", "expunging"]) workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
