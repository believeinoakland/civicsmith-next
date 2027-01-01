import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/beneath-side.cases.ts", import.meta.url));
