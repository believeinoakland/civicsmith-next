import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/telling.cases.ts", import.meta.url));
