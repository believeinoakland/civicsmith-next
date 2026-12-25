// Runs the cases in workerd, where this package reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["start", "sign-ins", "hand-over"]) {
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
}
