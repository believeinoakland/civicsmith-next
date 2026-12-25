import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["making", "putting-back", "owners"])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
