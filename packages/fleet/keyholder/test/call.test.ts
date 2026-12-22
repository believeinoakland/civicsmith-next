import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/call.cases.ts", import.meta.url));
