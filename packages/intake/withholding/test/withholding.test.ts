import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/removing.cases.ts", import.meta.url));
workersSuite(new URL("./workers/cutting.cases.ts", import.meta.url));
