import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/relied.cases.ts", import.meta.url));
