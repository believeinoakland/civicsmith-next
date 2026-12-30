import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/passed-over.cases.ts", import.meta.url));
