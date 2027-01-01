// Runs, in workerd and by itself, the case of `workers/stays.cases.ts`.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/stays.cases.ts", import.meta.url));
