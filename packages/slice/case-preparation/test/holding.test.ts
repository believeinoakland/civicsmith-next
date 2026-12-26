import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/holding.cases.ts", import.meta.url));
