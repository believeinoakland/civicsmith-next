import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/plan-replies.cases.ts", import.meta.url));
