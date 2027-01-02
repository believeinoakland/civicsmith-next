// Runs, in workerd and by itself, the cases of what a whole reading costs.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/costs.cases.ts", import.meta.url));
