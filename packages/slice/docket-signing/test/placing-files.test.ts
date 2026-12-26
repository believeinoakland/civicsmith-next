import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/placing-files.cases.ts", import.meta.url));
