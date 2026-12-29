// Runs the cases in workerd, where this package reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/asking.cases.ts", import.meta.url));
workersSuite(new URL("./workers/proposals.cases.ts", import.meta.url));
workersSuite(new URL("./workers/resting.cases.ts", import.meta.url));
