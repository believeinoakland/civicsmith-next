// Runs the cases of what an AI wrote and is removed for good inside workerd, where the package runs.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/forgotten.cases.ts", import.meta.url));
