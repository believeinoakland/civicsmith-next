// Runs, in workerd and by itself, the case of `workers/declared.cases.ts`.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/declared.cases.ts", import.meta.url));
