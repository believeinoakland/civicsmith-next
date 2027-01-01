// Runs the cases of an event withdrawn as recorded by mistake, and brought back, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/withdrawn.cases.ts", import.meta.url));
