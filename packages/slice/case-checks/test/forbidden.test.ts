import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/forbidden.cases.ts", import.meta.url));
