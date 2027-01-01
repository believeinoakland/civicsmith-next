// Runs the cases in workerd: the words around what "find in this" finds.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/around.cases.ts", import.meta.url));
