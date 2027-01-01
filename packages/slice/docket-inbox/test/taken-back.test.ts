// Runs the cases of what is told of a message that may take back what was sent, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/taken-back.cases.ts", import.meta.url));
