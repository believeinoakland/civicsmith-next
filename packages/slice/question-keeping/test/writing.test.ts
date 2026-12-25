import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/writing.cases.ts", import.meta.url));
