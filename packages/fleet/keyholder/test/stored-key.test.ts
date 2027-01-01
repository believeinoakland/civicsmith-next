import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/stored-key.cases.ts", import.meta.url));
