import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/harm.cases.ts", import.meta.url));
