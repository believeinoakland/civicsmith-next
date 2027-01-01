// Runs the cases of what a call is told that was kept by an event's id, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/known-by.cases.ts", import.meta.url));
