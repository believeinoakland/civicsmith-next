// Runs in workerd, by themselves, the cases of a stage in which, or beside which, an event was withdrawn as a mistake.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/event-withdrawn.cases.ts", import.meta.url));
