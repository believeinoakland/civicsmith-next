import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/waits.cases.ts", import.meta.url));
