// Runs, in workerd and by itself, the case of `workers/lists-people.cases.ts`.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/lists-people.cases.ts", import.meta.url));
