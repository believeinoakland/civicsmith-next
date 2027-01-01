import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/replied.cases.ts", import.meta.url));
