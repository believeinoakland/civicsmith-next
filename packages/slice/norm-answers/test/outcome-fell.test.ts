import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/outcome-fell.cases.ts", import.meta.url));
