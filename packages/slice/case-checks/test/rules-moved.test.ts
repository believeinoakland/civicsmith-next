import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/rules-moved.cases.ts", import.meta.url));
