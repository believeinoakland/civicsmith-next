import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/suggesting.cases.ts", import.meta.url));
