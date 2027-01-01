import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/correcting.cases.ts", import.meta.url));
