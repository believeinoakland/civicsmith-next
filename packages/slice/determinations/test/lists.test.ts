import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/lists.cases.ts", import.meta.url));
