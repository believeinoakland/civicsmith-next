import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/archives.cases.ts", import.meta.url));
