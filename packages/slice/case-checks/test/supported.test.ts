import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/supported.cases.ts", import.meta.url));
