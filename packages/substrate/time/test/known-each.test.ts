// Runs the cases of when each paper was withdrawn by which a call knew an event, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/known-each.cases.ts", import.meta.url));
