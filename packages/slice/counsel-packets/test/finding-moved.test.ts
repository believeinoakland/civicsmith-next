// Runs, in workerd and by itself, the case of `workers/finding-moved.cases.ts`.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/finding-moved.cases.ts", import.meta.url));
