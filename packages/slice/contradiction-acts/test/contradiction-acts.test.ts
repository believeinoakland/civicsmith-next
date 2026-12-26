// Runs the cases in workerd, where this package reads and writes its own tables beside the packages it depends on.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["crossing", "judging", "projects", "telling"])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
