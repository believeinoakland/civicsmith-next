// Runs the cases of what a prepared entry says of its file and of contesting, inside workerd, where the package runs.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/contesting.cases.ts", import.meta.url));
