import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/lasting-key.cases.ts", import.meta.url));
