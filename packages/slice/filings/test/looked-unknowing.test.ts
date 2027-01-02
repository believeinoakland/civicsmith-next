// Runs, in workerd and by itself, the cases of `workers/looked-unknowing.cases.ts`.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/looked-unknowing.cases.ts", import.meta.url));
