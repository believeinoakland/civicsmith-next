import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/outcome-stated.cases.ts", import.meta.url));
