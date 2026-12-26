import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/seen.cases.ts", import.meta.url));
