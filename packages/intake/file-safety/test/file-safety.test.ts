// Runs the cases in workerd, where file safety reads and writes its own storage object and its bucket.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["use", "bytes", "holds", "grade", "deeper", "copies", "administrators", "telling", "rebuilt"])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
