// Runs the cases in workerd, where this package reads and writes its own storage object and its bucket.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/views.cases.ts", import.meta.url));
