import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/ageing.cases.ts", import.meta.url));
