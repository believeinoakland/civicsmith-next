import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/filing.cases.ts", import.meta.url));
