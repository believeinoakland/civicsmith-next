import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/between.cases.ts", import.meta.url));
