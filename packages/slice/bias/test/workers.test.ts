// Runs the cases in workerd, where bias reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["sets", "lens", "debts", "evidence", "policy", "start", "rebuilt"])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
