// Runs, in workerd and by itself, the cases of `workers/details-asked.cases.ts`.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/details-asked.cases.ts", import.meta.url));
