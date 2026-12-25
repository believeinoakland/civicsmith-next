// Runs the cases in workerd, where patterns reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/patterns.cases.ts", import.meta.url));
