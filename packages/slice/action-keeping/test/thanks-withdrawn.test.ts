// Runs, in workerd and by itself, the case of thanks for a cure whose event was withdrawn as recorded by mistake.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/thanks-withdrawn.cases.ts", import.meta.url));
