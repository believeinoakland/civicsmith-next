// Runs the cases in workerd, where the package reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["connecting", "choosing", "limits", "catalog", "calls", "owners", "waiting", "own-ai"])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
