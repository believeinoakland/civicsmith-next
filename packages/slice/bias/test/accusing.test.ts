// Runs the cases in workerd, where bias reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/accusing.cases.ts", import.meta.url));
