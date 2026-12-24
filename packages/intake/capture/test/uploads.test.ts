import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/uploads.cases.ts", import.meta.url));
