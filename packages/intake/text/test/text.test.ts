// Runs the cases in workerd, where a text is kept in its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["landing", "states", "again", "unread", "reading", "passages", "lines", "follows"])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
