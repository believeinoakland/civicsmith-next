// Runs the cases in workerd, where the package reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of [
  "choosing",
  "unattended",
  "doors",
  "forms",
  "limits",
  "budgets",
  "free",
  "lent",
  "calls",
  "waiting",
  "looks",
  "look",
  "own-ai",
  "openai",
])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
