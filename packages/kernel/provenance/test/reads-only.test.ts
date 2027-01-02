// Runs, inside workerd, the cases of a caller who only reads a project that a document was limited to.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/reads-only.cases.ts", import.meta.url));
