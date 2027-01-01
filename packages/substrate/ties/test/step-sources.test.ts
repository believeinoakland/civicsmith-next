// Runs the cases of the sources of declared steps, in workerd, where ties reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/step-sources.cases.ts", import.meta.url));
