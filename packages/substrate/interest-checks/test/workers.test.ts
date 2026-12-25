// Runs the cases in workerd, where the checks read and write their own storage object.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/checks.cases.ts", import.meta.url));
