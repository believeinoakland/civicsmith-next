// Runs the cases of an edition read by its words inside workerd, where the package runs.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/words.cases.ts", import.meta.url));
