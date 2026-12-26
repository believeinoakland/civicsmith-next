// Runs these cases in workerd, a part of the package's tests that is kept by itself.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["checking", "filing"]) workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
