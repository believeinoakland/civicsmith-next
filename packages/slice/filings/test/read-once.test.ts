// Runs, in workerd and by itself, the cases of `workers/read-once.cases.ts`.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/read-once.cases.ts", import.meta.url));
