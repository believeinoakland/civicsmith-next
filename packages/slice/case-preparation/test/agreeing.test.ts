import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/agreeing.cases.ts", import.meta.url));
