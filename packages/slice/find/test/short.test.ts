// Runs the cases in workerd: a text of which the index holds less than all.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/short.cases.ts", import.meta.url));
