// Runs the cases of reading another team's pages inside workerd, where the package runs.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/pulled.cases.ts", import.meta.url));
