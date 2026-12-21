// Runs instance's cases inside workerd, where instance runs.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/instance.cases.ts", import.meta.url));
