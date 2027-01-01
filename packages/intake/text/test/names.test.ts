// Runs, in workerd and by itself, the cases of the names in a place that a document doesn't have.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/names.cases.ts", import.meta.url));
