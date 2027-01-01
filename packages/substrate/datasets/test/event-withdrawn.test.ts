// Runs in workerd, by itself, the case of a frozen table of acts of which one was withdrawn as a mistake.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/event-withdrawn.cases.ts", import.meta.url));
