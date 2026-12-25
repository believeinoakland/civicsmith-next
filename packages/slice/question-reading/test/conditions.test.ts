import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/conditions.cases.ts", import.meta.url));
