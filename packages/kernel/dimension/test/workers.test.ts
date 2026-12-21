// Runs the cases in workerd, where a dimension's read answers from its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/neighbours.cases.ts", import.meta.url));
