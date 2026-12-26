import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/readers.cases.ts", import.meta.url));
