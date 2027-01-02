import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/own-detail.cases.ts", import.meta.url));
