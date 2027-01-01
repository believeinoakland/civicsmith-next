// Runs, in workerd and by itself, the cases of a place that names what its document doesn't have.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/names.cases.ts", import.meta.url));
