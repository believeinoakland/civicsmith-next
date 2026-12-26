import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/successes.cases.ts", import.meta.url));
