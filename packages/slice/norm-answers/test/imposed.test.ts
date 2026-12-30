import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/imposed.cases.ts", import.meta.url));
