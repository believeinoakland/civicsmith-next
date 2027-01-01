// Runs in workerd, by themselves, the cases of a duty's evidence that rests on an event which was withdrawn as a mistake.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/event-withdrawn.cases.ts", import.meta.url));
