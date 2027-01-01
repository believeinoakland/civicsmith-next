// Runs, in workerd and by itself, the cases of a duty behind which an event was withdrawn as recorded by mistake.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/event-withdrawn.cases.ts", import.meta.url));
