import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/still-had.cases.ts", import.meta.url));
