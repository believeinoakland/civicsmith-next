import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/outcome-over.cases.ts", import.meta.url));
