// Runs, in workerd and by itself, the case of `workers/opinion.cases.ts`.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/opinion.cases.ts", import.meta.url));
