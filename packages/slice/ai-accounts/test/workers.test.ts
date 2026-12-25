// Runs the cases in workerd, where the package reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of [
  "connecting",
  "signing-in",
  "ranking",
  "lending",
  "limits",
  "catalog",
  "owners",
  "own-ai",
  "upkeep",
  "migrating",
  "use/choosing",
  "use/unattended",
  "use/doors",
  "use/forms",
  "use/limits",
  "use/budgets",
  "use/free",
  "use/lent",
  "use/calls",
  "use/waiting",
  "use/openai",
])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
