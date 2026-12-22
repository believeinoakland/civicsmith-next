// Runs the cases of what anyone reads inside workerd, where the package runs.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/reads.cases.ts", import.meta.url));
