// Runs in workerd, by themselves, the cases of a prepared case once an event behind it was withdrawn as a mistake.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/event-withdrawn.cases.ts", import.meta.url));
