// Runs the cases of the edition in force once an adoption ended, or may have, in workerd, where the core reads and writes
// its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/ends.cases.ts", import.meta.url));
