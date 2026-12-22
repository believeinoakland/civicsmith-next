import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/tools.cases.ts", import.meta.url));
