// Runs the cases of who is told that runs marked a passage in workerd, where this package runs.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/fenced.cases.ts", import.meta.url));
