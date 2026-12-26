// Runs the cases of a document destroyed in an edition inside workerd, where the package runs.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/deleted.cases.ts", import.meta.url));
