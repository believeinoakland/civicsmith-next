import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/done.cases.ts", import.meta.url));
