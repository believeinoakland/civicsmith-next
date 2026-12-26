import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/reach.cases.ts", import.meta.url));
