// Runs in workerd, by themselves, the cases of what is done to a law by one that changes it.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/parts.cases.ts", import.meta.url));
