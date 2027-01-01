// Runs the cases of locked copies inside workerd, where the store runs.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/locks.cases.ts", import.meta.url));
