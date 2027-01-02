// Runs, in workerd and by itself, the case of `workers/people-list.cases.ts`.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/people-list.cases.ts", import.meta.url));
