import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/owed.cases.ts", import.meta.url));
