import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/showing.cases.ts", import.meta.url));
