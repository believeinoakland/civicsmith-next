// Runs the cases in workerd, where fetch reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of [
  "start",
  "tables",
  "pace",
  "order",
  "fetching",
  "archive",
  "pages",
  "render",
  "sign-ins",
  "hand-over",
  "attestor",
  "cut",
  "services",
]) {
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
}
