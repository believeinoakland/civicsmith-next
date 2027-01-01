// Runs the case of the day a paper was filed in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/filed.cases.ts", import.meta.url));
