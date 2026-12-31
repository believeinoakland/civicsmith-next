import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/request.cases.ts", import.meta.url));
