// Runs the cases of what went with an event that was withdrawn, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/undone.cases.ts", import.meta.url));
