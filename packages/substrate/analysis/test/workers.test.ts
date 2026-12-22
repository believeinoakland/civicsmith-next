// Runs the cases in workerd, where analysis reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/tables.cases.ts", import.meta.url));
