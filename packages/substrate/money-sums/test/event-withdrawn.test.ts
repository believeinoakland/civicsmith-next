// Runs, in workerd and by itself, the case of an amount whose event was withdrawn as recorded by mistake.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/event-withdrawn.cases.ts", import.meta.url));
