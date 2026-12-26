// Runs the cases in workerd, where this package reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/tools.cases.ts", import.meta.url));
