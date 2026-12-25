import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/walk.cases.ts", import.meta.url));
