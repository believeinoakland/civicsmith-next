import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/stages.cases.ts", import.meta.url));
