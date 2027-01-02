// Runs, in workerd and by itself, the case of `workers/looked-again.cases.ts`.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/looked-again.cases.ts", import.meta.url));
