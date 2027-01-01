// Runs in workerd, by itself, the case of an act found to be one with another event, which was then withdrawn.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/event-withdrawn-joined.cases.ts", import.meta.url));
