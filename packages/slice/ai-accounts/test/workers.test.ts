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
  "key-store",
  "whose-ai",
])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
