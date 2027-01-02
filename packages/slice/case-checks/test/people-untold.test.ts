// Runs, in workerd and by itself, the case of `workers/people-untold.cases.ts`.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/people-untold.cases.ts", import.meta.url));
