// Runs the cases in workerd, where registers reads and writes its own storage object and its own files.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of [
  "bringing",
  "contacts",
  "reaching",
  "filtering",
  "evidence",
  "standing",
  "apart",
  "stopped",
  "naming",
  "alerts",
  "assisted",
])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
