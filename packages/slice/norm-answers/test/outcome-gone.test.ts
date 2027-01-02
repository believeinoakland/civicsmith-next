import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/outcome-gone.cases.ts", import.meta.url));
