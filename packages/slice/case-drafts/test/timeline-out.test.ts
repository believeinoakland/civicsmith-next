// Runs these cases in workerd, in a file of their own.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/timeline-out.cases.ts", import.meta.url));
