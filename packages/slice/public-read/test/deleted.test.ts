// Runs the cases of an edition deleted for cause inside workerd, where the package runs.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/deleted.cases.ts", import.meta.url));
