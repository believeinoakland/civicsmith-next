import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/reply-after.cases.ts", import.meta.url));
