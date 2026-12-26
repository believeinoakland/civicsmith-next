import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/saying.cases.ts", import.meta.url));
