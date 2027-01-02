// Runs, inside workerd, the case of a caller who only reads a project that they would limit material to.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/reads-only.cases.ts", import.meta.url));
