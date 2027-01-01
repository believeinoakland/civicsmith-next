import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/next-shown.cases.ts", import.meta.url));
