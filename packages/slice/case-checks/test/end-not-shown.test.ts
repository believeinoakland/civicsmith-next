import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/end-not-shown.cases.ts", import.meta.url));
