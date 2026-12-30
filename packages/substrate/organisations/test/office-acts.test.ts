// Runs the cases in workerd, where organisations reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/office-acts.cases.ts", import.meta.url));
