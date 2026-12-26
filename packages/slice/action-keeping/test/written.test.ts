import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/written.cases.ts", import.meta.url));
