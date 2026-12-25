import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/conclude.cases.ts", import.meta.url));
