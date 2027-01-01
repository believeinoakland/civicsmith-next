import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/empty-file.cases.ts", import.meta.url));
