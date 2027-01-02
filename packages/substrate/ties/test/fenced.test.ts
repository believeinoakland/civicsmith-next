// Runs the cases of who is told that a machine proposed a placement in workerd, where this package runs.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/fenced.cases.ts", import.meta.url));
